<?php

namespace App\Http\Controllers;

use App\Models\SpecialistProfile;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SpecialistDirectoryController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->value();
        $user = $request->user();

        $hasAssessment = $user ? $user->assessments()->exists() : false;
        $canViewContacts = $user && (in_array($user->role, ['super_admin', 'admin', 'specialist'], true) || $hasAssessment);

        $columns = ['id', 'user_id', 'title', 'specialty', 'experience_years', 'bio', 'certificates', 'avatar', 'is_approved'];
        if ($canViewContacts) {
            $columns[] = 'contact_phone';
        }

        $specialists = SpecialistProfile::with('user:id,name,email')
            ->where('is_approved', true)
            ->when($search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('specialty', 'like', "%{$search}%")
                        ->orWhere('title', 'like', "%{$search}%")
                        ->orWhereHas('user', fn ($u) => $u->where('name', 'like', "%{$search}%"));
                });
            })
            ->get($columns);

        return Inertia::render('Specialists/Directory', [
            'specialists' => $specialists,
            'filters' => ['search' => $search],
            'canViewContacts' => $canViewContacts,
            'isLoggedIn' => (bool) $user,
        ]);
    }
}
