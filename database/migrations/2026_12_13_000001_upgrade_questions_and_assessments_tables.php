<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('questions', function (Blueprint $table) {
            $table->string('section_key')->default('general')->after('id'); // general, depression, anxiety, burnout, ocd, ptsd, sleep, treatment_plan
            $table->string('sub_section')->nullable()->after('category_label');
            $table->string('scale_type')->default('frequency_0_3')->after('question_text');
            $table->json('options')->nullable()->after('scale_type');
            $table->boolean('counts_in_score')->default(true)->after('options');
            $table->boolean('counts_in_impact')->default(false)->after('counts_in_score');
            $table->boolean('is_safety')->default(false)->after('counts_in_impact');
        });

        Schema::table('assessments', function (Blueprint $table) {
            $table->string('condition_key')->default('depression')->after('user_id');
            $table->string('condition_label')->nullable()->after('condition_key');
            $table->integer('symptom_score')->default(0)->after('condition_label');
            $table->integer('symptom_max_score')->default(42)->after('symptom_score');
            $table->integer('impact_score')->default(0)->after('symptom_max_score');
            $table->integer('impact_max_score')->default(0)->after('impact_score');
            $table->boolean('safety_flagged')->default(false)->after('severity_level');
            $table->string('safety_level')->default('safe')->after('safety_flagged'); // safe, past, ideation, urgent_plan
            $table->json('general_answers')->nullable()->after('answers');
            $table->json('treatment_answers')->nullable()->after('general_answers');
        });
    }

    public function down(): void
    {
        Schema::table('questions', function (Blueprint $table) {
            $table->dropColumn([
                'section_key',
                'sub_section',
                'scale_type',
                'options',
                'counts_in_score',
                'counts_in_impact',
                'is_safety',
            ]);
        });

        Schema::table('assessments', function (Blueprint $table) {
            $table->dropColumn([
                'condition_key',
                'condition_label',
                'symptom_score',
                'symptom_max_score',
                'impact_score',
                'impact_max_score',
                'safety_flagged',
                'safety_level',
                'general_answers',
                'treatment_answers',
            ]);
        });
    }
};
