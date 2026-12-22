<?php

namespace App\Http\Controllers;

use App\Models\MoodLog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class UserProfileController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $assessments = $user->assessments()->latest()->get();
        $moodLogs = $user->moodLogs()->latest()->take(20)->get();

        $chartData = $user->assessments()
            ->oldest()
            ->get(['id', 'condition_label', 'symptom_score', 'symptom_max_score', 'total_score', 'severity_level', 'result_label', 'created_at'])
            ->map(function ($item) {
                $pct = $item->symptom_max_score > 0
                    ? (int) round(($item->symptom_score / $item->symptom_max_score) * 100)
                    : (int) round(($item->total_score / 42) * 100);

                return [
                    'date' => $item->created_at->format('m/d'),
                    'condition' => $item->condition_label ?: 'تقييم عام',
                    'label' => $item->result_label ?: $item->severity_level,
                    'percent' => $pct,
                    'score' => $item->symptom_score,
                    'max' => $item->symptom_max_score ?: 42,
                    'total' => $item->total_score,
                ];
            });

        return Inertia::render('User/Profile', [
            'assessments' => $assessments,
            'moodLogs' => $moodLogs,
            'chartData' => $chartData,
        ]);
    }

    public function updateAvatar(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'avatar' => 'nullable|string|max:500000',
        ]);

        $request->user()->update([
            'avatar' => $validated['avatar'] ?? null,
        ]);

        return back()->with('success', $validated['avatar'] ? 'تم تحديث صورتك الشخصية بنجاح.' : 'تمت إزالة الصورة الشخصية.');
    }

    public function storeMood(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'mood' => 'required|in:happy,calm,anxious,sad,exhausted',
            'note' => 'nullable|string|max:500',
        ]);

        MoodLog::create([
            'user_id' => $request->user()->id,
            ...$validated,
        ]);

        return back()->with('success', 'تم حفظ حالتك المزاجية في مفكرتك الخاصة.');
    }

    public function updateMood(Request $request, MoodLog $moodLog): RedirectResponse
    {
        abort_unless($moodLog->user_id === $request->user()->id, 403);

        $validated = $request->validate([
            'mood' => 'required|in:happy,calm,anxious,sad,exhausted',
            'note' => 'nullable|string|max:500',
        ]);

        $moodLog->update($validated);

        return back()->with('success', 'تم تعديل تدوينة المزاج.');
    }

    public function destroyMood(Request $request, MoodLog $moodLog): RedirectResponse
    {
        abort_unless($moodLog->user_id === $request->user()->id, 403);

        $moodLog->delete();

        return back()->with('success', 'تم حذف تدوينة المزاج.');
    }
}
