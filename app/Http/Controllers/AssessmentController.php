<?php

namespace App\Http\Controllers;

use App\Models\Assessment;
use App\Models\Question;
use App\Models\SpecialistProfile;
use Database\Seeders\ClinicalQuestionsData;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AssessmentController extends Controller
{
    public function index(Request $request): Response
    {
        $questions = Question::where('is_active', true)
            ->orderBy('section_key')
            ->orderBy('order_index')
            ->get();

        $lastAssessment = $request->user()?->assessments()->latest()->first();

        $specialists = SpecialistProfile::with('user:id,name')
            ->where('is_approved', true)
            ->take(3)
            ->get();

        return Inertia::render('Assessment/Index', [
            'questions' => $questions,
            'conditions' => ClinicalQuestionsData::conditionsMeta(),
            'lastGeneralAnswers' => $lastAssessment?->general_answers ?? [],
            'specialists' => $specialists,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'condition_key' => 'required|in:depression,anxiety,burnout,ocd,ptsd,sleep',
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

        $conditionsMap = collect(ClinicalQuestionsData::conditionsMeta())->keyBy('key');
        $conditionLabel = $conditionsMap[$conditionKey]['label'] ?? $conditionKey;

        // 1. تقييم قاعدة السلامة الأساسية فوراً (أسئلة 22-25 في الاكتئاب أو أي سؤال سلامة)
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

        // 2. حساب مجموع أسئلة الأعراض للحالة المختارة فقط (باستبعاد المدة والتاريخ والعلاج والسلامة)
        $symptomScore = 0;
        $symptomMax = 0;

        foreach ($conditionQuestions->where('counts_in_score', true) as $q) {
            $ans = $conditionAnswers[$q->id] ?? ($conditionAnswers[(string) $q->id] ?? 0);
            $val = is_array($ans) ? (int) ($ans['value'] ?? 0) : (int) $ans;
            $val = max(0, min(3, $val));
            $symptomScore += $val;
            $symptomMax += 3;
        }

        // 3. حساب تأثير الأعراض في الحياة اليومية بصورة مستقلة
        $impactScore = 0;
        $impactMax = 0;

        foreach ($generalQuestions->where('counts_in_impact', true) as $q) {
            $ans = $generalAnswers[$q->id] ?? ($generalAnswers[(string) $q->id] ?? 0);
            $val = is_array($ans) ? (int) ($ans['value'] ?? 0) : (int) $ans;
            $val = max(0, min(3, $val));
            $impactScore += $val;
            $impactMax += 3;
        }

        foreach ($conditionQuestions->where('counts_in_impact', true) as $q) {
            $ans = $conditionAnswers[$q->id] ?? ($conditionAnswers[(string) $q->id] ?? 0);
            $maxForQ = $q->scale_type === 'ocd_time_0_4' ? 4 : 3;
            $val = is_array($ans) ? (int) ($ans['value'] ?? 0) : (int) $ans;
            $val = max(0, min($maxForQ, $val));
            $impactScore += $val;
            $impactMax += $maxForQ;
        }

        // 4. تحديد المؤشر الوصفي (غير تشخيصي)
        $symptomRatio = $symptomMax > 0 ? round(($symptomScore / $symptomMax) * 100) : 0;
        $impactRatio = $impactMax > 0 ? round(($impactScore / $impactMax) * 100) : 0;

        if ($safetyFlagged) {
            $severity = 'high';
            $recommendation = 'تنبيه سلامة عاجل: تشير إجاباتك في قسم السلامة إلى وجود أفكار أو خطة حالية لإيذاء النفس. نرجو منك عدم البقاء بمفردك والتواصل فوراً مع أحد المختصين أو خدمات الطوارئ للحصول على دعم بشري عاجل.';
        } elseif ($symptomRatio <= 33) {
            $severity = 'low';
            $recommendation = "مؤشر وصفي أولي: تكرار الأعراض في محور ({$conditionLabel}) منخفض نسبياً ({$symptomScore} من {$symptomMax}). هذا المؤشر وصفي فقط ولا يُعد تشخيصاً طبياً. استمر في العادات الصحية والمحتوى التوعوي.";
        } elseif ($symptomRatio <= 67) {
            $severity = 'moderate';
            $recommendation = "مؤشر وصفي أولي: توجد مؤشرات متوسطة لتكرار الأعراض في محور ({$conditionLabel}) بدرجة ({$symptomScore} من {$symptomMax}) وتأثير يومي ({$impactRatio}%). هذا المؤشر وصفي ولا يُعد تشخيصاً طبياً، ونوصي بالاستفادة من الإرشادات أو التحدث مع مختص.";
        } else {
            $severity = 'high';
            $recommendation = "مؤشر وصفي أولي: تشير إجاباتك إلى ارتفاع ملحوظ في تكرار الأعراض ضمن محور ({$conditionLabel}) بدرجة ({$symptomScore} من {$symptomMax}) وتأثير يومي ({$impactRatio}%). هذا المؤشر وصفي ولا يُعد تشخيصاً طبياً، ونوصي بشدة بالتواصل مع أحد المختصين المعتمدين.";
        }

        // درجة موحدة من 42 للحفاظ على توافق الرسم البياني الزمني عبر التقييمات المختلفة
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
            'safety_flagged' => $safetyFlagged,
            'safety_level' => $safetyLevel,
            'recommendation' => $recommendation,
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

        // Enforce privacy: only owner, admin, or current guest session can view
        $user = $request->user();
        $isOwner = $user && $assessment->user_id === $user->id;
        $isAdmin = $user && $user->role === 'admin';
        $isCurrentSession = session('last_assessment_id') === $assessment->id;

        if (! $isOwner && ! $isAdmin && ! $isCurrentSession) {
            abort(403, 'عذراً، لا تملك صلاحية الاطلاع على نتائج هذا التقييم.');
        }

        $specialists = SpecialistProfile::with('user:id,name')
            ->where('is_approved', true)
            ->take(3)
            ->get();

        $assessment->load('user:id,name,email,phone');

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
        ]);
    }
}
