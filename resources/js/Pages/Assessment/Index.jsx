import { Head, Link, router } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { toast } from 'sonner';
import {
    AlertTriangle,
    ArrowLeft,
    ArrowRight,
    Check,
    ClipboardList,
    CloudRain,
    Flame,
    Home,
    Moon,
    Phone,
    RefreshCw,
    ShieldAlert,
    Sparkles,
    Zap,
} from 'lucide-react';
import SakinaLayout from '@/Layouts/SakinaLayout';
import QuestionInput from '@/Components/QuestionInput';

const STEPS = [
    { id: 1, title: '1. الأسئلة العامة', sub: 'البيانات الأولية' },
    { id: 2, title: '2. الأسئلة التشخيصية', sub: 'اختيار المحور والأعراض' },
    { id: 3, title: '3. النتيجة (التشخيص)', sub: 'طبيعي / متوسط / خطير' },
    { id: 4, title: '4. الخطة والنصائح والمختصون', sub: 'كلها في واجهة واحدة' },
];

const CONDITION_ICONS = {
    depression: CloudRain,
    anxiety: Zap,
    burnout: Flame,
    ocd: RefreshCw,
    ptsd: ShieldAlert,
    sleep: Moon,
};

export default function AssessmentIndex({
    questions = [],
    conditions = [],
    lastGeneralAnswers = {},
    specialists = [],
}) {
    const [step, setStep] = useState(1);
    const [generalAnswers, setGeneralAnswers] = useState(lastGeneralAnswers || {});
    const [conditionKey, setConditionKey] = useState('depression');
    const [conditionAnswers, setConditionAnswers] = useState({});
    const [errorMsg, setErrorMsg] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const generalQuestions = useMemo(
        () => questions.filter((q) => q.section_key === 'general'),
        [questions]
    );
    const conditionQuestions = useMemo(
        () => questions.filter((q) => q.section_key === conditionKey),
        [questions, conditionKey]
    );

    const currentConditionMeta = conditions.find((c) => c.key === conditionKey) || conditions[0];

    const groupedConditionSections = useMemo(() => {
        const groups = [];
        const map = new Map();
        conditionQuestions.forEach((q) => {
            const label = q.sub_section || q.category_label;
            if (!map.has(label)) {
                const entry = { title: label, items: [] };
                map.set(label, entry);
                groups.push(entry);
            }
            map.get(label).items.push(q);
        });
        return groups;
    }, [conditionQuestions]);

    const urgentSafetyTriggered = useMemo(() => {
        return conditionQuestions
            .filter((q) => q.is_safety)
            .some((q) => {
                const val = conditionAnswers[q.id];
                return val === 'plan' || val === 'yes_now' || val === 'ideation';
            });
    }, [conditionQuestions, conditionAnswers]);

    const handleBackToPreviousPage = () => {
        if (window.history.length > 1) {
            window.history.back();
        } else {
            router.visit(route('home'));
        }
    };

    const handleGeneralChange = (q, val) => {
        setErrorMsg('');
        setGeneralAnswers((prev) => ({ ...prev, [q.id]: val }));
        if (q.order_index === 14 && conditions.some((c) => c.key === val)) {
            setConditionKey(val);
            setConditionAnswers({});
        }
    };

    const goToStep = (nextStep) => {
        setErrorMsg('');
        setStep(nextStep);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSubmit = (e, bypassValidation = false) => {
        if (e) e.preventDefault();
        setErrorMsg('');

        if (!bypassValidation && conditionQuestions.length > 0) {
            const unanswered = conditionQuestions.filter((q) => {
                const ans = conditionAnswers[q.id];
                if (q.scale_type === 'text') return false;
                if (q.scale_type === 'multi_choice') return !Array.isArray(ans) || ans.length === 0;
                if (q.scale_type === 'yes_no_with_note') return ans === undefined || ans?.value === undefined;
                return ans === undefined || ans === '';
            });
            if (unanswered.length > 0) {
                const msg = `يرجى الإجابة على جميع الأسئلة التشخيصية للحالة المختارة (${conditionQuestions.length - unanswered.length} من ${conditionQuestions.length} مكتمل).`;
                setErrorMsg(msg);
                toast.warning(msg);
                window.scrollTo({ top: 0, behavior: 'smooth' });
                return;
            }
        }

        setSubmitting(true);
        router.post(
            route('assessment.store'),
            {
                condition_key: conditionKey,
                general_answers: generalAnswers,
                condition_answers: conditionAnswers,
                treatment_answers: {},
            },
            {
                onFinish: () => setSubmitting(false),
            }
        );
    };

    return (
        <SakinaLayout>
            <Head title="مقياس التقييم النفسي الشامل - منصة سكينة" />

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
                {/* Top Watercolor Banner */}
                <div className="rounded-3xl overflow-hidden border border-cream-200 shadow-soft mb-6">
                    <img
                        src="/images/hero-couple.jpg"
                        alt="مقياس التقييم النفسي"
                        className="w-full h-36 sm:h-44 object-cover object-center"
                    />
                </div>

                {/* 4-Stage Progress Bar */}
                <div className="bg-white/95 rounded-3xl p-4 sm:p-6 border border-cream-200 shadow-soft mb-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                        <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-2xl bg-sakina-100 text-sakina-700 flex items-center justify-center shrink-0">
                                <ClipboardList className="w-6 h-6" strokeWidth={1.7} />
                            </div>
                            <div>
                                <h1 className="text-xl sm:text-2xl font-extrabold text-sakina-900">
                                    نظام التقييم النفسي الأولي المتخصص
                                </h1>
                                <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                                    4 مراحل واضحة: الأسئلة العامة ← الأسئلة التشخيصية ← النتيجة ← الخطة والنصائح والمختصون
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={step > 1 ? () => goToStep(step - 1) : handleBackToPreviousPage}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sakina-50 border border-sakina-200 text-xs font-bold text-sakina-800 hover:bg-sakina-100 transition"
                            >
                                <ArrowRight className="w-3.5 h-3.5" />
                                <span>رجوع للواجهة السابقة</span>
                            </button>
                            <Link
                                href={route('home')}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-cream-50 border border-cream-200 text-xs font-bold text-gray-700 hover:bg-cream-100"
                            >
                                <Home className="w-3.5 h-3.5" />
                                <span>الرئيسية</span>
                            </Link>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                        {STEPS.map((s) => {
                            const active = step === s.id;
                            const done = step > s.id;
                            return (
                                <button
                                    key={s.id}
                                    type="button"
                                    onClick={() => (s.id < step ? goToStep(s.id) : null)}
                                    className={`p-3 rounded-2xl border text-right transition ${
                                        active
                                            ? 'bg-gradient-to-r from-sakina-700 to-sakina-600 text-white border-transparent shadow-sm'
                                            : done
                                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100/70'
                                            : 'bg-cream-50 text-gray-500 border-cream-200 cursor-default'
                                    }`}
                                >
                                    <div className="text-xs sm:text-sm font-extrabold flex items-center gap-1.5">
                                        {done && <Check className="w-3.5 h-3.5" />}
                                        <span>{s.title}</span>
                                    </div>
                                    <div className={`text-[11px] mt-0.5 ${active ? 'text-sakina-100' : 'opacity-80'}`}>
                                        {s.sub}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {errorMsg && (
                    <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-bold flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>{errorMsg}</span>
                    </div>
                )}

                {/* Immediate Clinical Safety Alert Banner */}
                {urgentSafetyTriggered && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="mb-6 rounded-3xl p-6 bg-rose-50 border-2 border-rose-400 shadow-md space-y-3"
                    >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-start gap-3">
                                <div className="w-11 h-11 rounded-2xl bg-rose-600 text-white flex items-center justify-center shrink-0">
                                    <ShieldAlert className="w-6 h-6" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-extrabold text-rose-900">
                                        تنبيه سلامة عاجل: سلامتك هي الأولوية القصوى
                                    </h2>
                                    <p className="text-xs sm:text-sm text-rose-800 mt-1 leading-relaxed">
                                        لاحظنا في إجاباتك وجود أفكار حالية تتعلق بإيذاء النفس. نوصي بالتوقف الآن والتواصل الفوري مع مختص بشري أو خدمة الطوارئ.
                                    </p>
                                </div>
                            </div>
                            {specialists[0] && (
                                <a
                                    href={`tel:${specialists[0].contact_phone}`}
                                    className="shrink-0 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-rose-600 text-white text-sm font-extrabold hover:bg-rose-700 transition shadow-sm"
                                >
                                    <Phone className="w-4 h-4" />
                                    <span>اتصال عاجل: {specialists[0].contact_phone}</span>
                                </a>
                            )}
                        </div>
                        <div className="pt-1">
                            <button
                                type="button"
                                onClick={(e) => handleSubmit(e, true)}
                                className="px-5 py-2.5 rounded-full bg-rose-800 text-white text-xs font-bold hover:bg-rose-900"
                            >
                                حفظ التقرير وإظهار نتيجة التشخيص وأرقام المساعدة فوراً
                            </button>
                        </div>
                    </motion.div>
                )}

                <form onSubmit={(e) => handleSubmit(e, false)}>
                    <AnimatePresence mode="wait">
                        {/* STEP 1: General Questions (14) */}
                        {step === 1 && (
                            <motion.div
                                key="step1"
                                initial={{ opacity: 0, x: -16 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 16 }}
                                transition={{ duration: 0.25 }}
                                className="space-y-6"
                            >
                                <div className="bg-gradient-to-r from-sakina-700 to-sakina-600 text-white px-6 py-3.5 rounded-full text-center font-extrabold text-sm sm:text-base shadow-sm">
                                    الواجهة الأولى: الأسئلة العامة ({generalQuestions.length} سؤالاً)
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {generalQuestions.map((q, idx) => (
                                        <div
                                            key={q.id}
                                            className="bg-white rounded-3xl p-5 border border-cream-200 shadow-soft flex flex-col justify-between gap-4"
                                        >
                                            <div>
                                                <div className="flex justify-between items-center text-xs mb-2">
                                                    <span className="px-2.5 py-0.5 rounded-full bg-sakina-50 text-sakina-700 border border-sakina-200 font-bold">
                                                        {q.sub_section}
                                                    </span>
                                                    <span className="text-gray-400 font-bold">
                                                        {idx + 1} من {generalQuestions.length}
                                                    </span>
                                                </div>
                                                <p className="font-bold text-sakina-900 text-sm sm:text-base leading-relaxed">
                                                    {idx + 1}. {q.question_text}
                                                </p>
                                            </div>

                                            <QuestionInput
                                                question={q}
                                                value={generalAnswers[q.id]}
                                                onChange={(val) => handleGeneralChange(q, val)}
                                            />
                                        </div>
                                    ))}
                                </div>

                                <div className="flex flex-wrap justify-between gap-3 pt-2">
                                    <button
                                        type="button"
                                        onClick={handleBackToPreviousPage}
                                        className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full bg-white border border-cream-300 text-gray-700 font-bold text-sm hover:bg-cream-50"
                                    >
                                        <ArrowRight className="w-4 h-4" />
                                        <span>رجوع للواجهة السابقة</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => goToStep(2)}
                                        className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-gradient-to-r from-sakina-700 to-sakina-600 text-white font-extrabold text-sm sm:text-base hover:opacity-95 shadow-md transition active:scale-[0.98]"
                                    >
                                        <span>التالي: الأسئلة التشخيصية</span>
                                        <ArrowLeft className="w-4 h-4" />
                                    </button>
                                </div>
                            </motion.div>
                        )}

                        {/* STEP 2: Condition Selection + Diagnostic Questions Combined */}
                        {step === 2 && (
                            <motion.div
                                key="step2"
                                initial={{ opacity: 0, x: -16 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 16 }}
                                transition={{ duration: 0.25 }}
                                className="space-y-8"
                            >
                                <div className="bg-gradient-to-r from-sakina-700 to-sakina-600 text-white px-6 py-3.5 rounded-full text-center font-extrabold text-sm sm:text-base shadow-sm">
                                    الواجهة الثانية: الأسئلة التشخيصية (اختر الحالة وأجب عن أسئلتها)
                                </div>

                                {/* Condition Selector Cards (Unified Single Count - No Conflicting Numbers) */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {conditions.map((cond) => {
                                        const selected = conditionKey === cond.key;
                                        const CondIcon = CONDITION_ICONS[cond.key] || Sparkles;
                                        const condCount = questions.filter((q) => q.section_key === cond.key).length;
                                        return (
                                            <motion.button
                                                key={cond.key}
                                                type="button"
                                                whileHover={{ y: -2 }}
                                                whileTap={{ scale: 0.99 }}
                                                onClick={() => {
                                                    setConditionKey(cond.key);
                                                    setConditionAnswers({});
                                                    setErrorMsg('');
                                                }}
                                                className={`text-right rounded-3xl p-5 border-2 transition flex flex-col justify-between gap-3 ${
                                                    selected
                                                        ? 'bg-sakina-50 border-sakina-700 shadow-soft ring-2 ring-sakina-200'
                                                        : 'bg-white border-cream-200 hover:border-sakina-300 shadow-xs'
                                                }`}
                                            >
                                                <div>
                                                    <div className="flex items-center justify-between mb-2.5">
                                                        <div className="w-10 h-10 rounded-2xl bg-sakina-100 text-sakina-700 flex items-center justify-center">
                                                            <CondIcon className="w-5 h-5" strokeWidth={1.7} />
                                                        </div>
                                                        <span className="px-3 py-1 rounded-full bg-white border border-sakina-200 text-xs font-extrabold text-sakina-800">
                                                            {condCount} سؤالاً تشخيصياً
                                                        </span>
                                                    </div>
                                                    <h2 className="text-base sm:text-lg font-extrabold text-sakina-900">
                                                        {cond.label}
                                                    </h2>
                                                    <p className="text-xs text-gray-600 leading-relaxed mt-1">
                                                        {cond.goal}
                                                    </p>
                                                </div>
                                                <div className="pt-2.5 border-t border-cream-200 flex items-center justify-between text-xs font-bold">
                                                    <span className="text-gray-500">تقييم شامل ومستقل</span>
                                                    <span className={selected ? 'text-sakina-800 font-extrabold' : 'text-sakina-600'}>
                                                        {selected ? '✓ محدد حالياً' : 'اختيار الحالة'}
                                                    </span>
                                                </div>
                                            </motion.button>
                                        );
                                    })}
                                </div>

                                {/* Active Condition Header */}
                                <div className="bg-white rounded-3xl p-5 border border-sakina-200 shadow-soft flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <span className="text-xs font-bold text-sakina-700">المحور التشخيصي المختار</span>
                                        <h2 className="text-xl font-extrabold text-sakina-900">
                                            {currentConditionMeta?.label} ({conditionQuestions.length} سؤالاً)
                                        </h2>
                                    </div>
                                    <span className="text-xs font-bold text-sakina-800 bg-sakina-50 px-4 py-1.5 rounded-full border border-sakina-200">
                                        مُجاب عليه: {Object.keys(conditionAnswers).length} / {conditionQuestions.length}
                                    </span>
                                </div>

                                {/* Condition Questions Grouped by Sub-Section */}
                                {groupedConditionSections.map((group) => (
                                    <div key={group.title} className="space-y-4">
                                        <div className="bg-sakina-800 text-white px-6 py-3 rounded-full text-center font-extrabold text-sm sm:text-base shadow-sm">
                                            {group.title}
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {group.items.map((q) => (
                                                <div
                                                    key={q.id}
                                                    className={`bg-white rounded-3xl p-5 border shadow-soft flex flex-col justify-between gap-4 transition ${
                                                        q.is_safety
                                                            ? 'border-rose-200 bg-rose-50/25'
                                                            : conditionAnswers[q.id] !== undefined
                                                            ? 'border-sakina-400 bg-sakina-50/30'
                                                            : 'border-cream-200'
                                                    }`}
                                                >
                                                    <div>
                                                        <div className="flex justify-between items-center text-xs mb-2">
                                                            <span
                                                                className={`px-2.5 py-0.5 rounded-full font-bold ${
                                                                    q.is_safety
                                                                        ? 'bg-rose-100 text-rose-800'
                                                                        : q.counts_in_score
                                                                        ? 'bg-emerald-50 text-emerald-700'
                                                                        : q.counts_in_impact
                                                                        ? 'bg-amber-50 text-amber-800'
                                                                        : 'bg-sakina-50 text-sakina-700'
                                                                }`}
                                                            >
                                                                {q.is_safety
                                                                    ? 'مقياس السلامة'
                                                                    : q.counts_in_score
                                                                    ? 'تكرار الأعراض (0-3)'
                                                                    : q.counts_in_impact
                                                                    ? 'تأثير الحياة اليومية'
                                                                    : 'بيانات مساعدة'}
                                                            </span>
                                                            <span className="text-gray-400 font-bold">سؤال {q.order_index}</span>
                                                        </div>
                                                        <p className="font-bold text-sakina-900 text-sm sm:text-base leading-relaxed">
                                                            {q.order_index}. {q.question_text}
                                                        </p>
                                                    </div>

                                                    <QuestionInput
                                                        question={q}
                                                        value={conditionAnswers[q.id]}
                                                        onChange={(val) => {
                                                            setErrorMsg('');
                                                            setConditionAnswers((prev) => ({ ...prev, [q.id]: val }));
                                                        }}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}

                                <div className="flex flex-wrap justify-between gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => goToStep(1)}
                                        className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full bg-white border border-cream-300 text-gray-700 font-bold text-sm hover:bg-cream-50"
                                    >
                                        <ArrowRight className="w-4 h-4" />
                                        <span>رجوع للأسئلة العامة</span>
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="inline-flex items-center gap-2 px-10 py-4 rounded-full bg-gradient-to-r from-sakina-700 to-sakina-600 text-white font-extrabold text-base hover:opacity-95 shadow-lg transition disabled:opacity-50 active:scale-[0.98]"
                                    >
                                        <Sparkles className="w-4 h-4" />
                                        <span>{submitting ? 'جاري تحليل التشخيص...' : 'التالي: عرض النتيجة (التشخيص)'}</span>
                                        <ArrowLeft className="w-4 h-4" />
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </form>
            </div>
        </SakinaLayout>
    );
}
