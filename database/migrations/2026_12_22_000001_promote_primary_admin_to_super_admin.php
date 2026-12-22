<?php

use App\Models\ScoringRule;
use App\Models\User;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    public function up(): void
    {
        User::where('email', 'admin@sakina.com')->update([
            'name' => 'Super Admin',
            'role' => 'super_admin',
        ]);

        ScoringRule::where('level', 'low')->update(['label' => 'طبيعي']);
        ScoringRule::where('level', 'moderate')->update(['label' => 'متوسط']);
        ScoringRule::where('level', 'high')->update(['label' => 'خطير']);
    }

    public function down(): void
    {
        User::where('email', 'admin@sakina.com')->update([
            'name' => 'إدارة منصة سكينة',
            'role' => 'admin',
        ]);
    }
};
