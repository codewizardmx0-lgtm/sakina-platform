<?php

namespace Database\Seeders;

use App\Models\Article;
use App\Models\Assessment;
use App\Models\ConsultationRequest;
use App\Models\MoodLog;
use App\Models\Question;
use App\Models\ScoringRule;
use App\Models\SpecialistProfile;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SakinaSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Super Admin Account
        $admin = User::updateOrCreate(
            ['email' => 'admin@sakina.com'],
            [
                'name' => 'Super Admin',
                'password' => Hash::make('password'),
                'role' => 'super_admin',
                'phone' => '770000000',
                'is_active' => true,
            ]
        );

        // 1b. Regular Moderator Admin Account
        User::updateOrCreate(
            ['email' => 'moderator@sakina.com'],
            [
                'name' => 'مشرف النظام',
                'password' => Hash::make('password'),
                'role' => 'admin',
                'phone' => '770000099',
                'is_active' => true,
            ]
        );

        // 2. Sample Beneficiary Account
        $beneficiary = User::updateOrCreate(
            ['email' => 'user@sakina.com'],
            [
                'name' => 'محمد علي',
                'password' => Hash::make('password'),
                'role' => 'beneficiary',
                'phone' => '771234567',
                'birth_date' => '1999-05-15',
                'is_active' => true,
            ]
        );

        // 3. Specialists (3 approved + 1 pending)
        $specialistsData = [
            [
                'name' => 'د. أحمد المنصور',
                'email' => 'ahmad@sakina.com',
                'title' => 'دكتور واستشاري نفسي',
                'specialty' => 'استشاري القلق والاكتئاب',
                'experience_years' => 12,
                'bio' => 'دكتوراه في علم النفس الإكلينيكي، خبرة 12 عاماً في العلاج المعرفي السلوكي وإدارة القلق واضطرابات المزاج.',
                'certificates' => 'دكتوراه علم النفس الإكلينيكي، البورد العربي للعلاج المعرفي السلوكي',
                'contact_phone' => '770000001',
                'is_approved' => true,
            ],
            [
                'name' => 'أ. سارة العبدلي',
                'email' => 'sara@sakina.com',
                'title' => 'أخصائية نفسية أولى',
                'specialty' => 'أخصائية الضغوط والاحتراق النفسي',
                'experience_years' => 8,
                'bio' => 'ماجستير في الإرشاد النفسي، متخصصة في التعامل مع ضغوط العمل والدراسة واستعادة التوازن النفسي.',
                'certificates' => 'ماجستير الإرشاد النفسي، دبلوم اليقظة الذهنية',
                'contact_phone' => '770000002',
                'is_approved' => true,
            ],
            [
                'name' => 'د. خالد السقاف',
                'email' => 'khalid@sakina.com',
                'title' => 'معالج ومستشار أسري',
                'specialty' => 'معالج واستشارات أسرية ونوم',
                'experience_years' => 10,
                'bio' => 'خبرة واسعة في حل المشكلات الأسرية واضطرابات النوم والتفكير الزائد بطرق علمية هادئة.',
                'certificates' => 'دكتوراه الإرشاد الأسري، شهادة العلاج السلوكي للأرق',
                'contact_phone' => '770000003',
                'is_approved' => true,
            ],
            [
                'name' => 'أ. ريم الحداد',
                'email' => 'reem@sakina.com',
                'title' => 'أخصائية دعم نفسي',
                'specialty' => 'الدعم النفسي للشباب',
                'experience_years' => 4,
                'bio' => 'أخصائية نفسية مهتمة بدعم طلاب الجامعات وتجاوز القلق الدراسي وبناء المرونة النفسية.',
                'certificates' => 'بكالوريوس علم النفس، دورات الإسعاف النفسي الأولي',
                'contact_phone' => '770000004',
                'is_approved' => false,
            ],
        ];

        $specialistUsers = [];
        foreach ($specialistsData as $data) {
            $user = User::updateOrCreate(
                ['email' => $data['email']],
                [
                    'name' => $data['name'],
                    'password' => Hash::make('password'),
                    'role' => 'specialist',
                    'phone' => $data['contact_phone'],
                    'is_active' => true,
                ]
            );

            SpecialistProfile::updateOrCreate(
                ['user_id' => $user->id],
                [
                    'title' => $data['title'],
                    'specialty' => $data['specialty'],
                    'experience_years' => $data['experience_years'],
                    'bio' => $data['bio'],
                    'certificates' => $data['certificates'],
                    'contact_phone' => $data['contact_phone'],
                    'is_approved' => $data['is_approved'],
                ]
            );

            $specialistUsers[] = $user;
        }

        // 4. All 174 Clinical Questions (6 Conditions + General + Treatment Plan)
        // Remove legacy generic questions if present so only structured clinical questions remain
        Question::whereNotIn('section_key', [
            'general', 'depression', 'anxiety', 'burnout', 'ocd', 'ptsd', 'sleep', 'treatment_plan',
        ])->delete();

        $questions = ClinicalQuestionsData::all();
        foreach ($questions as $q) {
            Question::updateOrCreate(
                [
                    'section_key' => $q['section_key'],
                    'order_index' => $q['order_index'],
                ],
                $q
            );
        }

        // 5. Educational Articles
        $articles = [
            [
                'author_id' => $specialistUsers[0]->id,
                'title' => 'تهدئة القلق اليومي بتقنية التنفس العميق',
                'category' => 'القلق والتوتر',
                'summary' => 'تقنية التنفس العميق (4-7-8) لتهدئة نبضات القلب واستعادة الصفاء الذهني خلال دقائق.',
                'content' => "يُعد القلق اليومي استجابة طبيعية من الجسم للضغوط، لكنه قد يتحول إلى عبء عندما يستمر لفترات طويلة.\n\nتُعتبر تقنية التنفس (4-7-8) من أبسط وأسرع الطرق العلمية لتفعيل الجهاز العصبي السمبتاوي المسؤول عن الاسترخاء:\n1. اجلس في وضع مريح وأغمض عينيك.\n2. استنشق الهواء ببطء عبر أنفك لمدة 4 ثوانٍ.\n3. احبس أنفاسك برفق لمدة 7 ثوانٍ.\n4. أخرج الهواء ببطء عبر فمك لمدة 8 ثوانٍ.\n\nكرر هذه الدورة 4 مرات صباحاً ومساءً، وستلاحظ انخفاضاً ملموساً في التوتر الجسدي وتسارع الأفكار.",
                'reading_time' => 3,
                'status' => 'approved',
                'published_at' => now()->subDays(5),
            ],
            [
                'author_id' => $specialistUsers[1]->id,
                'title' => 'التعافي من الاحتراق النفسي واستعادة الشغف',
                'category' => 'الضغوط والاحتراق',
                'summary' => 'خطوات دافئة وعملية لاستعادة طاقتك النفسية وتنظيم حدودك بين العمل والحياة الشخصية.',
                'content' => "الاحتراق النفسي ليس مجرد تعب عابر، بل هو استنزاف عاطفي وجسدي ناتج عن الضغوط المستمرة دون فترات تعافٍ كافية.\n\nللبدء برحلة التعافي:\n• اعترف بحدود طاقتك وتعلم قول (لا) للمهام الإضافية غير الضرورية.\n• خصص 30 دقيقة يومياً لنشاط لا علاقة له بالإنجاز أو العمل.\n• افصل بين وقت الراحة ورسائل العمل والالتزامات.\n\nتذكر دائماً أن طلب المساعدة من مختص نفسي هو خطوة شجاعة وواعية نحو استعادة توازنك.",
                'reading_time' => 4,
                'status' => 'approved',
                'published_at' => now()->subDays(3),
            ],
            [
                'author_id' => $specialistUsers[2]->id,
                'title' => 'عادات مسائية مريحة لإيقاف التفكير الزائد',
                'category' => 'النوم والهدوء',
                'summary' => 'روتين مسائي بسيط يمنح عقلك الراحة قبل النوم ويقلل من دوامة التفكير المفرط.',
                'content' => "كثيراً ما تزداد حدة الأفكار المقلقة في الساعات المتأخرة من الليل حين يهدأ المحيط وتخف المشتتات.\n\nجرب هذا الروتين قبل النوم بساعة:\n• تفريغ الأفكار: اكتب 3 أمور تشغل بالك على ورقة وأغلقها لتخبر عقلك أنك ستعالجها غداً.\n• إبعاد الشاشات: الإضاءة الزرقاء تبقي الدماغ في حالة تأهب.\n• إضاءة دافئة ومشروب دافئ خالٍ من الكافيين.\n\nالنوم العميق هو حجر الأساس للاستقرار النفسي والمزاج المتوازن.",
                'reading_time' => 3,
                'status' => 'approved',
                'published_at' => now()->subDay(),
            ],
            [
                'author_id' => $specialistUsers[0]->id,
                'title' => 'متى يكون التحدث مع مختص نفسي خطوة ضرورية؟',
                'category' => 'الصحة النفسية',
                'summary' => 'كيف نميز بين تقلبات المزاج العابرة والحاجة إلى دعم واستشارة نفسية متخصصة.',
                'content' => "يمر كل إنسان بأيام صعبة ومشاعر حزن أو قلق مؤقتة، لكن استمرار هذه المشاعر لأكثر من أسبوعين وتأثيرها على النوم أو العمل أو العلاقات هو إشارة واضحة لأهمية استشارة مختص.\n\nفي منصة سكينة، يوفر لك التقييم الأولي مؤشراً توعوياً يساعدك على فهم حالتك، ويسهل عليك الوصول الآمن والسري إلى المستشارين المعتمدين.",
                'reading_time' => 4,
                'status' => 'approved',
                'published_at' => now(),
            ],
            [
                'author_id' => $specialistUsers[1]->id,
                'title' => 'كيف تدعم صديقاً يمر بأزمة نفسية؟',
                'category' => 'الدعم المجتمعي',
                'summary' => 'مهارات الاستماع الفعال دون إصدار أحكام وكيف تكون مساحة آمنة لمن تحب.',
                'content' => "أهم ما يحتاجه الشخص المتعب نفسياً هو وجود من يستمع إليه بإنصات وتعاطف دون محاولة تقديم حلول سريعة أو التقليل من مشاعره.",
                'reading_time' => 3,
                'status' => 'pending',
                'published_at' => null,
            ],
        ];

        foreach ($articles as $art) {
            Article::updateOrCreate(
                ['title' => $art['title']],
                $art
            );
        }

        // 6. Sample Past Assessments for Beneficiary User (multiple dates for progress chart)
        if ($beneficiary->assessments()->count() === 0) {
            Assessment::create([
                'user_id' => $beneficiary->id,
                'condition_key' => 'depression',
                'condition_label' => 'الاكتئاب',
                'symptom_score' => 30,
                'symptom_max_score' => 42,
                'impact_score' => 6,
                'impact_max_score' => 15,
                'total_score' => 30,
                'mood_score' => 11,
                'anxiety_score' => 11,
                'burnout_score' => 8,
                'severity_level' => 'high',
                'safety_flagged' => false,
                'safety_level' => 'safe',
                'recommendation' => 'مؤشر وصفي يشير إلى ارتفاع ملحوظ في تكرار أعراض الاكتئاب، ولا يُعد تشخيصاً طبياً. نوصيك بالتواصل مع أحد المختصين.',
                'answers' => array_fill(1, 14, 2),
                'created_at' => now()->subDays(21),
            ]);

            $latestAssessment = Assessment::create([
                'user_id' => $beneficiary->id,
                'condition_key' => 'anxiety',
                'condition_label' => 'اضطرابات القلق',
                'symptom_score' => 36,
                'symptom_max_score' => 75,
                'impact_score' => 4,
                'impact_max_score' => 12,
                'total_score' => 21,
                'mood_score' => 6,
                'anxiety_score' => 9,
                'burnout_score' => 6,
                'severity_level' => 'moderate',
                'safety_flagged' => false,
                'safety_level' => 'safe',
                'recommendation' => 'مؤشر وصفي يشير إلى مؤشرات متوسطة في أعراض القلق، ولا يُعد تشخيصاً طبياً. ننصحك بممارسة تمارين الاسترخاء والتنفس العميق.',
                'answers' => array_fill(1, 14, 1),
                'created_at' => now()->subDays(7),
            ]);

            Assessment::create([
                'user_id' => $beneficiary->id,
                'condition_key' => 'sleep',
                'condition_label' => 'اضطرابات النوم المرتبطة بالحالة النفسية',
                'symptom_score' => 7,
                'symptom_max_score' => 24,
                'impact_score' => 2,
                'impact_max_score' => 9,
                'total_score' => 13,
                'mood_score' => 4,
                'anxiety_score' => 5,
                'burnout_score' => 4,
                'severity_level' => 'low',
                'safety_flagged' => false,
                'safety_level' => 'safe',
                'recommendation' => 'مؤشر وصفي يشير إلى انخفاض تكرار أعراض اضطرابات النوم واستقرار عام، ولا يُعد تشخيصاً طبياً.',
                'answers' => array_fill(1, 14, 1),
                'created_at' => now()->subDays(1),
            ]);

            $firstSpecialist = SpecialistProfile::first();
            if ($firstSpecialist) {
                ConsultationRequest::create([
                    'user_id' => $beneficiary->id,
                    'specialist_profile_id' => $firstSpecialist->id,
                    'assessment_id' => $latestAssessment->id,
                    'share_assessment' => true,
                    'beneficiary_name' => $beneficiary->name,
                    'beneficiary_phone' => $beneficiary->phone ?? '771234567',
                    'preferred_time' => 'المساء (5:00 - 8:00)',
                    'notes' => 'أرغب في استشارة أولية بخصوص التوتر والقلق اليومي.',
                    'status' => 'pending',
                ]);
            }
        }

        // 7. Dynamic Scoring Rules (unlimited ranges, percent or raw, global or per-condition)
        $rules = [
            [
                'level' => 'low',
                'section_key' => null,
                'score_mode' => 'percent',
                'label' => 'طبيعي',
                'min_score' => 0,
                'max_score' => 33,
                'color' => 'emerald',
                'severity_group' => 'low',
                'recommendation' => 'نتيجتك تقع ضمن النطاق الطبيعي والمستقر. استمر في العادات الصحية اليومية، النوم المنتظم، وممارسة الاسترخاء للحفاظ على توازنك النفسي.',
                'advice_title' => 'النصيحة العلاجية للحالة الطبيعية',
                'tips' => [
                    'حافظ على مواعيد نوم واستيقاظ ثابتة قدر الإمكان.',
                    'استمر في التواصل الاجتماعي الإيجابي والأنشطة الممتعة.',
                    'استفد من المقالات التوعوية ومفكرة المزاج في ملفك لمتابعة استقرارك.',
                ],
                'order_index' => 1,
            ],
            [
                'level' => 'moderate',
                'section_key' => null,
                'score_mode' => 'percent',
                'label' => 'متوسط',
                'min_score' => 34,
                'max_score' => 67,
                'color' => 'amber',
                'severity_group' => 'moderate',
                'recommendation' => 'تشير النتيجة إلى وجود مؤشرات متوسطة تستدعي الانتباه والعناية المبكرة. ننصحك باتباع الإرشادات العلاجية وتمارين التنفس وتنظيم الضغوط، ويمكنك التواصل مع مختص للمتابعة.',
                'advice_title' => 'النصيحة العلاجية للحالة المتوسطة',
                'tips' => [
                    'طبّق تمرين التنفس العميق لمدة 5 دقائق عند الشعور بالتوتر أو تسارع الأفكار.',
                    'قسّم مهامك اليومية وقلل من الأعباء غير الضرورية خلال هذا الأسبوع.',
                    'استفد من أرقام المختصين في الواجهة الرابعة لترتيب استشارة أولية.',
                ],
                'order_index' => 2,
            ],
            [
                'level' => 'high',
                'section_key' => null,
                'score_mode' => 'percent',
                'label' => 'خطير',
                'min_score' => 68,
                'max_score' => 100,
                'color' => 'rose',
                'severity_group' => 'high',
                'recommendation' => 'تشير النتيجة إلى مستوى مرتفع يستدعي تدخلاً ومتابعة متخصصة عاجلة. نوصيك بشدة بالتواصل الفوري مع أحد المختصين المعتمدين لبدء خطة دعم ورعاية مناسبة.',
                'advice_title' => 'النصيحة العلاجية العاجلة',
                'tips' => [
                    'تواصل فوراً مع أحد المختصين المعتمدين في المنصة أو أقرب مركز رعاية نفسية.',
                    'لا تبقَ منعزلاً لفترات طويلة وشارك شخصاً مقرباً وموثوقاً بما تمر به.',
                    'في حال وجود أي أفكار لإيذاء النفس، اطلب المساعدة البشرية والطبية فوراً.',
                ],
                'order_index' => 3,
            ],
        ];

        foreach ($rules as $rule) {
            ScoringRule::updateOrCreate(['level' => $rule['level'], 'section_key' => null], $rule);
        }

        // 8. Sample Mood Logs
        if ($beneficiary->moodLogs()->count() === 0) {
            MoodLog::create([
                'user_id' => $beneficiary->id,
                'mood' => 'calm',
                'note' => 'شعرت بهدوء أفضل بعد ممارسة تمرين التنفس العميق.',
                'created_at' => now()->subDays(2),
            ]);
            MoodLog::create([
                'user_id' => $beneficiary->id,
                'mood' => 'happy',
                'note' => 'يوم مريح ونوم جيد.',
                'created_at' => now()->subDay(),
            ]);
        }
    }
}
