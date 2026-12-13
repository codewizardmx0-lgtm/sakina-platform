import { Head, Link, router } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import SakinaLayout from '@/Layouts/SakinaLayout';
import QuestionInput from '@/Components/QuestionInput';

const STEPS = [
    { id: 1, title: '1. البيانات الأولية', sub: '14 سؤالاً عاماً' },
    { id: 2, title: '2. تحديد الحالة', sub: 'اختيار المحور النفسي' },
    { id: 3, title: '3. الأسئلة المتخصصة', sub: 'أعراض الحالة المختارة' },
    { id: 4, title: '4. الخطة العلاجية', sub: '12 سؤالاً للمتابعة' },
];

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
    const [treatmentAnswers, setTreatmentAnswers] = useState({});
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
    const treatmentQuestions = useMemo(
        () => questions.filter((q) => q.section_key === 'treatment_plan'),
        [questions]
    );

    const currentConditionMeta = conditions.find((c) => c.key === conditionKey) || conditions[0];

    // تجميع أسئلة الحالة حسب القسم الفرعي (أ، ب، ج...)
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

    // فحص فوري لقاعدة السلامة الأساسية أثناء الإجابة (الأسئلة 22-25 في الاكتئاب)
    const urgentSafetyTriggered = useMemo(() => {
        return conditionQuestions
            .filter((q) => q.is_safety)
            .some((q) => {
                const val = conditionAnswers[q.id];
                return val === 'plan' || val === 'yes_now' || val === 'ideation';
            });
    }, [conditionQuestions, conditionAnswers]);

    // تحديث الحالة المقترحة تلقائياً عند الإجابة على السؤال العام رقم 14
    const handleGeneralChange = (q, val) => {
        setErrorMsg('');
        setGeneralAnswers((prev) => ({ ...prev, [q.id]: val }));
        if (q.order_index === 14 && conditions.some((c) => c.key === val)) {
            setConditionKey(val);
        }
    };

    const goToStep = (nextStep) => {
        setErrorMsg('');
        if (nextStep === 4 && conditionQuestions.length > 0) {
            const unanswered = conditionQuestions.filter((q) => {
                const ans = conditionAnswers[q.id];
                if (q.scale_type === 'text') return false;
                if (q.scale_type === 'multi_choice') return !Array.isArray(ans) || ans.length === 0;
                if (q.scale_type === 'yes_no_with_note') return ans === undefined || ans?.value === undefined;
                return ans === undefined || ans === '';
            });
            if (unanswered.length > 0) {
                setErrorMsg(`يرجى الإجابة على جميع أسئلة الحالة المختارة (${conditionQuestions.length - unanswered.length} من ${conditionQuestions.length} مكتمل).`);
                window.scrollTo({ top: 0, behavior: 'smooth' });
                return;
            }
        }
        setStep(nextStep);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setSubmitting(true);
        router.post(
            route('assessment.store'),
            {
                condition_key: conditionKey,
                general_answers: generalAnswers,
                condition_answers: conditionAnswers,
                treatment_answers: treatmentAnswers,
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
                <div className="rounded-3xl overflow-hidden border border-cream-200 shadow-sm mb-6">
                    <img
                        src="/images/hero-couple.jpg"
                        alt="مقياس التقييم النفسي"
                        className="w-full h-36 sm:h-44 object-cover object-center"
                    />
                </div>

                {/* 4-Step Progress Bar */}
                <div className="bg-white rounded-3xl p-4 sm:p-6 border border-cream-200 shadow-sm mb-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                        <div>
                            <h1 className="text-xl sm:text-2xl font-extrabold text-sakina-800">
                                📋 نظام التقييم النفسي الأولي المتخصص
                            </h1>
                            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                                استبيان منظم يفصل بين البيانات الأولية والأعراض والتأثير اليومي والسلامة والخطة العلاجية
                            </p>
                        </div>
                        <Link
                            href={route('home')}
                            className="px-3.5 py-2 rounded-xl bg-cream-50 border border-cream-200 text-xs font-bold text-gray-600 hover:bg-cream-100"
                        >
                            🏠 الرئيسية
                        </Link>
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
                                            ? 'bg-sakina-700 text-white border-sakina-700 shadow-sm'
                                            : done
                                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                            : 'bg-cream-50 text-gray-500 border-cream-200'
                                    }`}
                                >
                                    <div className="text-xs sm:text-sm font-extrabold">
                                        {done ? '✓ ' : ''}{s.title}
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
                    <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-bold">
                        ⚠️ {errorMsg}
                    </div>
                )}

                {/* Immediate Clinical Safety Alert Banner (if triggered during Step 3) */}
                {urgentSafetyTriggered && (
                    <div className="mb-6 rounded-3xl p-6 bg-rose-50 border-2 border-rose-400 shadow-md space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <h2 className="text-lg font-extrabold text-rose-900">
                                    🚨 تنبيه سريري عاجل: سلامتك هي الأولوية القصوى
                                </h2>
                                <p className="text-xs sm:text-sm text-rose-800 mt-1 leading-relaxed">
                                    لاحظنا في إجاباتك وجود أفكار حالية تتعلق بإيذاء النفس. بناءً على قاعدة السلامة الأساسية، نوصي بإيقاف التقييم الروتيني والتواصل الفوري مع مختص بشري أو خدمة الطوارئ الآن.
                                </p>
                            </div>
                            {specialists[0] && (
                                <a
                                    href={`tel:${specialists[0].contact_phone}`}
                                    className="shrink-0 px-6 py-3 rounded-2xl bg-rose-600 text-white text-sm font-extrabold hover:bg-rose-700 transition shadow-sm text-center"
                                >
                                    📞 اتصال عاجل الآن: {specialists[0].contact_phone}
                                </a>
                            )}
                        </div>
                        <div className="flex flex-wrap gap-2 pt-1">
                            <button
                                type="button"
                                onClick={handleSubmit}
                                className="px-5 py-2.5 rounded-xl bg-rose-800 text-white text-xs font-bold hover:bg-rose-900"
                            >
                                حفظ التقرير وإظهار أرقام المساعدة العاجلة فوراً
                            </button>
                        </div>
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    {/* STEP 1: General Questions (14) */}
                    {step === 1 && (
                        <div className="space-y-6">
                            <div className="bg-gradient-to-r from-sakina-700 to-sakina-600 text-white px-6 py-3.5 rounded-full text-center font-extrabold text-sm sm:text-base shadow-sm">
                                🌿 المرحلة الأولى: البيانات الأولية والأسئلة العامة ({generalQuestions.length} سؤالاً)
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {generalQuestions.map((q, idx) => (
                                    <div
                                        key={q.id}
                                        className="bg-white rounded-2xl p-5 border border-cream-200 shadow-sm flex flex-col justify-between gap-4"
                                    >
                                        <div>
                                            <div className="flex justify-between items-center text-xs mb-2">
                                                <span className="px-2.5 py-0.5 rounded-full bg-sakina-50 text-sakina-700 font-bold">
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

                            <div className="flex justify-end pt-2">
                                <button
                                    type="button"
                                    onClick={() => goToStep(2)}
                                    className="px-8 py-3.5 rounded-2xl bg-sakina-700 text-white font-extrabold text-sm sm:text-base hover:bg-sakina-600 shadow-md transition"
                                >
                                    التالي: تحديد الحالة النفسية ←
                                </button>
                            </div>
                        </div>
                    )}

                    {/* STEP 2: Choose One of the 6 Psychological Conditions */}
                    {step === 2 && (
                        <div className="space-y-6">
                            <div className="bg-gradient-to-r from-sakina-700 to-sakina-600 text-white px-6 py-3.5 rounded-full text-center font-extrabold text-sm sm:text-base shadow-sm">
                                🧭 المرحلة الثانية: اختر الحالة النفسية لتقييمها بشكل مستقل
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                                {conditions.map((cond) => {
                                    const selected = conditionKey === cond.key;
                                    return (
                                        <button
                                            key={cond.key}
                                            type="button"
                                            onClick={() => {
                                                setConditionKey(cond.key);
                                                setConditionAnswers({});
                                            }}
                                            className={`text-right rounded-3xl p-6 border-2 transition flex flex-col justify-between gap-4 ${
                                                selected
                                                    ? 'bg-sakina-50 border-sakina-700 shadow-md ring-2 ring-sakina-200'
                                                    : 'bg-white border-cream-200 hover:border-sakina-300'
                                            }`}
                                        >
                                            <div>
                                                <div className="flex items-center justify-between mb-3">
                                                    <span className="text-3xl">{cond.icon}</span>
                                                    <span className="px-3 py-1 rounded-full bg-white border border-cream-200 text-xs font-bold text-sakina-700">
                                                        {cond.total_count} سؤالاً
                                                    </span>
                                                </div>
                                                <h2 className="text-lg font-extrabold text-sakina-900">
                                                    {cond.label}
                                                </h2>
                                                <p className="text-xs font-semibold text-sakina-600 mb-2">
                                                    {cond.english}
                                                </p>
                                                <p className="text-xs text-gray-600 leading-relaxed">
                                                    {cond.goal}
                                                </p>
                                            </div>
                                            <div className="pt-3 border-t border-cream-200 flex items-center justify-between text-xs font-bold">
                                                <span className="text-gray-500">أسئلة الأعراض: {cond.symptom_count}</span>
                                                <span className={selected ? 'text-sakina-800' : 'text-sakina-600'}>
                                                    {selected ? '✓ محدد حالياً' : 'اختيار'}
                                                </span>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="flex justify-between pt-2">
                                <button
                                    type="button"
                                    onClick={() => goToStep(1)}
                                    className="px-6 py-3 rounded-2xl bg-white border border-cream-300 text-gray-700 font-bold text-sm"
                                >
                                    → السابق
                                </button>
                                <button
                                    type="button"
                                    onClick={() => goToStep(3)}
                                    className="px-8 py-3.5 rounded-2xl bg-sakina-700 text-white font-extrabold text-sm sm:text-base hover:bg-sakina-600 shadow-md transition"
                                >
                                    بدء أسئلة ({currentConditionMeta?.label}) ←
                                </button>
                            </div>
                        </div>
                    )}

                    {/* STEP 3: Condition-Specific Questions Grouped by Sub-Section */}
                    {step === 3 && (
                        <div className="space-y-8">
                            <div className="bg-white rounded-2xl p-5 border border-sakina-200 flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <span className="text-xs font-bold text-sakina-600">الحالة المختارة للتقييم</span>
                                    <h2 className="text-xl font-extrabold text-sakina-800">
                                        {currentConditionMeta?.icon} {currentConditionMeta?.label} ({conditionQuestions.length} سؤالاً)
                                    </h2>
                                </div>
                                <span className="text-xs font-bold text-sakina-700 bg-sakina-50 px-3.5 py-1.5 rounded-full border border-sakina-200">
                                    مُجاب عليه: {Object.keys(conditionAnswers).length} / {conditionQuestions.length}
                                </span>
                            </div>

                            {groupedConditionSections.map((group) => (
                                <div key={group.title} className="space-y-4">
                                    <div className="bg-gradient-to-r from-sakina-700 to-sakina-600 text-white px-6 py-3 rounded-full text-center font-extrabold text-sm sm:text-base shadow-sm">
                                        {group.title}
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {group.items.map((q) => (
                                            <div
                                                key={q.id}
                                                className={`bg-white rounded-2xl p-5 border shadow-sm flex flex-col justify-between gap-4 ${
                                                    q.is_safety
                                                        ? 'border-rose-200 bg-rose-50/20'
                                                        : conditionAnswers[q.id] !== undefined
                                                        ? 'border-sakina-300 bg-sakina-50/20'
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

                            <div className="flex justify-between pt-2">
                                <button
                                    type="button"
                                    onClick={() => goToStep(2)}
                                    className="px-6 py-3 rounded-2xl bg-white border border-cream-300 text-gray-700 font-bold text-sm"
                                >
                                    → تغيير الحالة
                                </button>
                                <button
                                    type="button"
                                    onClick={() => goToStep(4)}
                                    className="px-8 py-3.5 rounded-2xl bg-sakina-700 text-white font-extrabold text-sm sm:text-base hover:bg-sakina-600 shadow-md transition"
                                >
                                    التالي: أسئلة الخطة العلاجية ←
                                </button>
                            </div>
                        </div>
                    )}

                    {/* STEP 4: Treatment Plan Questions (12) */}
                    {step === 4 && (
                        <div className="space-y-6">
                            <div className="bg-gradient-to-r from-sakina-700 to-sakina-600 text-white px-6 py-3.5 rounded-full text-center font-extrabold text-sm sm:text-base shadow-sm">
                                🤝 المرحلة الرابعة: أسئلة تحديد الخطة العلاجية ({treatmentQuestions.length} سؤالاً)
                            </div>

                            <div className="bg-sakina-50 border border-sakina-200 rounded-2xl p-4 text-xs sm:text-sm text-sakina-900 font-semibold">
                                💡 هذه الأسئلة لا تُستخدم لحساب شدة الاضطراب، وإنما تساعد المختص في فهم أهدافك وتفضيلاتك العلاجية.
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {treatmentQuestions.map((q, idx) => (
                                    <div
                                        key={q.id}
                                        className="bg-white rounded-2xl p-5 border border-cream-200 shadow-sm flex flex-col justify-between gap-4"
                                    >
                                        <div>
                                            <div className="flex justify-between items-center text-xs mb-2">
                                                <span className="px-2.5 py-0.5 rounded-full bg-sakina-50 text-sakina-700 font-bold">
                                                    {q.sub_section}
                                                </span>
                                                <span className="text-gray-400 font-bold">
                                                    {idx + 1} من {treatmentQuestions.length}
                                                </span>
                                            </div>
                                            <p className="font-bold text-sakina-900 text-sm sm:text-base leading-relaxed">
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

                            <div className="flex flex-wrap justify-between gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => goToStep(3)}
                                    className="px-6 py-3 rounded-2xl bg-white border border-cream-300 text-gray-700 font-bold text-sm"
                                >
                                    → العودة لأسئلة الحالة
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="px-10 py-4 rounded-2xl bg-sakina-700 text-white font-extrabold text-base hover:bg-sakina-600 shadow-lg transition disabled:opacity-50"
                                >
                                    {submitting ? 'جاري تحليل التقرير...' : '✨ إظهار التقرير الوصفي والتوصيات'}
                                </button>
                            </div>
                        </div>
                    )}
                </form>
            </div>
        </SakinaLayout>
    );
}
