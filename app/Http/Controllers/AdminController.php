<?php

namespace App\Http\Controllers;

use App\Models\Article;
use App\Models\Assessment;
use App\Models\AssessmentSection;
use App\Models\Question;
use App\Models\ScoringRule;
use App\Models\SpecialistProfile;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminController extends Controller
{
    public function index(): Response
    {
        $sections = AssessmentSection::orderBy('order_index')->orderBy('id')->get();
        $conditionSections = $sections->where('type', 'condition')->values();

        $stats = [
            'total_users' => User::where('role', 'beneficiary')->count(),
            'total_specialists' => SpecialistProfile::where('is_approved', true)->count(),
            'pending_specialists' => SpecialistProfile::where('is_approved', false)->count(),
            'approved_articles' => Article::where('status', 'approved')->count(),
            'pending_articles' => Article::where('status', 'pending')->count(),
            'total_assessments' => Assessment::count(),
            'high_severity_assessments' => Assessment::where('severity_level', 'high')->count(),
            'safety_flagged_assessments' => Assessment::where('safety_flagged', true)->count(),
        ];

        $axesDynamic = $conditionSections->map(function ($sec) {
            $query = Assessment::where('condition_key', $sec->key);
            $count = (clone $query)->count();
            $avgPct = 0;
            if ($count > 0) {
                $avgPct = round((clone $query)->get(['symptom_score', 'symptom_max_score'])->avg(function ($a) {
                    return $a->symptom_max_score > 0 ? ($a->symptom_score / $a->symptom_max_score) * 100 : 0;
                }), 1);
            }

            return [
                'key' => $sec->key,
                'name' => $sec->label,
                'avg' => $avgPct,
                'count' => $count,
            ];
        })->values();

        $chartData = [
            'severity' => [
                'low' => Assessment::where('severity_level', 'low')->count(),
                'moderate' => Assessment::where('severity_level', 'moderate')->count(),
                'high' => Assessment::where('severity_level', 'high')->count(),
            ],
            'axes_dynamic' => $axesDynamic,
        ];

        $users = User::withCount(['assessments', 'articles'])
            ->latest()
            ->get(['id', 'name', 'email', 'role', 'phone', 'avatar', 'is_active', 'created_at']);

        $specialists = SpecialistProfile::with(['user' => fn ($q) => $q->select('id', 'name', 'email', 'phone', 'is_active', 'created_at')->withCount('articles')])
            ->latest()
            ->get();

        $articles = Article::with('author:id,name,email')->latest()->get();
        $questions = Question::orderBy('section_key')->orderBy('order_index')->orderBy('id')->get();
        $scoringRules = ScoringRule::orderByRaw('section_key IS NOT NULL')->orderBy('section_key')->orderBy('order_index')->orderBy('min_score')->get();

        $recentAssessments = Assessment::with('user:id,name,email')
            ->latest()
            ->take(50)
            ->get([
                'id',
                'user_id',
                'condition_key',
                'condition_label',
                'symptom_score',
                'symptom_max_score',
                'impact_score',
                'impact_max_score',
                'severity_level',
                'result_label',
                'result_color',
                'safety_flagged',
                'created_at',
            ]);

        return Inertia::render('Admin/Dashboard', [
            'stats' => $stats,
            'chartData' => $chartData,
            'users' => $users,
            'specialists' => $specialists,
            'articles' => $articles,
            'sections' => $sections,
            'questions' => $questions,
            'scoringRules' => $scoringRules,
            'recentAssessments' => $recentAssessments,
        ]);
    }

    public function storeAdmin(Request $request): RedirectResponse
    {
        abort_unless($request->user()?->role === 'super_admin', 403, 'صلاحية إضافة المشرفين مخصصة لـ Super Admin فقط.');

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:users,email',
            'password' => 'required|string|min:6',
            'phone' => 'nullable|string|max:30',
        ]);

        User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => 'admin',
            'phone' => $validated['phone'] ?? null,
            'is_active' => true,
        ]);

        return back()->with('success', 'تمت إضافة المشرف الجديد بصلاحيات الإدارة بنجاح.');
    }

    public function toggleUser(Request $request, User $user): RedirectResponse
    {
        if ($user->role === 'super_admin') {
            return back()->with('error', 'لا يمكن تعطيل حساب Super Admin.');
        }

        if ($user->role === 'admin' && $request->user()?->role !== 'super_admin') {
            return back()->with('error', 'صلاحية تعديل المشرفين متاحة لـ Super Admin فقط.');
        }

        $user->update(['is_active' => ! $user->is_active]);

        return back()->with('success', 'تم تحديث حالة المستخدم.');
    }

    public function destroyUser(Request $request, User $user): RedirectResponse
    {
        if ($user->role === 'super_admin') {
            return back()->with('error', 'لا يمكن حذف حساب Super Admin.');
        }

        if ($user->role === 'admin' && $request->user()?->role !== 'super_admin') {
            return back()->with('error', 'صلاحية حذف المشرفين متاحة لـ Super Admin فقط.');
        }

        $user->delete();

        return back()->with('success', 'تم حذف حساب المستخدم بنجاح.');
    }

    // --- Specialists ---
    public function storeSpecialist(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:users,email',
            'password' => 'nullable|string|min:6',
            'title' => 'required|string|max:100',
            'specialty' => 'required|string|max:255',
            'experience_years' => 'required|integer|min:0|max:60',
            'contact_phone' => 'required|string|max:30',
            'certificates' => 'nullable|string|max:1000',
            'bio' => 'required|string|max:2000',
            'avatar' => 'nullable|string|max:500000',
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password'] ?: 'password'),
            'role' => 'specialist',
            'phone' => $validated['contact_phone'],
            'avatar' => $validated['avatar'] ?? null,
            'is_active' => true,
        ]);

        SpecialistProfile::create([
            'user_id' => $user->id,
            'title' => $validated['title'],
            'specialty' => $validated['specialty'],
            'experience_years' => $validated['experience_years'],
            'contact_phone' => $validated['contact_phone'],
            'certificates' => $validated['certificates'] ?? null,
            'bio' => $validated['bio'],
            'avatar' => $validated['avatar'] ?? null,
            'is_approved' => true,
        ]);

        return back()->with('success', 'تمت إضافة المستشار واعتماده في الدليل بنجاح.');
    }

    public function updateSpecialist(Request $request, SpecialistProfile $specialist): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'title' => 'required|string|max:100',
            'specialty' => 'required|string|max:255',
            'experience_years' => 'required|integer|min:0|max:60',
            'contact_phone' => 'required|string|max:30',
            'certificates' => 'nullable|string|max:1000',
            'bio' => 'required|string|max:2000',
            'avatar' => 'nullable|string|max:500000',
        ]);

        $avatar = array_key_exists('avatar', $validated) ? $validated['avatar'] : $specialist->avatar;

        $specialist->user?->update([
            'name' => $validated['name'],
            'phone' => $validated['contact_phone'],
            'avatar' => $avatar,
        ]);

        $specialist->update([
            'title' => $validated['title'],
            'specialty' => $validated['specialty'],
            'experience_years' => $validated['experience_years'],
            'contact_phone' => $validated['contact_phone'],
            'certificates' => $validated['certificates'] ?? null,
            'bio' => $validated['bio'],
            'avatar' => $avatar,
        ]);

        return back()->with('success', 'تم تحديث بيانات المستشار بنجاح.');
    }

    public function destroySpecialist(SpecialistProfile $specialist): RedirectResponse
    {
        $user = $specialist->user;
        $specialist->delete();
        if ($user && $user->role === 'specialist') {
            $user->delete();
        }

        return back()->with('success', 'تم حذف المستشار من النظام.');
    }

    public function approveSpecialist(SpecialistProfile $specialist): RedirectResponse
    {
        $specialist->update([
            'is_approved' => true,
            'rejection_reason' => null,
        ]);

        return back()->with('success', 'تم اعتماد المستشار وإظهاره في الدليل.');
    }

    public function rejectSpecialist(Request $request, SpecialistProfile $specialist): RedirectResponse
    {
        $validated = $request->validate([
            'rejection_reason' => 'nullable|string|max:1000',
        ]);

        $specialist->update([
            'is_approved' => false,
            'rejection_reason' => $validated['rejection_reason'] ?? null,
        ]);

        return back()->with('success', 'تم إيقاف ظهور المستشار وحفظ الملاحظة.');
    }

    // --- Articles ---
    public function approveArticle(Article $article): RedirectResponse
    {
        $article->update([
            'status' => 'approved',
            'rejection_reason' => null,
            'published_at' => $article->published_at ?? now(),
        ]);

        return back()->with('success', 'تم اعتماد ونشر المقال التوعوي.');
    }

    public function rejectArticle(Request $request, Article $article): RedirectResponse
    {
        $validated = $request->validate([
            'rejection_reason' => 'nullable|string|max:1000',
        ]);

        $article->update([
            'status' => 'rejected',
            'rejection_reason' => $validated['rejection_reason'] ?? null,
        ]);

        return back()->with('success', 'تم رفض المقال وإرسال السبب للمختص.');
    }

    public function destroyArticle(Article $article): RedirectResponse
    {
        $article->delete();

        return back()->with('success', 'تم حذف المقال نهائياً.');
    }

    // --- Dynamic Sections / Psychological Conditions ---
    public function storeSection(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'key' => 'nullable|string|max:60|regex:/^[a-z0-9_]+$/|unique:assessment_sections,key',
            'label' => 'required|string|max:160',
            'english_label' => 'nullable|string|max:160',
            'goal' => 'nullable|string|max:800',
            'icon' => 'nullable|string|max:40',
            'type' => 'required|in:general,condition,treatment_plan',
            'order_index' => 'nullable|integer|min:0|max:999',
        ]);

        $key = $validated['key'] ?: Str::slug($validated['english_label'] ?: ('sec_'.Str::random(6)), '_');
        if ($key === '' || AssessmentSection::where('key', $key)->exists()) {
            $key = 'cond_'.Str::lower(Str::random(6));
        }

        $nextOrder = $validated['order_index'] ?? ((AssessmentSection::where('type', $validated['type'])->max('order_index') ?? 0) + 1);

        AssessmentSection::create([
            'key' => $key,
            'label' => $validated['label'],
            'english_label' => $validated['english_label'] ?? null,
            'goal' => $validated['goal'] ?? null,
            'icon' => $validated['icon'] ?: 'sparkles',
            'type' => $validated['type'],
            'order_index' => $nextOrder,
            'is_active' => true,
        ]);

        return back()->with('success', 'تمت إضافة النوع/القسم الجديد بنجاح.');
    }

    public function updateSection(Request $request, AssessmentSection $section): RedirectResponse
    {
        $validated = $request->validate([
            'label' => 'required|string|max:160',
            'english_label' => 'nullable|string|max:160',
            'goal' => 'nullable|string|max:800',
            'icon' => 'nullable|string|max:40',
            'order_index' => 'nullable|integer|min:0|max:999',
        ]);

        $section->update([
            'label' => $validated['label'],
            'english_label' => $validated['english_label'] ?? $section->english_label,
            'goal' => $validated['goal'] ?? null,
            'icon' => $validated['icon'] ?: $section->icon,
            'order_index' => $validated['order_index'] ?? $section->order_index,
        ]);

        // Keep existing question labels aligned with section label
        Question::where('section_key', $section->key)->update(['category_label' => $validated['label']]);

        return back()->with('success', 'تم تحديث بيانات النوع/القسم بنجاح.');
    }

    public function toggleSection(AssessmentSection $section): RedirectResponse
    {
        $section->update(['is_active' => ! $section->is_active]);

        return back()->with('success', 'تم تحديث حالة تفعيل النوع/القسم.');
    }

    public function destroySection(AssessmentSection $section): RedirectResponse
    {
        if (in_array($section->key, ['general', 'treatment_plan'], true)) {
            return back()->with('error', 'لا يمكن حذف قسم الأسئلة العامة أو الخطة العلاجية الأساسي.');
        }

        Question::where('section_key', $section->key)->delete();
        $section->delete();

        return back()->with('success', 'تم حذف النوع/القسم وجميع الأسئلة المرتبطة به.');
    }

    // --- Dynamic Questions & Custom Options ---
    public function storeQuestion(Request $request): RedirectResponse
    {
        $allowedKeys = AssessmentSection::pluck('key')->toArray();

        $validated = $request->validate([
            'category' => ['required', 'string', Rule::in(array_merge($allowedKeys, ['mood']))],
            'sub_section' => 'nullable|string|max:160',
            'question_text' => 'required|string|max:600',
            'scale_type' => 'required|in:frequency_0_3,impact_0_3,duration_1_5,yes_no_unsure,yes_no_with_note,ocd_time_0_4,choice,multi_choice,safety,number,text',
            'options' => 'nullable|array',
            'options.*.label' => 'required_with:options|string|max:200',
            'options.*.value' => 'required_with:options',
            'options.*.sub' => 'nullable|string|max:40',
            'counts_in_score' => 'nullable|boolean',
            'counts_in_impact' => 'nullable|boolean',
            'is_safety' => 'nullable|boolean',
            'order_index' => 'nullable|integer|min:1|max:999',
            'is_active' => 'nullable|boolean',
        ]);

        $sectionKey = $validated['category'] === 'mood' ? 'depression' : $validated['category'];
        $section = AssessmentSection::where('key', $sectionKey)->first();
        $scaleType = $validated['scale_type'];

        $nextOrder = $validated['order_index'] ?? ((Question::where('section_key', $sectionKey)->max('order_index') ?? 0) + 1);
        $cleanOptions = $this->sanitizeOptions($validated['options'] ?? null);

        $defaultCountsScore = in_array($scaleType, ['frequency_0_3', 'choice'], true)
            && ! in_array($sectionKey, ['general', 'treatment_plan'], true)
            && ! ($validated['is_safety'] ?? false);

        Question::create([
            'section_key' => $sectionKey,
            'category' => $sectionKey,
            'category_label' => $section?->label ?? $sectionKey,
            'sub_section' => $validated['sub_section'] ?: 'أسئلة مضافة من الإدارة',
            'question_text' => $validated['question_text'],
            'scale_type' => $scaleType,
            'options' => $cleanOptions,
            'counts_in_score' => array_key_exists('counts_in_score', $validated)
                ? (bool) $validated['counts_in_score']
                : $defaultCountsScore,
            'counts_in_impact' => array_key_exists('counts_in_impact', $validated)
                ? (bool) $validated['counts_in_impact']
                : ($scaleType === 'impact_0_3'),
            'is_safety' => array_key_exists('is_safety', $validated)
                ? (bool) $validated['is_safety']
                : ($scaleType === 'safety'),
            'order_index' => $nextOrder,
            'is_active' => array_key_exists('is_active', $validated) ? (bool) $validated['is_active'] : true,
        ]);

        return back()->with('success', 'تمت إضافة السؤال وخياراته بنجاح.');
    }

    public function updateQuestion(Request $request, Question $question): RedirectResponse
    {
        $allowedKeys = AssessmentSection::pluck('key')->toArray();

        $validated = $request->validate([
            'category' => ['required', 'string', Rule::in(array_merge($allowedKeys, ['mood']))],
            'sub_section' => 'nullable|string|max:160',
            'question_text' => 'required|string|max:600',
            'scale_type' => 'nullable|in:frequency_0_3,impact_0_3,duration_1_5,yes_no_unsure,yes_no_with_note,ocd_time_0_4,choice,multi_choice,safety,number,text',
            'options' => 'nullable|array',
            'options.*.label' => 'required_with:options|string|max:200',
            'options.*.value' => 'required_with:options',
            'options.*.sub' => 'nullable|string|max:40',
            'counts_in_score' => 'nullable|boolean',
            'counts_in_impact' => 'nullable|boolean',
            'is_safety' => 'nullable|boolean',
            'order_index' => 'nullable|integer|min:1|max:999',
            'is_active' => 'nullable|boolean',
        ]);

        $sectionKey = $validated['category'] === 'mood' ? 'depression' : $validated['category'];
        $section = AssessmentSection::where('key', $sectionKey)->first();
        $scaleType = $validated['scale_type'] ?? $question->scale_type;

        $updateData = [
            'section_key' => $sectionKey,
            'category' => $sectionKey,
            'category_label' => $section?->label ?? $sectionKey,
            'sub_section' => $validated['sub_section'] ?: $question->sub_section,
            'question_text' => $validated['question_text'],
            'scale_type' => $scaleType,
            'order_index' => $validated['order_index'] ?? $question->order_index,
        ];

        if (array_key_exists('options', $validated)) {
            $updateData['options'] = $this->sanitizeOptions($validated['options']);
        }
        if (array_key_exists('counts_in_score', $validated)) {
            $updateData['counts_in_score'] = (bool) $validated['counts_in_score'];
        }
        if (array_key_exists('counts_in_impact', $validated)) {
            $updateData['counts_in_impact'] = (bool) $validated['counts_in_impact'];
        }
        if (array_key_exists('is_safety', $validated)) {
            $updateData['is_safety'] = (bool) $validated['is_safety'];
        }
        if (array_key_exists('is_active', $validated)) {
            $updateData['is_active'] = (bool) $validated['is_active'];
        }

        $question->update($updateData);

        return back()->with('success', 'تم تعديل السؤال وخياراته بنجاح.');
    }

    public function toggleQuestion(Question $question): RedirectResponse
    {
        $question->update(['is_active' => ! $question->is_active]);

        return back()->with('success', 'تم تحديث حالة السؤال.');
    }

    public function destroyQuestion(Question $question): RedirectResponse
    {
        $question->delete();

        return back()->with('success', 'تم حذف السؤال.');
    }

    // --- Unlimited Dynamic Scoring Rules ---
    public function storeScoringRule(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'label' => 'required|string|max:120',
            'section_key' => 'nullable|string|max:60',
            'score_mode' => 'required|in:percent,raw',
            'min_score' => 'required|integer|min:0|max:500',
            'max_score' => 'required|integer|gte:min_score|max:500',
            'color' => 'required|in:emerald,green,teal,sky,amber,orange,rose,red,slate',
            'severity_group' => 'required|in:low,moderate,high',
            'advice_title' => 'nullable|string|max:200',
            'recommendation' => 'required|string|max:2000',
            'tips' => 'nullable|array',
            'tips.*' => 'nullable|string|max:400',
            'order_index' => 'nullable|integer|min:0|max:999',
        ]);

        $tips = collect($validated['tips'] ?? [])
            ->map(fn ($t) => trim((string) $t))
            ->filter()
            ->values()
            ->all();

        ScoringRule::create([
            'level' => 'rule_'.Str::lower(Str::random(8)),
            'section_key' => $validated['section_key'] ?: null,
            'score_mode' => $validated['score_mode'],
            'label' => $validated['label'],
            'min_score' => $validated['min_score'],
            'max_score' => $validated['max_score'],
            'color' => $validated['color'],
            'severity_group' => $validated['severity_group'],
            'advice_title' => $validated['advice_title'] ?: ('النصيحة العلاجية: '.$validated['label']),
            'recommendation' => $validated['recommendation'],
            'tips' => $tips,
            'order_index' => $validated['order_index'] ?? ((ScoringRule::max('order_index') ?? 0) + 1),
        ]);

        return back()->with('success', 'تمت إضافة نطاق نتيجة جديد بنجاح.');
    }

    public function updateScoringRule(Request $request, ScoringRule $scoringRule): RedirectResponse
    {
        $validated = $request->validate([
            'label' => 'required|string|max:120',
            'section_key' => 'nullable|string|max:60',
            'score_mode' => 'nullable|in:percent,raw',
            'min_score' => 'required|integer|min:0|max:500',
            'max_score' => 'required|integer|gte:min_score|max:500',
            'color' => 'nullable|in:emerald,green,teal,sky,amber,orange,rose,red,slate',
            'severity_group' => 'nullable|in:low,moderate,high',
            'advice_title' => 'nullable|string|max:200',
            'recommendation' => 'required|string|max:2000',
            'tips' => 'nullable|array',
            'tips.*' => 'nullable|string|max:400',
            'order_index' => 'nullable|integer|min:0|max:999',
        ]);

        $tips = array_key_exists('tips', $validated)
            ? collect($validated['tips'] ?? [])->map(fn ($t) => trim((string) $t))->filter()->values()->all()
            : $scoringRule->tips;

        $scoringRule->update([
            'label' => $validated['label'],
            'section_key' => array_key_exists('section_key', $validated) ? ($validated['section_key'] ?: null) : $scoringRule->section_key,
            'score_mode' => $validated['score_mode'] ?? $scoringRule->score_mode,
            'min_score' => $validated['min_score'],
            'max_score' => $validated['max_score'],
            'color' => $validated['color'] ?? $scoringRule->color,
            'severity_group' => $validated['severity_group'] ?? $scoringRule->severity_group,
            'advice_title' => $validated['advice_title'] ?? $scoringRule->advice_title,
            'recommendation' => $validated['recommendation'],
            'tips' => $tips,
            'order_index' => $validated['order_index'] ?? $scoringRule->order_index,
        ]);

        return back()->with('success', 'تم تحديث قاعدة احتساب الدرجات بنجاح.');
    }

    public function destroyScoringRule(ScoringRule $scoringRule): RedirectResponse
    {
        $scoringRule->delete();

        return back()->with('success', 'تم حذف نطاق النتيجة.');
    }

    public function exportAssessmentsCsv(): StreamedResponse
    {
        $headers = [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="sakina-assessments-stats.csv"',
        ];

        $assessments = Assessment::latest()->get([
            'id',
            'condition_label',
            'symptom_score',
            'symptom_max_score',
            'impact_score',
            'impact_max_score',
            'severity_level',
            'result_label',
            'safety_flagged',
            'created_at',
        ]);

        return response()->stream(function () use ($assessments) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, ['ID', 'الحالة النفسية', 'درجة الأعراض', 'الحد الأعلى', 'درجة التأثير', 'الأثر الأعلى', 'التصنيف', 'نتيجة القاعدة', 'تنبيه سلامة', 'التاريخ']);

            foreach ($assessments as $row) {
                fputcsv($out, [
                    $row->id,
                    $row->condition_label,
                    $row->symptom_score,
                    $row->symptom_max_score,
                    $row->impact_score,
                    $row->impact_max_score,
                    $row->severity_level,
                    $row->result_label ?: $row->severity_level,
                    $row->safety_flagged ? 'نعم - عاجل' : 'لا',
                    $row->created_at?->format('Y-m-d H:i'),
                ]);
            }

            fclose($out);
        }, 200, $headers);
    }

    private function sanitizeOptions(?array $options): ?array
    {
        if (! is_array($options) || count($options) === 0) {
            return null;
        }

        $clean = [];
        foreach ($options as $opt) {
            $label = trim((string) ($opt['label'] ?? ''));
            if ($label === '') {
                continue;
            }
            $rawVal = $opt['value'] ?? $label;
            $value = is_numeric($rawVal) ? (int) $rawVal : (string) $rawVal;
            $entry = ['value' => $value, 'label' => $label];
            if (isset($opt['sub']) && trim((string) $opt['sub']) !== '') {
                $entry['sub'] = trim((string) $opt['sub']);
            }
            $clean[] = $entry;
        }

        return count($clean) > 0 ? $clean : null;
    }
}
