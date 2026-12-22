<?php

namespace App\Http\Controllers;

use App\Models\Article;
use App\Models\AssessmentSection;
use App\Models\SpecialistProfile;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SpecialistDashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $profile = $user->specialistProfile ?? SpecialistProfile::create([
            'user_id' => $user->id,
            'title' => 'أخصائي نفسي',
            'specialty' => 'الاستشارات النفسية',
            'experience_years' => 1,
            'bio' => '',
            'contact_phone' => $user->phone ?? '',
            'avatar' => $user->avatar,
            'is_approved' => false,
        ]);

        $articles = $user->articles()->latest()->get();

        $baseCategories = [
            'القلق والتوتر',
            'الضغوط والاحتراق',
            'النوم والهدوء',
            'الصحة النفسية',
            'الدعم المجتمعي',
            'الاكتئاب والمزاج',
            'العلاقات الأسرية',
        ];
        $dynamicCategories = AssessmentSection::where('type', 'condition')->where('is_active', true)->pluck('label')->toArray();
        $categories = array_values(array_unique(array_merge($baseCategories, $dynamicCategories)));

        return Inertia::render('Specialist/Dashboard', [
            'specialistProfile' => $profile,
            'articles' => $articles,
            'categories' => $categories,
        ]);
    }

    public function updateProfile(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'nullable|string|max:255',
            'title' => 'required|string|max:100',
            'specialty' => 'required|string|max:255',
            'experience_years' => 'required|integer|min:0|max:60',
            'bio' => 'required|string|max:2000',
            'certificates' => 'nullable|string|max:1000',
            'contact_phone' => 'required|string|max:30',
            'avatar' => 'nullable|string|max:500000',
        ]);

        $user = $request->user();
        $profile = $user->specialistProfile;
        $avatar = array_key_exists('avatar', $validated) ? $validated['avatar'] : $profile?->avatar;

        $userUpdates = ['phone' => $validated['contact_phone'], 'avatar' => $avatar];
        if (! empty($validated['name'])) {
            $userUpdates['name'] = $validated['name'];
        }
        $user->update($userUpdates);

        $user->specialistProfile()->updateOrCreate(
            ['user_id' => $user->id],
            [
                'title' => $validated['title'],
                'specialty' => $validated['specialty'],
                'experience_years' => $validated['experience_years'],
                'bio' => $validated['bio'],
                'certificates' => $validated['certificates'] ?? null,
                'contact_phone' => $validated['contact_phone'],
                'avatar' => $avatar,
            ]
        );

        return back()->with('success', 'تم تحديث ملفك المهني والصورة الشخصية بنجاح.');
    }

    public function storeArticle(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'category' => 'required|string|max:100',
            'summary' => 'required|string|max:500',
            'content' => 'required|string',
            'reading_time' => 'required|integer|min:1|max:60',
            'cover_image' => 'nullable|string|max:600000',
        ]);

        Article::create([
            'author_id' => $request->user()->id,
            ...$validated,
            'status' => 'pending',
            'rejection_reason' => null,
        ]);

        return back()->with('success', 'تم إرسال المقال للمراجعة من قِبل الإدارة قبل النشر.');
    }

    public function updateArticle(Request $request, Article $article): RedirectResponse
    {
        $user = $request->user();
        abort_unless($article->author_id === $user->id || in_array($user->role, ['admin', 'super_admin'], true), 403);

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'category' => 'required|string|max:100',
            'summary' => 'required|string|max:500',
            'content' => 'required|string',
            'reading_time' => 'required|integer|min:1|max:60',
            'cover_image' => 'nullable|string|max:600000',
        ]);

        $cover = array_key_exists('cover_image', $validated) ? $validated['cover_image'] : $article->cover_image;

        $article->update([
            'title' => $validated['title'],
            'category' => $validated['category'],
            'summary' => $validated['summary'],
            'content' => $validated['content'],
            'reading_time' => $validated['reading_time'],
            'cover_image' => $cover,
            'status' => 'pending',
            'rejection_reason' => null,
        ]);

        return back()->with('success', 'تم تعديل المقال وإرساله مجدداً للمراجعة.');
    }

    public function destroyArticle(Request $request, Article $article): RedirectResponse
    {
        $user = $request->user();
        abort_unless($article->author_id === $user->id || in_array($user->role, ['admin', 'super_admin'], true), 403);

        $article->delete();

        return back()->with('success', 'تم حذف المقال بنجاح.');
    }
}
