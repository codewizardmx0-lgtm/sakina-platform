<?php

namespace Tests\Feature;

use App\Models\Question;
use App\Models\SpecialistProfile;
use App\Models\User;
use Database\Seeders\SakinaSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SakinaPlatformTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_pages_load_successfully(): void
    {
        $this->seed(SakinaSeeder::class);

        $this->get('/')->assertStatus(200);
        $this->get('/assessment')->assertRedirect('/login');
        $this->get('/specialists-directory')->assertStatus(200);
        $this->get('/articles')->assertStatus(200);
    }

    public function test_assessment_calculates_scores_and_redirects_to_result(): void
    {
        $this->seed(SakinaSeeder::class);
        $beneficiary = User::where('email', 'user@sakina.com')->first();

        // Check all 174 clinical questions seeded cleanly
        $this->assertEquals(174, Question::count());

        $depQuestions = Question::where('section_key', 'depression')->orderBy('order_index')->get();
        $conditionAnswers = [];
        foreach ($depQuestions as $q) {
            if ($q->counts_in_score) {
                $conditionAnswers[$q->id] = 2; // 14 * 2 = 28
            } elseif ($q->counts_in_impact) {
                $conditionAnswers[$q->id] = 1; // 3 * 1 = 3
            } elseif ($q->is_safety) {
                $conditionAnswers[$q->id] = 'no';
            } else {
                $conditionAnswers[$q->id] = 1;
            }
        }

        $response = $this->actingAs($beneficiary)->post('/assessment', [
            'condition_key' => 'depression',
            'general_answers' => [],
            'condition_answers' => $conditionAnswers,
            'treatment_answers' => [],
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('assessments', [
            'condition_key' => 'depression',
            'symptom_score' => 28,
            'symptom_max_score' => 42,
            'impact_score' => 3,
            'safety_flagged' => false,
            'severity_level' => 'moderate',
        ]);
    }

    public function test_safety_protocol_triggers_immediately_on_urgent_intent(): void
    {
        $this->seed(SakinaSeeder::class);
        $beneficiary = User::where('email', 'user@sakina.com')->first();
        $safetyQ = Question::where('section_key', 'depression')->where('order_index', 24)->first();

        $this->actingAs($beneficiary)->post('/assessment', [
            'condition_key' => 'depression',
            'condition_answers' => [
                $safetyQ->id => 'plan',
            ],
        ])->assertRedirect();

        $this->assertDatabaseHas('assessments', [
            'condition_key' => 'depression',
            'safety_flagged' => true,
            'safety_level' => 'urgent_plan',
            'severity_level' => 'high',
        ]);
    }

    public function test_admin_dashboard_is_protected_by_role_and_super_admin_can_add_admins(): void
    {
        $this->seed(SakinaSeeder::class);

        $beneficiary = User::where('email', 'user@sakina.com')->first();
        $this->actingAs($beneficiary)->get('/Admin')->assertStatus(403);

        // Log out beneficiary before testing guest login redirects
        $this->post('/logout');

        // Super Admin login redirects directly to /Admin
        $this->post('/login', [
            'email' => 'admin@sakina.com',
            'password' => 'password',
        ])->assertRedirect(route('admin.dashboard', absolute: false));

        // Seeded second admin (moderator) login also redirects directly to /Admin
        $this->post('/logout');
        $this->post('/login', [
            'email' => 'moderator@sakina.com',
            'password' => 'password',
        ])->assertRedirect(route('admin.dashboard', absolute: false));

        $superAdmin = User::where('email', 'admin@sakina.com')->first();
        $this->assertEquals('super_admin', $superAdmin->role);
        $this->actingAs($superAdmin)->get('/Admin')->assertStatus(200);

        // Super Admin can create a regular admin
        $this->actingAs($superAdmin)->post('/admin/admins', [
            'name' => 'مشرف جديد',
            'email' => 'mod@sakina.com',
            'phone' => '770123456',
            'password' => 'password123',
        ])->assertRedirect();

        $mod = User::where('email', 'mod@sakina.com')->first();
        $this->assertNotNull($mod);
        $this->assertEquals('admin', $mod->role);
        $this->actingAs($mod)->get('/Admin')->assertStatus(200);

        // Regular admin cannot create another admin
        $this->actingAs($mod)->post('/admin/admins', [
            'name' => 'محاولة',
            'email' => 'mod2@sakina.com',
            'password' => 'password123',
        ])->assertStatus(403);
    }

    public function test_specialist_phone_numbers_are_hidden_until_logged_in_with_assessment(): void
    {
        $this->seed(SakinaSeeder::class);
        $spPhone = SpecialistProfile::where('is_approved', true)->first()->contact_phone;

        // Guest on home page & directory should not receive specialist phone number
        $this->get('/')->assertStatus(200)->assertDontSee($spPhone);
        $this->get('/specialists-directory')->assertStatus(200)->assertDontSee($spPhone);

        // Logged in user without any assessment still cannot see specialist phone
        $newUser = User::factory()->create(['role' => 'beneficiary']);
        $this->actingAs($newUser)->get('/specialists-directory')->assertStatus(200)->assertDontSee($spPhone);

        // Logged in user WITH an assessment can see specialist phone in directory and plan view
        $beneficiary = User::where('email', 'user@sakina.com')->first();
        $this->actingAs($beneficiary)->get('/specialists-directory')->assertStatus(200)->assertSee($spPhone);

        $assessment = $beneficiary->assessments()->first();
        $this->actingAs($beneficiary)->patch("/assessment/{$assessment->id}/treatment-plan", [
            'treatment_answers' => [1 => 'تحسين النوم'],
        ])->assertRedirect();
    }

    public function test_dedicated_login_portals_and_consultation_requests_work(): void
    {
        $this->seed(SakinaSeeder::class);

        $this->get('/admin/login')->assertStatus(200);
        $this->get('/specialist/login')->assertStatus(200);

        $specialist = SpecialistProfile::where('is_approved', true)->first();

        $this->post('/consultations', [
            'specialist_profile_id' => $specialist->id,
            'beneficiary_name' => 'أحمد علي',
            'beneficiary_phone' => '771122334',
            'preferred_time' => 'المساء',
            'notes' => 'استشارة أولية',
        ])->assertRedirect();

        $this->assertDatabaseHas('consultation_requests', [
            'beneficiary_name' => 'أحمد علي',
            'specialist_profile_id' => $specialist->id,
            'status' => 'pending',
        ]);
    }

    public function test_assessment_result_privacy_and_mood_logs_and_admin_export(): void
    {
        $this->seed(SakinaSeeder::class);

        $beneficiary = User::where('email', 'user@sakina.com')->first();
        $assessment = $beneficiary->assessments()->first();

        // Another user cannot view beneficiary's assessment result
        $otherUser = User::factory()->create(['role' => 'beneficiary']);
        $this->actingAs($otherUser)->get("/assessment/result/{$assessment->id}")->assertStatus(403);

        // Owner can view
        $this->actingAs($beneficiary)->get("/assessment/result/{$assessment->id}")->assertStatus(200);

        // Beneficiary can log daily mood
        $this->actingAs($beneficiary)->post('/user/moods', [
            'mood' => 'calm',
            'note' => 'شعور بالهدوء',
        ])->assertRedirect();

        $this->assertDatabaseHas('mood_logs', [
            'user_id' => $beneficiary->id,
            'mood' => 'calm',
        ]);

        // Admin can export anonymized CSV
        $admin = User::where('email', 'admin@sakina.com')->first();
        $this->actingAs($admin)->get('/admin/export/assessments')->assertStatus(200);
    }

    public function test_admin_can_manage_dynamic_sections_questions_with_options_and_unlimited_scoring_rules(): void
    {
        $this->seed(SakinaSeeder::class);
        $admin = User::where('email', 'admin@sakina.com')->first();
        $beneficiary = User::where('email', 'user@sakina.com')->first();

        // 1. Create a new psychological condition section
        $this->actingAs($admin)->post('/admin/sections', [
            'key' => 'social_anxiety',
            'label' => 'الرهاب الاجتماعي',
            'english_label' => 'Social Anxiety',
            'goal' => 'تقييم القلق في المواقف الاجتماعية.',
            'icon' => 'smile',
            'type' => 'condition',
        ])->assertRedirect();

        $this->assertDatabaseHas('assessment_sections', [
            'key' => 'social_anxiety',
            'label' => 'الرهاب الاجتماعي',
            'is_active' => true,
        ]);

        // 2. Create a custom question with 5 custom options
        $this->actingAs($admin)->post('/admin/questions', [
            'category' => 'social_anxiety',
            'sub_section' => 'الأعراض الاجتماعية',
            'question_text' => 'هل تتجنب التجمعات الكبيرة؟',
            'scale_type' => 'choice',
            'counts_in_score' => true,
            'options' => [
                ['value' => 0, 'label' => 'أبداً', 'sub' => '0'],
                ['value' => 1, 'label' => 'نادراً', 'sub' => '1'],
                ['value' => 2, 'label' => 'أحياناً', 'sub' => '2'],
                ['value' => 3, 'label' => 'غالباً', 'sub' => '3'],
                ['value' => 4, 'label' => 'دائماً', 'sub' => '4'],
            ],
        ])->assertRedirect();

        $customQ = Question::where('section_key', 'social_anxiety')->first();
        $this->assertNotNull($customQ);
        $this->assertCount(5, $customQ->options);

        // 3. Create custom raw-score rule (0-2 = مستقر جداً, 3-4 = مرتفع جداً)
        $this->actingAs($admin)->post('/admin/scoring-rules', [
            'label' => 'مرتفع جداً',
            'section_key' => 'social_anxiety',
            'score_mode' => 'raw',
            'min_score' => 3,
            'max_score' => 4,
            'color' => 'orange',
            'severity_group' => 'high',
            'advice_title' => 'توجيه للرهاب الاجتماعي المرتفع',
            'recommendation' => 'يوصى بمتابعة متخصصة.',
            'tips' => ['تدرب تدريجياً على المواقف الآمنة.'],
        ])->assertRedirect();

        // 4. Beneficiary submits assessment -> custom rule applies!
        $this->actingAs($beneficiary)->post('/assessment', [
            'condition_key' => 'social_anxiety',
            'condition_answers' => [
                $customQ->id => 3,
            ],
        ])->assertRedirect();

        $this->assertDatabaseHas('assessments', [
            'condition_key' => 'social_anxiety',
            'symptom_score' => 3,
            'symptom_max_score' => 4,
            'result_label' => 'مرتفع جداً',
            'result_color' => 'orange',
        ]);
    }
}
