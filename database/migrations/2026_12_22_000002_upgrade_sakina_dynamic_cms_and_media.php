<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Dynamic assessment sections & psychological conditions
        if (! Schema::hasTable('assessment_sections')) {
            Schema::create('assessment_sections', function (Blueprint $table) {
                $table->id();
                $table->string('key')->unique();
                $table->string('label');
                $table->string('english_label')->nullable();
                $table->text('goal')->nullable();
                $table->string('icon')->default('sparkles');
                $table->string('type')->default('condition'); // general, condition, treatment_plan
                $table->integer('order_index')->default(0);
                $table->boolean('is_active')->default(true);
                $table->timestamps();
            });
        }

        // Seed default 8 sections if not already present
        $defaults = [
            ['key' => 'general', 'label' => 'الأسئلة العامة', 'english_label' => 'General Profile', 'goal' => 'البيانات الأولية والتاريخ الصحي والعام للمستفيد.', 'icon' => 'clipboard', 'type' => 'general', 'order_index' => 0],
            ['key' => 'depression', 'label' => 'الاكتئاب', 'english_label' => 'Depression', 'goal' => 'التعرف على أعراض الاكتئاب، ومدتها، وشدتها، وتأثيرها في حياة الشخص.', 'icon' => 'cloud-rain', 'type' => 'condition', 'order_index' => 1],
            ['key' => 'anxiety', 'label' => 'اضطرابات القلق', 'english_label' => 'Anxiety Disorders', 'goal' => 'تحديد طبيعة القلق، ومدى استمراره، والمواقف التي تثيره، والأعراض المصاحبة له.', 'icon' => 'zap', 'type' => 'condition', 'order_index' => 2],
            ['key' => 'burnout', 'label' => 'الضغوط النفسية والاحتراق النفسي', 'english_label' => 'Stress & Burnout', 'goal' => 'التعرف على مصادر الضغط النفسي، والإرهاق الناتج عنه، ومدى تأثيره في العمل والدراسة والحياة الشخصية.', 'icon' => 'flame', 'type' => 'condition', 'order_index' => 3],
            ['key' => 'ocd', 'label' => 'اضطرابات الوسواس القهري', 'english_label' => 'OCD', 'goal' => 'التعرف على الأفكار المتكررة غير المرغوبة والسلوكيات القهرية التي يشعر الشخص بأنه مضطر إلى تكرارها.', 'icon' => 'refresh-cw', 'type' => 'condition', 'order_index' => 4],
            ['key' => 'ptsd', 'label' => 'اضطرابات ما بعد الصدمة', 'english_label' => 'PTSD', 'goal' => 'تقييم الأعراض التي قد تظهر بعد التعرض لحدث صادم أو مشاهدته.', 'icon' => 'shield-alert', 'type' => 'condition', 'order_index' => 5],
            ['key' => 'sleep', 'label' => 'اضطرابات النوم المرتبطة بالحالة النفسية', 'english_label' => 'Sleep Disorders', 'goal' => 'تحديد طبيعة مشكلات النوم وتأثيرها في الصحة النفسية والوظائف اليومية.', 'icon' => 'moon', 'type' => 'condition', 'order_index' => 6],
            ['key' => 'treatment_plan', 'label' => 'الخطة العلاجية', 'english_label' => 'Treatment Plan', 'goal' => 'تحديد أهدافك وتفضيلاتك العلاجية للمتابعة مع المختص.', 'icon' => 'heart-handshake', 'type' => 'treatment_plan', 'order_index' => 99],
        ];

        $now = now();
        foreach ($defaults as $sec) {
            DB::table('assessment_sections')->updateOrInsert(
                ['key' => $sec['key']],
                [
                    'label' => $sec['label'],
                    'english_label' => $sec['english_label'],
                    'goal' => $sec['goal'],
                    'icon' => $sec['icon'],
                    'type' => $sec['type'],
                    'order_index' => $sec['order_index'],
                    'is_active' => true,
                    'updated_at' => $now,
                    'created_at' => $now,
                ]
            );
        }

        // 2. Make scoring_rules unlimited & dynamic (percent or raw, global or per-condition)
        Schema::table('scoring_rules', function (Blueprint $table) {
            $table->dropUnique(['level']);
            $table->string('section_key')->nullable()->after('level');
            $table->string('score_mode')->default('percent')->after('section_key'); // percent, raw
            $table->string('color')->default('emerald')->after('max_score');
            $table->string('severity_group')->default('moderate')->after('color'); // low, moderate, high
            $table->string('advice_title')->nullable()->after('recommendation');
            $table->json('tips')->nullable()->after('advice_title');
            $table->integer('order_index')->default(0)->after('tips');
        });

        // Upgrade existing 3 rules to percent mode with rich colors/tips
        DB::table('scoring_rules')->where('level', 'low')->update([
            'score_mode' => 'percent',
            'min_score' => 0,
            'max_score' => 33,
            'color' => 'emerald',
            'severity_group' => 'low',
            'label' => 'طبيعي',
            'advice_title' => 'النصيحة العلاجية للحالة الطبيعية',
            'tips' => json_encode([
                'حافظ على مواعيد نوم واستيقاظ ثابتة قدر الإمكان.',
                'استمر في التواصل الاجتماعي الإيجابي والأنشطة الممتعة.',
                'استفد من المقالات التوعوية ومفكرة المزاج في ملفك لمتابعة استقرارك.',
            ], JSON_UNESCAPED_UNICODE),
            'order_index' => 1,
        ]);
        DB::table('scoring_rules')->where('level', 'moderate')->update([
            'score_mode' => 'percent',
            'min_score' => 34,
            'max_score' => 67,
            'color' => 'amber',
            'severity_group' => 'moderate',
            'label' => 'متوسط',
            'advice_title' => 'النصيحة العلاجية للحالة المتوسطة',
            'tips' => json_encode([
                'طبّق تمرين التنفس العميق لمدة 5 دقائق عند الشعور بالتوتر أو تسارع الأفكار.',
                'قسّم مهامك اليومية وقلل من الأعباء غير الضرورية خلال هذا الأسبوع.',
                'استفد من أرقام المختصين في الواجهة الرابعة لترتيب استشارة أولية.',
            ], JSON_UNESCAPED_UNICODE),
            'order_index' => 2,
        ]);
        DB::table('scoring_rules')->where('level', 'high')->update([
            'score_mode' => 'percent',
            'min_score' => 68,
            'max_score' => 100,
            'color' => 'rose',
            'severity_group' => 'high',
            'label' => 'خطير',
            'advice_title' => 'النصيحة العلاجية العاجلة',
            'tips' => json_encode([
                'تواصل فوراً مع أحد المختصين المعتمدين في المنصة أو أقرب مركز رعاية نفسية.',
                'لا تبقَ منعزلاً لفترات طويلة وشارك شخصاً مقرباً وموثوقاً بما تمر به.',
                'في حال وجود أي أفكار لإيذاء النفس، اطلب المساعدة البشرية والطبية فوراً.',
            ], JSON_UNESCAPED_UNICODE),
            'order_index' => 3,
        ]);

        // 3. Snapshot dynamic result metadata onto assessments
        Schema::table('assessments', function (Blueprint $table) {
            $table->string('result_label')->nullable()->after('severity_level');
            $table->string('result_color')->nullable()->after('result_label');
            $table->string('result_advice_title')->nullable()->after('recommendation');
            $table->json('result_tips')->nullable()->after('result_advice_title');
        });

        // 4. Add avatar/cover_image/rejection_reason columns (stored safely in DB for ephemeral hosts like Render)
        Schema::table('users', function (Blueprint $table) {
            $table->longText('avatar')->nullable()->after('birth_date');
        });

        Schema::table('specialist_profiles', function (Blueprint $table) {
            $table->longText('avatar')->nullable()->after('contact_phone');
            $table->text('rejection_reason')->nullable()->after('is_approved');
        });

        Schema::table('articles', function (Blueprint $table) {
            $table->longText('cover_image')->nullable()->after('content');
            $table->text('rejection_reason')->nullable()->after('status');
        });
    }

    public function down(): void
    {
        Schema::table('articles', function (Blueprint $table) {
            $table->dropColumn(['cover_image', 'rejection_reason']);
        });

        Schema::table('specialist_profiles', function (Blueprint $table) {
            $table->dropColumn(['avatar', 'rejection_reason']);
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['avatar']);
        });

        Schema::table('assessments', function (Blueprint $table) {
            $table->dropColumn(['result_label', 'result_color', 'result_advice_title', 'result_tips']);
        });

        Schema::table('scoring_rules', function (Blueprint $table) {
            $table->dropColumn(['section_key', 'score_mode', 'color', 'severity_group', 'advice_title', 'tips', 'order_index']);
        });

        Schema::dropIfExists('assessment_sections');
    }
};
