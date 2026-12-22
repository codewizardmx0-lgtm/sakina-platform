<?php

namespace App\Http\Controllers;

use App\Models\Assessment;
use App\Models\AssessmentSection;
use App\Models\Question;
use App\Models\ScoringRule;
use App\Models\SpecialistProfile;
use Database\Seeders\ClinicalQuestionsData;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AssessmentController extends Controller
{
    public function index(Request $request): Response
    {
        $questions = Question::where('is_active', true)
            ->orderBy('section_key')
            ->orderBy('order_index')
            ->orderBy('id')
            ->get();

        $conditions = $this->getActiveConditions($questions);

        $lastAssessment = $request->user()?->assessments()->latest()->first();

        $specialists = SpecialistProfile::with('user:id,name')
            ->where('is_approved', true)
            ->take(3)
            ->get();

        return Inertia::render('Assessment/Index', [
            'questions' => $questions,
            'conditions' => $conditions,
            'lastGeneralAnswers' => $lastAssessment?->general_answers ?? [],
            'specialists' => $specialists,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $activeConditionKeys = AssessmentSection::where('type', 'condition')
            ->where('is_active', true)
            ->pluck('key')
            ->toArray();

        if (empty($activeConditionKeys)) {
            $activeConditionKeys = collect(ClinicalQuestionsData::conditionsMeta())->pluck('key')->toArray();
        }

        $validated = $request->validate([
            'condition_key' => ['required', 'string', Rule::in($activeConditionKeys)],
            'general_answers' => 'nullable|array',
            'condition_answers' => 'required|array',
            'treatment_answers' => 'nullable|array',
        ]);

        $conditionKey = $validated['condition_key'];
        $generalAnswers = $validated['general_answers'] ?? [];
        $conditionAnswers = $validated['condition_answers'] ?? [];
        $treatmentAnswers = $validated['treatment_answers'] ?? [];

        $conditionQuestions = Question::where('section_key', $conditionKey)
            ->where('is_active', true)
            ->orderBy('order_index')
            ->get();

        $generalQuestions = Question::where('section_key', 'general')
            ->where('is_active', true)
            ->orderBy('order_index')
            ->get();

        $section = AssessmentSection::where('key', $conditionKey)->first();
        $conditionsMap = collect(ClinicalQuestionsData::conditionsMeta())->keyBy('key');
        $conditionLabel = $section?->label ?? ($conditionsMap[$conditionKey]['label'] ?? $conditionKey);

        // 1. تقييم قاعدة السلامة الأساسية فوراً
        $safetyFlagged = false;
        $safetyLevel = 'safe';

        foreach ($conditionQuestions->where('is_safety', true) as $sq) {
            $ans = $conditionAnswers[$sq->id] ?? ($conditionAnswers[(string) $sq->id] ?? null);
            $val = is_array($ans) ? ($ans['value'] ?? null) : $ans;

            if (in_array($val, ['plan', 'yes_now'], true)) {
                $safetyFlagged = true;
                $safetyLevel = 'urgent_plan';
                break;
            }
            if ($val === 'ideation') {
                $safetyFlagged = true;
                $safetyLevel = 'ideation';
            } elseif ($val === 'yes_past' && $safetyLevel === 'safe') {
                $safetyLevel = 'past';
            }
        }

        // 2. حساب مجموع أسئلة الأعراض (يدعم الخيارات الرقمية المخصصة أيضاً!)
        $symptomScore = 0;
        $symptomMax = 0;

        foreach ($conditionQuestions->where('counts_in_score', true) as $q) {
            $ans = $conditionAnswers[$q->id] ?? ($conditionAnswers[(string) $q->id] ?? 0);
            $val = is_array($ans) ? ($ans['value'] ?? 0) : $ans;
            $numVal = is_numeric($val) ? (int) $val : 0;

            $maxForQ = 3;
            if (is_array($q->options) && count($q->options) > 0) {
                $numericOpts = collect($q->options)->pluck('value')->filter(fn ($v) => is_numeric($v))->map(fn ($v) => (int) $v);
                if ($numericOpts->isNotEmpty()) {
                    $maxForQ = max(1, $numericOpts->max());
                }
            }

            $symptomScore += max(0, min($maxForQ, $numVal));
            $symptomMax += $maxForQ;
        }

        // 3. حساب تأثير الأعراض في الحياة اليومية بصورة مستقلة
        $impactScore = 0;
        $impactMax = 0;

        foreach ($generalQuestions->where('counts_in_impact', true) as $q) {
            $ans = $generalAnswers[$q->id] ?? ($generalAnswers[(string) $q->id] ?? 0);
            $val = is_array($ans) ? (int) ($ans['value'] ?? 0) : (int) $ans;
            $impactScore += max(0, min(3, $val));
            $impactMax += 3;
        }

        foreach ($conditionQuestions->where('counts_in_impact', true) as $q) {
            $ans = $conditionAnswers[$q->id] ?? ($conditionAnswers[(string) $q->id] ?? 0);
            $maxForQ = $q->scale_type === 'ocd_time_0_4' ? 4 : 3;
            $val = is_array($ans) ? (int) ($ans['value'] ?? 0) : (int) $ans;
            $impactScore += max(0, min($maxForQ, $val));
            $impactMax += $maxForQ;
        }

        // 4. تطبيق قواعد الدرجات الديناميكية من جدول scoring_rules!
        $symptomRatio = $symptomMax > 0 ? (int) round(($symptomScore / $symptomMax) * 100) : 0;
        $impactRatio = $impactMax > 0 ? (int) round(($impactScore / $impactMax) * 100) : 0;

        $matchedRule = $this->matchScoringRule($conditionKey, $symptomScore, $symptomRatio, $safetyFlagged);

        if ($safetyFlagged) {
            $severity = 'high';
            $resultLabel = 'خطير — تنبيه سلامة عاجل';
            $resultColor = 'rose';
            $adviceTitle = 'النصيحة العلاجية العاجلة';
            $recommendation = "التشخيص الأولي: خطير (تنبيه سلامة عاجل). تشير إجاباتك في محور ({$conditionLabel}) إلى وجود مؤشرات سلامة حرجة تتطلب رعاية إنسانية وطبية فورية وعدم الاكتفاء بالمتابعة الذاتية.";
            $tips = [
                'تواصل فوراً مع أحد المختصين المعتمدين في المنصة أو أقرب مركز طوارئ.',
                'لا تبقَ بمفردك وشارك شخصاً مقرباً وموثوقاً بما تمر به الآن.',
                'سلامتك هي الأولوية القصوى؛ لا تتردد في طلب الدعم البشري المباشر.',
            ];
        } elseif ($matchedRule) {
            $severity = $matchedRule->severity_group ?: 'moderate';
            $resultLabel = $matchedRule->label;
            $resultColor = $matchedRule->color ?: ($severity === 'low' ? 'emerald' : ($severity === 'high' ? 'rose' : 'amber'));
            $adviceTitle = $matchedRule->advice_title ?: "النصيحة العلاجية: {$resultLabel}";
            $recommendation = "التشخيص الأولي ({$conditionLabel}): {$resultLabel}. {$matchedRule->recommendation}";
            $tips = is_array($matchedRule->tips) && count($matchedRule->tips) > 0
                ? $matchedRule->tips
                : $this->defaultTipsForSeverity($severity);
        } else {
            if ($symptomRatio <= 33) {
                $severity = 'low';
                $resultLabel = 'طبيعي';
                $resultColor = 'emerald';
                $adviceTitle = 'النصيحة العلاجية للحالة الطبيعية';
                $recommendation = "التشخيص الأولي: طبيعي. تشير إجاباتك في محور ({$conditionLabel}) إلى استقرار عام وتكرار محدود جداً للأعراض خلال الأسبوعين الماضيين.";
            } elseif ($symptomRatio <= 67) {
                $severity = 'moderate';
                $resultLabel = 'متوسط';
                $resultColor = 'amber';
                $adviceTitle = 'النصيحة العلاجية للحالة المتوسطة';
                $recommendation = "التشخيص الأولي: متوسط. تظهر أعراض متكررة بدرجة متوسطة ضمن محور ({$conditionLabel}) مع تأثير نسبي ({$impactRatio}%) في الحياة اليومية.";
            } else {
                $severity = 'high';
                $resultLabel = 'خطير';
                $resultColor = 'rose';
                $adviceTitle = 'النصيحة العلاجية العاجلة';
                $recommendation = "التشخيص الأولي: خطير. تشير إجاباتك إلى تكرار مرتفع وملحوظ لأعراض ({$conditionLabel}) مع تأثير يومي واضح ({$impactRatio}%).";
            }
            $tips = $this->defaultTipsForSeverity($severity);
        }

        $normalizedTotal = $symptomMax > 0 ? (int) round(($symptomScore / $symptomMax) * 42) : 0;

        $assessment = Assessment::create([
            'user_id' => $request->user()?->id,
            'condition_key' => $conditionKey,
            'condition_label' => $conditionLabel,
            'symptom_score' => $symptomScore,
            'symptom_max_score' => $symptomMax,
            'impact_score' => $impactScore,
            'impact_max_score' => $impactMax,
            'total_score' => $normalizedTotal,
            'mood_score' => $conditionKey === 'depression' ? $symptomScore : 0,
            'anxiety_score' => $conditionKey === 'anxiety' ? $symptomScore : 0,
            'burnout_score' => $conditionKey === 'burnout' ? $symptomScore : 0,
            'severity_level' => $severity,
            'result_label' => $resultLabel,
            'result_color' => $resultColor,
            'safety_flagged' => $safetyFlagged,
            'safety_level' => $safetyLevel,
            'recommendation' => $recommendation,
            'result_advice_title' => $adviceTitle,
            'result_tips' => $tips,
            'answers' => $conditionAnswers,
            'general_answers' => $generalAnswers,
            'treatment_answers' => $treatmentAnswers,
        ]);

        session(['last_assessment_id' => $assessment->id]);

        return redirect()->route('assessment.result', ['assessment' => $assessment->id]);
    }

    public function result(Request $request, ?Assessment $assessment = null): Response|RedirectResponse
    {
        if (! $assessment) {
            $lastId = session('last_assessment_id');
            if ($lastId) {
                $assessment = Assessment::find($lastId);
            }
        }

        if (! $assessment) {
            return redirect()->route('assessment.index');
        }

        $user = $request->user();
        $isOwner = $user && $assessment->user_id === $user->id;
        $isAdmin = $user && in_array($user->role, ['admin', 'super_admin'], true);
        $isCurrentSession = session('last_assessment_id') === $assessment->id;

        if (! $isOwner && ! $isAdmin && ! $isCurrentSession) {
            abort(403, 'عذراً، لا تملك صلاحية الاطلاع على نتائج هذا التقييم.');
        }

        $specialists = SpecialistProfile::with('user:id,name')
            ->where('is_approved', true)
            ->take(3)
            ->get();

        $assessment->load('user:id,name,email,phone,avatar');

        $conditionQuestions = Question::where('section_key', $assessment->condition_key ?? 'depression')
            ->orderBy('order_index')
            ->get();
        $generalQuestions = Question::where('section_key', 'general')
            ->orderBy('order_index')
            ->get();
        $treatmentQuestions = Question::where('section_key', 'treatment_plan')
            ->orderBy('order_index')
            ->get();

        return Inertia::render('Assessment/Result', [
            'assessment' => $assessment,
            'specialists' => $specialists,
            'conditionQuestions' => $conditionQuestions,
            'generalQuestions' => $generalQuestions,
            'treatmentQuestions' => $treatmentQuestions,
            'initialView' => $request->query('view') === 'plan' ? 'plan' : 'result',
        ]);
    }

    public function saveTreatmentPlan(Request $request, Assessment $assessment): RedirectResponse
    {
        $user = $request->user();
        $isOwner = $user && $assessment->user_id === $user->id;
        $isAdmin = $user && in_array($user->role, ['admin', 'super_admin'], true);

        if (! $isOwner && ! $isAdmin) {
            abort(403, 'غير مصرح لك بتحديث هذا التقييم.');
        }

        $validated = $request->validate([
            'treatment_answers' => 'required|array',
        ]);

        $assessment->update([
            'treatment_answers' => $validated['treatment_answers'],
        ]);

        return back()->with('success', 'تم حفظ تفضيلات الخطة العلاجية في ملفك بنجاح.');
    }

    private function getActiveConditions($questions)
    {
        $sections = AssessmentSection::where('type', 'condition')
            ->where('is_active', true)
            ->orderBy('order_index')
            ->orderBy('id')
            ->get();

        if ($sections->isNotEmpty()) {
            return $sections->map(fn ($s) => [
                'key' => $s->key,
                'label' => $s->label,
                'english' => $s->english_label,
                'goal' => $s->goal,
                'icon' => $s->icon,
                'total_count' => $questions->where('section_key', $s->key)->count(),
                'symptom_count' => $questions->where('section_key', $s->key)->where('counts_in_score', true)->count(),
            ])->values();
        }

        return ClinicalQuestionsData::conditionsMeta();
    }

    private function matchScoringRule(string $conditionKey, int $rawScore, int $percentScore, bool $safetyFlagged): ?ScoringRule
    {
        if ($safetyFlagged) {
            return null;
        }

        // First look for condition-specific rules (raw or percent)
        $specific = ScoringRule::where('section_key', $conditionKey)
            ->orderBy('order_index')
            ->orderBy('min_score')
            ->get();

        foreach ($specific as $rule) {
            $value = $rule->score_mode === 'raw' ? $rawScore : $percentScore;
            if ($value >= $rule->min_score && $value <= $rule->max_score) {
                return $rule;
            }
        }

        // Otherwise check global rules
        $global = ScoringRule::whereNull('section_key')
            ->orderBy('order_index')
            ->orderBy('min_score')
            ->get();

        foreach ($global as $rule) {
            $value = $rule->score_mode === 'raw' ? $rawScore : $percentScore;
            if ($value >= $rule->min_score && $value <= $rule->max_score) {
                return $rule;
            }
        }

        return null;
    }

    private function defaultTipsForSeverity(string $severity): array
    {
        return match ($severity) {
            'low' => [
                'حافظ على مواعيد نوم واستيقاظ ثابتة قدر الإمكان.',
                'استمر في التواصل الاجتماعي الإيجابي والأنشطة الممتعة.',
                'استفد من المقالات التوعوية ومفكرة المزاج في ملفك لمتابعة استقرارك.',
            ],
            'high' => [
                'تواصل فوراً مع أحد المختصين المعتمدين في المنصة أو أقرب مركز رعاية نفسية.',
                'لا تبقَ منعزلاً لفترات طويلة وشارك شخصاً مقرباً وموثوقاً بما تمر به.',
                'في حال وجود أي أفكار لإيذاء النفس، اطلب المساعدة البشرية والطبية فوراً.',
            ],
            default => [
                'طبّق تمرين التنفس العميق لمدة 5 دقائق عند الشعور بالتوتر أو تسارع الأفكار.',
                'قسّم مهامك اليومية وقلل من الأعباء غير الضرورية خلال هذا الأسبوع.',
                'استفد من أرقام المختصين في الواجهة الرابعة لترتيب استشارة أولية.',
            ],
        };
    }
}
