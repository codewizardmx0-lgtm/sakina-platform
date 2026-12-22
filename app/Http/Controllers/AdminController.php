<?php

namespace App\Http\Controllers;

use App\Models\Article;
use App\Models\Assessment;
use App\Models\ConsultationRequest;
use App\Models\Question;
use App\Models\ScoringRule;
use App\Models\SpecialistProfile;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminController extends Controller
{
    public function index(): Response
    {
        $stats = [
            'total_users' => User::where('role', 'beneficiary')->count(),
            'total_specialists' => SpecialistProfile::where('is_approved', true)->count(),
            'pending_specialists' => SpecialistProfile::where('is_approved', false)->count(),
            'approved_articles' => Article::where('status', 'approved')->count(),
            'pending_articles' => Article::where('status', 'pending')->count(),
            'total_assessments' => Assessment::count(),
            'high_severity_assessments' => Assessment::where('severity_level', 'high')->count(),
            'safety_flagged_assessments' => Assessment::where('safety_flagged', true)->count(),
            'total_consultations' => ConsultationRequest::count(),
            'pending_consultations' => ConsultationRequest::where('status', 'pending')->count(),
        ];

        $chartData = [
            'severity' => [
                'low' => Assessment::where('severity_level', 'low')->count(),
                'moderate' => Assessment::where('severity_level', 'moderate')->count(),
                'high' => Assessment::where('severity_level', 'high')->count(),
            ],
            'axes_avg' => [
                'mood' => round((float) Assessment::avg('mood_score'), 1),
                'anxiety' => round((float) Assessment::avg('anxiety_score'), 1),
                'burnout' => round((float) Assessment::avg('burnout_score'), 1),
            ],
        ];

        $users = User::latest()->get(['id', 'name', 'email', 'role', 'phone', 'is_active', 'created_at']);
        $specialists = SpecialistProfile::with('user:id,name,email,is_active')->latest()->get();
        $articles = Article::with('author:id,name')->latest()->get();
        $questions = Question::orderBy('section_key')->orderBy('order_index')->get();
        $consultations = ConsultationRequest::with('specialistProfile.user:id,name')->latest()->get();
        $scoringRules = ScoringRule::orderBy('min_score')->get();

        return Inertia::render('Admin/Dashboard', [
            'stats' => $stats,
            'chartData' => $chartData,
            'users' => $users,
            'specialists' => $specialists,
            'articles' => $articles,
            'questions' => $questions,
            'consultations' => $consultations,
            'scoringRules' => $scoringRules,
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

    public function storeSpecialist(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:users,email',
            'password' => 'required|string|min:6',
            'title' => 'required|string|max:100',
            'specialty' => 'required|string|max:255',
            'experience_years' => 'required|integer|min:0|max:60',
            'contact_phone' => 'required|string|max:30',
            'bio' => 'required|string|max:1500',
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => 'specialist',
            'phone' => $validated['contact_phone'],
            'is_active' => true,
        ]);

        SpecialistProfile::create([
            'user_id' => $user->id,
            'title' => $validated['title'],
            'specialty' => $validated['specialty'],
            'experience_years' => $validated['experience_years'],
            'contact_phone' => $validated['contact_phone'],
            'bio' => $validated['bio'],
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
            'bio' => 'required|string|max:1500',
        ]);

        $specialist->user?->update(['name' => $validated['name'], 'phone' => $validated['contact_phone']]);
        $specialist->update([
            'title' => $validated['title'],
            'specialty' => $validated['specialty'],
            'experience_years' => $validated['experience_years'],
            'contact_phone' => $validated['contact_phone'],
            'bio' => $validated['bio'],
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
        $specialist->update(['is_approved' => true]);

        return back()->with('success', 'تم اعتماد المستشار وإظهاره في الدليل.');
    }

    public function rejectSpecialist(SpecialistProfile $specialist): RedirectResponse
    {
        $specialist->update(['is_approved' => false]);

        return back()->with('success', 'تم إيقاف ظهور المستشار في الدليل.');
    }

    public function approveArticle(Article $article): RedirectResponse
    {
        $article->update([
            'status' => 'approved',
            'published_at' => now(),
        ]);

        return back()->with('success', 'تم اعتماد ونشر المقال التوعوي.');
    }

    public function rejectArticle(Article $article): RedirectResponse
    {
        $article->update(['status' => 'rejected']);

        return back()->with('success', 'تم رفض المقال.');
    }

    public function storeQuestion(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'category' => 'required|in:general,depression,anxiety,burnout,ocd,ptsd,sleep,treatment_plan,mood',
            'question_text' => 'required|string|max:500',
            'scale_type' => 'nullable|string|max:50',
        ]);

        $sectionKey = $validated['category'] === 'mood' ? 'depression' : $validated['category'];
        $scaleType = $validated['scale_type'] ?? 'frequency_0_3';

        $labels = [
            'general' => 'الأسئلة العامة المشتركة',
            'depression' => 'الاكتئاب',
            'anxiety' => 'اضطرابات القلق',
            'burnout' => 'الضغوط النفسية والاحتراق النفسي',
            'ocd' => 'الوسواس القهري',
            'ptsd' => 'اضطراب ما بعد الصدمة',
            'sleep' => 'اضطرابات النوم',
            'treatment_plan' => 'أسئلة الخطة العلاجية',
        ];

        $nextOrder = (Question::where('section_key', $sectionKey)->max('order_index') ?? 0) + 1;

        Question::create([
            'section_key' => $sectionKey,
            'category' => $sectionKey,
            'category_label' => $labels[$sectionKey] ?? $sectionKey,
            'sub_section' => 'أسئلة مضافة من الإدارة',
            'question_text' => $validated['question_text'],
            'scale_type' => $scaleType,
            'counts_in_score' => $scaleType === 'frequency_0_3' && ! in_array($sectionKey, ['general', 'treatment_plan'], true),
            'counts_in_impact' => $scaleType === 'impact_0_3',
            'is_safety' => $scaleType === 'safety',
            'order_index' => $nextOrder,
            'is_active' => true,
        ]);

        return back()->with('success', 'تمت إضافة السؤال بنجاح.');
    }

    public function updateQuestion(Request $request, Question $question): RedirectResponse
    {
        $validated = $request->validate([
            'category' => 'required|in:general,depression,anxiety,burnout,ocd,ptsd,sleep,treatment_plan,mood',
            'question_text' => 'required|string|max:500',
            'scale_type' => 'nullable|string|max:50',
        ]);

        $sectionKey = $validated['category'] === 'mood' ? 'depression' : $validated['category'];
        $scaleType = $validated['scale_type'] ?? $question->scale_type;

        $labels = [
            'general' => 'الأسئلة العامة المشتركة',
            'depression' => 'الاكتئاب',
            'anxiety' => 'اضطرابات القلق',
            'burnout' => 'الضغوط النفسية والاحتراق النفسي',
            'ocd' => 'الوسواس القهري',
            'ptsd' => 'اضطراب ما بعد الصدمة',
            'sleep' => 'اضطرابات النوم',
            'treatment_plan' => 'أسئلة الخطة العلاجية',
        ];

        $question->update([
            'section_key' => $sectionKey,
            'category' => $sectionKey,
            'category_label' => $labels[$sectionKey] ?? $sectionKey,
            'question_text' => $validated['question_text'],
            'scale_type' => $scaleType,
            'counts_in_score' => $scaleType === 'frequency_0_3' && ! in_array($sectionKey, ['general', 'treatment_plan'], true),
            'counts_in_impact' => $scaleType === 'impact_0_3',
            'is_safety' => $scaleType === 'safety',
        ]);

        return back()->with('success', 'تم تعديل السؤال بنجاح.');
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

    public function updateScoringRule(Request $request, ScoringRule $scoringRule): RedirectResponse
    {
        $validated = $request->validate([
            'label' => 'required|string|max:120',
            'min_score' => 'required|integer|min:0|max:100',
            'max_score' => 'required|integer|min:0|max:100',
            'recommendation' => 'required|string|max:1500',
        ]);

        $scoringRule->update($validated);

        return back()->with('success', 'تم تحديث قاعدة احتساب الدرجات بنجاح.');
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
            'safety_level',
            'severity_level',
            'created_at',
        ]);

        return response()->stream(function () use ($assessments) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, ['المعرف', 'الحالة النفسية', 'درجة الأعراض', 'الحد الأعلى للأعراض', 'تأثير الحياة اليومية', 'مؤشر السلامة', 'المستوى الوصفي', 'التاريخ']);

            foreach ($assessments as $row) {
                fputcsv($out, [
                    $row->id,
                    $row->condition_label ?? 'عام',
                    $row->symptom_score,
                    $row->symptom_max_score,
                    $row->impact_score . '/' . $row->impact_max_score,
                    $row->safety_level,
                    $row->severity_level,
                    $row->created_at->format('Y-m-d H:i'),
                ]);
            }

            fclose($out);
        }, 200, $headers);
    }
}
