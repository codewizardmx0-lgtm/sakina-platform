import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    Activity,
    ArrowDown,
    ArrowLeft,
    ArrowRight,
    ArrowUp,
    Calendar,
    Check,
    ClipboardCheck,
    Globe,
    HeartHandshake,
    Mail,
    Phone,
    Printer,
    RefreshCw,
    Save,
    ShieldAlert,
    Sparkles,
    Stethoscope,
    User,
    Wind,
} from 'lucide-react';
import SakinaLayout from '@/Layouts/SakinaLayout';
import SakinaLogo from '@/Components/SakinaLogo';
import BreathingModal from '@/Components/BreathingModal';
import QuestionInput from '@/Components/QuestionInput';
import { getSpecialistImage } from '@/Utils/media';

const SEVERITY_STYLES = {
    low: {
        bg: 'bg-emerald-50/90 border-emerald-300 text-emerald-950',
        badge: 'bg-emerald-700 text-white',
        label: 'طبيعي',
        subtitle: 'حالة مستقرة ضمن النطاق الطبيعي',
        arrowText: 'مؤشر طبيعي منخفض',
        isUp: false,
        adviceTitle: 'النصيحة العلاجية للحالة الطبيعية',
        adviceMain:
            'حالتك مستقرة وبصحة نفسية مطمئنة. التوجيه العلاجي الوقائي لك هو الحفاظ على روتين النوم المنتظم، ممارسة النشاط البدني الخفيف، وتخصيص 10 دقائق يومياً للتنفس العميق والامتنان للوقاية من تراكم الضغوط.',
        tips: [
            'حافظ على مواعيد نوم واستيقاظ ثابتة قدر الإمكان.',
            'استمر في التواصل الاجتماعي الإيجابي والأنشطة الممتعة.',
            'استفد من المقالات التوعوية ومفكرة المزاج في ملفك لمتابعة استقرارك.',
        ],
    },
    moderate: {
        bg: 'bg-amber-50/90 border-amber-300 text-amber-950',
        badge: 'bg-amber-600 text-white',
        label: 'متوسط',
        subtitle: 'تظهر مؤشرات متوسطة تحتاج إلى عناية ومتابعة',
        arrowText: 'مؤشر متوسط',
        isUp: true,
        adviceTitle: 'النصيحة العلاجية للحالة المتوسطة',
        adviceMain:
            'تشير النتيجة إلى ضغوط أو أعراض متوسطة يمكن السيطرة عليها مبكراً. التوجيه العلاجي الموصى به هو البدء بتقنيات تنظيم التوتر (تمارين التنفس 4-7-8 وتقليل المنبهات)، وتحديد مصدر الضغط الأساسي، والتفكير في جلسة إرشاد نفسي قصيرة قبل تفاقم الأعراض.',
        tips: [
            'طبّق تمرين التنفس العميق لمدة 5 دقائق عند الشعور بالتوتر أو تسارع الأفكار.',
            'قسّم مهامك اليومية وقلل من الأعباء غير الضرورية خلال هذا الأسبوع.',
            'استفد من أرقام المختصين في الواجهة الرابعة لترتيب استشارة أولية.',
        ],
    },
    high: {
        bg: 'bg-rose-50/90 border-rose-300 text-rose-950',
        badge: 'bg-rose-600 text-white',
        label: 'خطير',
        subtitle: 'مؤشر مرتفع يستدعي تدخلاً ومتابعة متخصصة',
        arrowText: 'مؤشر خطير مرتفع',
        isUp: true,
        adviceTitle: 'النصيحة العلاجية العاجلة',
        adviceMain:
            'تشير النتيجة إلى ارتفاع شديد في تكرار الأعراض أو وجود مؤشر سلامة يستوجب التدخل. التوجيه العلاجي الأساسي هنا هو عدم الاعتماد على الحلول الفردية وحدها، والتواصل الفوري مع مختص نفسي أو طبيب لتقييم الحالة سريرياً ووضع خطة علاجية آمنة ومباشرة.',
        tips: [
            'تواصل فوراً مع أحد المختصين المعتمدين في المنصة أو أقرب مركز رعاية نفسية.',
            'لا تبقَ منعزلاً لفترات طويلة وشارك شخصاً مقرباً وموثوقاً بما تمر به.',
            'في حال وجود أي أفكار لإيذاء النفس، اطلب المساعدة البشرية والطبية فوراً.',
        ],
    },
};

const formatAnswerText = (q, ans) => {
    if (ans === undefined || ans === null || ans === '') return 'لم يتم الإدخال';
    if (typeof ans === 'object' && !Array.isArray(ans)) {
        const label = ans.value === 1 ? 'نعم' : ans.value === 0 ? 'لا' : 'غير متأكد';
        return ans.note ? `${label} (${ans.note})` : label;
    }
    if (Array.isArray(ans)) {
        const optsMap = Object.fromEntries((q.options || []).map((o) => [o.value, o.label]));
        return ans.map((v) => optsMap[v] || v).join('، ');
    }
    if (q.scale_type === 'duration_1_5') {
        const dMap = {
            1: 'أقل من أسبوعين',
            2: 'من أسبوعين إلى أقل من شهر',
            3: 'من شهر إلى أقل من 6 أشهر',
            4: '6 أشهر فأكثر',
            5: 'لا أتذكر / غير متأكد',
        };
        return dMap[ans] || ans;
    }
    if (q.scale_type === 'yes_no_unsure') {
        return ans === 1 ? 'نعم' : ans === 0 ? 'لا' : 'غير متأكد / لا أتذكر';
    }
    if (q.options) {
        const found = q.options.find((o) => o.value === ans);
        if (found) return found.label;
    }
    return String(ans);
};

export default function AssessmentResult({
    assessment,
    specialists = [],
    generalQuestions = [],
    treatmentQuestions = [],
    initialView = 'result',
}) {
    const { auth } = usePage().props;
    const examinee = assessment.user || auth?.user;
    const [view, setView] = useState(initialView === 'plan' ? 'plan' : 'result');
    const [breathingOpen, setBreathingOpen] = useState(false);
    const [treatmentAnswers, setTreatmentAnswers] = useState(assessment.treatment_answers || {});
    const [savingPlan, setSavingPlan] = useState(false);

    const style = SEVERITY_STYLES[assessment.severity_level] || SEVERITY_STYLES.moderate;
    const symptomScore = assessment.symptom_score ?? assessment.total_score ?? 0;
    const symptomMax = assessment.symptom_max_score || 42;
    const symptomPct = symptomMax > 0 ? Math.round((symptomScore / symptomMax) * 100) : 0;

    const impactScore = assessment.impact_score ?? 0;
    const impactMax = assessment.impact_max_score || 0;
    const impactPct = impactMax > 0 ? Math.round((impactScore / impactMax) * 100) : 0;

    const generalAnswers = assessment.general_answers || {};

    const switchView = (next) => {
        setView(next);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleBack = () => {
        if (view === 'plan') {
            switchView('result');
            return;
        }
        if (window.history.length > 1) {
            window.history.back();
        } else {
            router.visit(route('assessment.index'));
        }
    };

    const handleSavePlan = (e) => {
        e.preventDefault();
        setSavingPlan(true);
        router.patch(
            route('assessment.treatment-plan', assessment.id),
            { treatment_answers: treatmentAnswers },
            {
                preserveScroll: true,
                onFinish: () => setSavingPlan(false),
            }
        );
    };

    const stepsBar = [
        { id: 1, title: '1. الأسئلة العامة', done: true, active: false },
        { id: 2, title: '2. الأسئلة التشخيصية', done: true, active: false },
        { id: 3, title: '3. النتيجة (التشخيص)', done: view === 'plan', active: view === 'result' },
        { id: 4, title: '4. الخطة والنصائح والمختصون', done: false, active: view === 'plan' },
    ];

    return (
        <SakinaLayout>
            <Head
                title={
                    view === 'result'
                        ? 'النتيجة والتشخيص الأولي - منصة سكينة'
                        : 'الخطة العلاجية والنصائح وأرقام المختصين - منصة سكينة'
                }
            />

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
                {/* Print Header with New Logo */}
                <div className="hidden print:flex items-center justify-between border-b-2 border-sakina-700 pb-4 mb-6">
                    <SakinaLogo variant="full" className="h-20 w-auto" />
                    <div className="text-left text-xs text-gray-600 space-y-1">
                        <div className="font-extrabold text-sakina-900 text-sm">تقرير التقييم النفسي الأولي</div>
                        <div>تاريخ التقرير: {new Date(assessment.created_at).toLocaleDateString('ar-EG')}</div>
                    </div>
                </div>

                {/* 4-Stage Navigation Bar */}
                <div className="bg-white/95 rounded-3xl p-4 sm:p-5 border border-cream-200 shadow-soft space-y-4 print:hidden">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h1 className="text-xl sm:text-2xl font-extrabold text-sakina-900 flex items-center gap-2.5">
                            <Activity className="w-7 h-7 text-sakina-700" />
                            <span>
                                {view === 'result'
                                    ? `النتيجة (التشخيص): ${assessment.condition_label || 'التقييم النفسي'}`
                                    : 'الخطة العلاجية + النصائح + أرقام المختصين'}
                            </span>
                        </h1>
                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={handleBack}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sakina-50 text-sakina-800 border border-sakina-200 text-xs sm:text-sm font-bold hover:bg-sakina-100 transition"
                            >
                                <ArrowRight className="w-4 h-4" />
                                <span>رجوع للواجهة السابقة</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => window.print()}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sakina-700 text-white text-xs sm:text-sm font-bold hover:bg-sakina-600 transition shadow-sm"
                            >
                                <Printer className="w-4 h-4" />
                                <span>طباعة / PDF</span>
                            </button>
                            <Link
                                href={route('assessment.index')}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-cream-200 text-xs sm:text-sm font-bold text-sakina-800 hover:bg-cream-50 transition"
                            >
                                <RefreshCw className="w-4 h-4" />
                                <span>تقييم جديد</span>
                            </Link>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                        {stepsBar.map((s) => (
                            <button
                                key={s.id}
                                type="button"
                                onClick={() => {
                                    if (s.id === 3) switchView('result');
                                    if (s.id === 4) switchView('plan');
                                }}
                                className={`p-3 rounded-2xl border text-right transition text-xs sm:text-sm font-extrabold flex items-center gap-1.5 ${
                                    s.active
                                        ? 'bg-gradient-to-r from-sakina-700 to-sakina-600 text-white border-transparent shadow-sm'
                                        : s.done
                                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100/60'
                                        : 'bg-cream-50 text-gray-600 border-cream-200 hover:bg-sakina-50'
                                }`}
                            >
                                {s.done && <Check className="w-3.5 h-3.5 shrink-0" />}
                                <span>{s.title}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Examinee Info Card */}
                {examinee && (
                    <div className="bg-white/95 rounded-3xl p-5 border border-cream-200 shadow-soft flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-2xl bg-sakina-100 text-sakina-800 flex items-center justify-center">
                                <User className="w-5 h-5" />
                            </div>
                            <div>
                                <div className="text-xs font-bold text-gray-500">بيانات المختبِر في التقرير</div>
                                <div className="text-lg font-extrabold text-sakina-900">{examinee.name}</div>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-4 text-xs sm:text-sm font-semibold text-gray-600">
                            <span className="inline-flex items-center gap-1.5">
                                <Mail className="w-4 h-4 text-sakina-600" /> {examinee.email}
                            </span>
                            {examinee.phone && (
                                <span className="inline-flex items-center gap-1.5">
                                    <Phone className="w-4 h-4 text-sakina-600" /> {examinee.phone}
                                </span>
                            )}
                            <span className="inline-flex items-center gap-1.5">
                                <Calendar className="w-4 h-4 text-sakina-600" />{' '}
                                {new Date(assessment.created_at).toLocaleDateString('ar-EG')}
                            </span>
                        </div>
                    </div>
                )}

                {/* URGENT SAFETY REPORT SECTION */}
                {assessment.safety_flagged && (
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rounded-3xl p-6 bg-rose-50 border-2 border-rose-400 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4"
                    >
                        <div className="space-y-1.5 text-center sm:text-right">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-extrabold">
                                <ShieldAlert className="w-3.5 h-3.5" />
                                <span>تنبيه سلامة عاجل — أولوية قصوى</span>
                            </span>
                            <h3 className="text-lg font-extrabold text-rose-900">
                                لست وحدك — نرجو التواصل مع مختص بشري فوراً
                            </h3>
                            <p className="text-xs sm:text-sm text-rose-800 leading-relaxed">
                                أظهرت إجاباتك في أسئلة السلامة وجود أفكار أو نية حالية لإيذاء النفس. سلامتك أولوية قصوى وتستوجب تواصلاً مباشراً مع مختص الآن.
                            </p>
                        </div>
                        {specialists[0] && (
                            <a
                                href={`tel:${specialists[0].contact_phone}`}
                                className="shrink-0 inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-rose-600 text-white text-sm font-extrabold hover:bg-rose-700 transition shadow-sm"
                            >
                                <Phone className="w-4 h-4" />
                                <span>اتصال عاجل: {specialists[0].contact_phone}</span>
                            </a>
                        )}
                    </motion.div>
                )}

                <AnimatePresence mode="wait">
                    {/* SCREEN 3: النتيجة (التشخيص: طبيعي / متوسط / خطير + التوضيح أولاً ثم المؤشر + النصيحة العلاجية) */}
                    {view === 'result' && (
                        <motion.div
                            key="result-screen"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="space-y-6"
                        >
                            {/* 1. التشخيص والتوضيح أولاً */}
                            <div className={`rounded-3xl p-6 sm:p-8 border-2 shadow-soft space-y-5 ${style.bg}`}>
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black/10 pb-4">
                                    <div className="flex items-center gap-3">
                                        <span className={`px-5 py-2 rounded-full text-sm sm:text-base font-extrabold shadow-xs ${style.badge}`}>
                                            التشخيص: {style.label}
                                        </span>
                                        <span className="text-sm font-bold opacity-85">{style.subtitle}</span>
                                    </div>
                                    <span className="text-xs font-bold opacity-75">
                                        المحور: {assessment.condition_label}
                                    </span>
                                </div>

                                {/* التوضيح قبل المؤشر */}
                                <div className="space-y-2">
                                    <h2 className="text-base sm:text-lg font-extrabold flex items-center gap-2">
                                        <Sparkles className="w-5 h-5" />
                                        <span>توضيح النتيجة التشخيصية الأولية</span>
                                    </h2>
                                    <p className="text-sm sm:text-base leading-relaxed font-semibold">
                                        {assessment.recommendation}
                                    </p>
                                    <p className="text-xs opacity-75">
                                        * تنويه: هذه النتيجة استرشادية أولية لتكرار الأعراض ولا تغني عن التقييم الطبي السريري المباشر عند الحاجة.
                                    </p>
                                </div>

                                {/* 2. المؤشر يظهر بعد التوضيح */}
                                <div className="bg-white/85 rounded-2xl p-5 border border-white space-y-3 text-gray-800">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="text-sm font-extrabold text-sakina-900">
                                            المؤشر الرقمي للأعراض
                                        </span>
                                        <span
                                            className={`inline-flex items-center gap-1 text-sm font-extrabold ${
                                                assessment.severity_level === 'high'
                                                    ? 'text-rose-600'
                                                    : assessment.severity_level === 'moderate'
                                                    ? 'text-amber-600'
                                                    : 'text-emerald-700'
                                            }`}
                                        >
                                            {style.isUp ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                                            <span>
                                                {symptomScore} من {symptomMax} ({style.label} • {symptomPct}%)
                                            </span>
                                        </span>
                                    </div>
                                    <div className="h-3 bg-cream-100 rounded-full overflow-hidden">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${symptomPct}%` }}
                                            transition={{ duration: 0.8, ease: 'easeOut' }}
                                            className={`h-full rounded-full ${
                                                assessment.severity_level === 'high'
                                                    ? 'bg-rose-500'
                                                    : assessment.severity_level === 'moderate'
                                                    ? 'bg-amber-500'
                                                    : 'bg-sakina-600'
                                            }`}
                                        />
                                    </div>
                                    <div className="flex flex-wrap justify-between text-xs text-gray-500 font-semibold pt-1">
                                        <span>مؤشر تكرار الأعراض: {symptomPct}%</span>
                                        {impactMax > 0 && (
                                            <span>
                                                مؤشر التأثير في الحياة اليومية: {impactScore} / {impactMax} ({impactPct}%)
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* 3. النصيحة العلاجية الضرورية بعد نتيجة التشخيص */}
                            <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-sakina-200 shadow-soft space-y-4">
                                <div className="flex items-center justify-between flex-wrap gap-3">
                                    <h2 className="text-lg sm:text-xl font-extrabold text-sakina-900 flex items-center gap-2.5">
                                        <HeartHandshake className="w-6 h-6 text-sakina-700" />
                                        <span>{style.adviceTitle}</span>
                                    </h2>
                                    <button
                                        type="button"
                                        onClick={() => setBreathingOpen(true)}
                                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sakina-50 text-sakina-800 border border-sakina-200 text-xs font-bold hover:bg-sakina-100 transition print:hidden"
                                    >
                                        <Wind className="w-4 h-4" />
                                        <span>تطبيق تمرين التنفس الآن</span>
                                    </button>
                                </div>

                                <p className="text-sm sm:text-base text-gray-700 leading-relaxed font-medium bg-sakina-50/70 p-4 rounded-2xl border border-sakina-100">
                                    {style.adviceMain}
                                </p>

                                <ul className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                                    {style.tips.map((tip, i) => (
                                        <li
                                            key={i}
                                            className="p-4 rounded-2xl bg-cream-50 border border-cream-200 text-xs sm:text-sm font-semibold text-sakina-900 flex items-start gap-2.5"
                                        >
                                            <span className="w-6 h-6 rounded-full bg-sakina-700 text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                                                {i + 1}
                                            </span>
                                            <span className="leading-relaxed">{tip}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Next Button to Screen 4 */}
                            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 print:hidden">
                                <button
                                    type="button"
                                    onClick={handleBack}
                                    className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full bg-white border border-cream-300 text-gray-700 font-bold text-sm hover:bg-cream-50"
                                >
                                    <ArrowRight className="w-4 h-4" />
                                    <span>رجوع للواجهة السابقة</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => switchView('plan')}
                                    className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-sakina-700 to-sakina-600 text-white font-extrabold text-sm sm:text-base hover:opacity-95 shadow-lg transition active:scale-[0.98]"
                                >
                                    <span>التالي: الخطة العلاجية + النصائح + أرقام المختصين</span>
                                    <ArrowLeft className="w-4 h-4" />
                                </button>
                            </div>
                        </motion.div>
                    )}

                    {/* SCREEN 4: الخطة العلاجية + النصائح + أرقام المختصين (كلها في واجهة واحدة) */}
                    {view === 'plan' && (
                        <motion.div
                            key="plan-screen"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="space-y-8"
                        >
                            {/* 4A: الخطة العلاجية التفاعلية */}
                            <form
                                onSubmit={handleSavePlan}
                                className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-200 shadow-soft space-y-6"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cream-100 pb-4">
                                    <div>
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sakina-50 text-sakina-800 border border-sakina-200 text-xs font-bold mb-2">
                                            <ClipboardCheck className="w-3.5 h-3.5" />
                                            <span>الخطة العلاجية التفاعلية</span>
                                        </span>
                                        <h2 className="text-xl font-extrabold text-sakina-900">
                                            تحديد أهدافك وتفضيلاتك العلاجية ({treatmentQuestions.length} سؤالاً)
                                        </h2>
                                        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                                            هذه الإجابات لا تغيّر درجة التشخيص، بل تُستخدم لبناء خطتك العلاجية ومشاركتها مع المختص عند التواصل.
                                        </p>
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={savingPlan}
                                        className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-sakina-700 text-white text-xs sm:text-sm font-extrabold hover:bg-sakina-600 transition shadow-sm disabled:opacity-50 print:hidden"
                                    >
                                        <Save className="w-4 h-4" />
                                        <span>{savingPlan ? 'جاري الحفظ...' : 'حفظ الخطة العلاجية'}</span>
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {treatmentQuestions.map((q, idx) => (
                                        <div
                                            key={q.id}
                                            className="bg-cream-50/60 rounded-2xl p-4 border border-cream-200 flex flex-col justify-between gap-3"
                                        >
                                            <div>
                                                <div className="flex justify-between items-center text-[11px] mb-1.5">
                                                    <span className="px-2.5 py-0.5 rounded-full bg-sakina-100 text-sakina-800 font-bold">
                                                        {q.sub_section}
                                                    </span>
                                                    <span className="text-gray-400 font-bold">
                                                        {idx + 1} من {treatmentQuestions.length}
                                                    </span>
                                                </div>
                                                <p className="font-bold text-sakina-900 text-sm leading-relaxed">
                                                    {idx + 1}. {q.question_text}
                                                </p>
                                            </div>

                                            <QuestionInput
                                                question={q}
                                                value={treatmentAnswers[q.id]}
                                                onChange={(val) =>
                                                    setTreatmentAnswers((prev) => ({ ...prev, [q.id]: val }))
                                                }
                                            />
                                        </div>
                                    ))}
                                </div>
                            </form>

                            {/* 4B: النصائح العلاجية والإرشادات العملية */}
                            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-sakina-200 shadow-soft space-y-5">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <h2 className="text-xl font-extrabold text-sakina-900 flex items-center gap-2">
                                        <HeartHandshake className="w-6 h-6 text-sakina-700" />
                                        <span>النصائح العلاجية والتوصيات لحالتك ({style.label})</span>
                                    </h2>
                                    <button
                                        type="button"
                                        onClick={() => setBreathingOpen(true)}
                                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sakina-50 text-sakina-800 border border-sakina-200 text-xs font-bold hover:bg-sakina-100 transition print:hidden"
                                    >
                                        <Wind className="w-4 h-4" />
                                        <span>بدء تمرين التنفس (4-7-8)</span>
                                    </button>
                                </div>

                                <div className={`p-4 rounded-2xl border ${style.bg} text-sm font-semibold leading-relaxed`}>
                                    {style.adviceMain}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {style.tips.map((tip, i) => (
                                        <div
                                            key={i}
                                            className="p-4 rounded-2xl bg-sakina-50/70 border border-sakina-200 text-xs sm:text-sm font-semibold text-sakina-900 flex items-start gap-2.5"
                                        >
                                            <span className="w-6 h-6 rounded-full bg-sakina-700 text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                                                {i + 1}
                                            </span>
                                            <span className="leading-relaxed">{tip}</span>
                                        </div>
                                    ))}
                                </div>

                                {/* ملخص سريع للبيانات الأولية */}
                                {Object.keys(generalAnswers).length > 0 && (
                                    <details className="bg-cream-50 rounded-2xl p-4 border border-cream-200">
                                        <summary className="cursor-pointer text-xs sm:text-sm font-extrabold text-sakina-900">
                                            عرض ملخص البيانات الأولية المسجّلة ({Object.keys(generalAnswers).length} بنداً)
                                        </summary>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs mt-3 pt-3 border-t border-cream-200">
                                            {generalQuestions.slice(0, 10).map((q) => {
                                                const ans = generalAnswers[q.id];
                                                if (ans === undefined || ans === '') return null;
                                                return (
                                                    <div key={q.id} className="flex justify-between gap-2 py-1">
                                                        <span className="text-gray-600">{q.question_text}</span>
                                                        <strong className="text-sakina-900 shrink-0">
                                                            {formatAnswerText(q, ans)}
                                                        </strong>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </details>
                                )}
                            </div>

                            {/* 4C: أرقام المختصين المعتمدين للتواصل الهاتفي */}
                            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-200 shadow-soft space-y-5">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <h2 className="text-xl font-extrabold text-sakina-900 flex items-center gap-2">
                                            <Stethoscope className="w-6 h-6 text-sakina-700" />
                                            <span>أرقام المختصين المعتمدين للتواصل المباشر</span>
                                        </h2>
                                        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                                            تظهر لك أرقام المختصين الآن بعد إتمام التقييم وظهور تشخيص حالتك
                                        </p>
                                    </div>
                                    <Link
                                        href={route('specialists.directory')}
                                        className="text-sm font-bold text-sakina-700 hover:underline print:hidden"
                                    >
                                        عرض الدليل الكامل ←
                                    </Link>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                    {specialists.map((sp, idx) => (
                                        <div
                                            key={sp.id}
                                            className="bg-cream-50/60 rounded-3xl p-5 border border-cream-200 text-center flex flex-col justify-between"
                                        >
                                            <div>
                                                <img
                                                    src={getSpecialistImage(sp.user?.name, idx)}
                                                    alt={sp.user?.name}
                                                    className="w-20 h-20 rounded-full object-cover mx-auto mb-3 border-2 border-sakina-200"
                                                />
                                                <h3 className="font-bold text-sakina-900 text-base">
                                                    {sp.user?.name}
                                                </h3>
                                                <p className="text-xs font-semibold text-sakina-700 mt-0.5">
                                                    {sp.specialty}
                                                </p>
                                            </div>
                                            <div className="mt-4">
                                                <a
                                                    href={`tel:${sp.contact_phone}`}
                                                    className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-full bg-sakina-700 text-white text-xs font-bold hover:bg-sakina-600 transition shadow-xs"
                                                >
                                                    <Phone className="w-3.5 h-3.5" />
                                                    <span>{sp.contact_phone}</span>
                                                </a>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="flex flex-wrap justify-between gap-3 pt-2 print:hidden">
                                <button
                                    type="button"
                                    onClick={() => switchView('result')}
                                    className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full bg-white border border-cream-300 text-gray-700 font-bold text-sm hover:bg-cream-50"
                                >
                                    <ArrowRight className="w-4 h-4" />
                                    <span>رجوع إلى النتيجة (التشخيص)</span>
                                </button>
                                <Link
                                    href={route('user.profile')}
                                    className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-sakina-700 text-white font-bold text-sm hover:bg-sakina-600 transition shadow-sm"
                                >
                                    <span>الانتقال إلى ملفي الشخصي</span>
                                    <ArrowLeft className="w-4 h-4" />
                                </Link>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <BreathingModal isOpen={breathingOpen} onClose={() => setBreathingOpen(false)} />
        </SakinaLayout>
    );
}
