import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import SakinaLayout from '@/Layouts/SakinaLayout';
import BreathingModal from '@/Components/BreathingModal';

const SEVERITY_STYLES = {
    low: {
        bg: 'bg-emerald-50 border-emerald-200 text-emerald-900',
        badge: 'bg-emerald-600 text-white',
        icon: '🌿',
        label: 'مؤشر منخفض (مستقر)',
        arrow: '↓ مؤشر منخفض',
    },
    moderate: {
        bg: 'bg-amber-50 border-amber-200 text-amber-900',
        badge: 'bg-amber-500 text-white',
        icon: '🌤️',
        label: 'مؤشر متوسط',
        arrow: '↑ مؤشر متوسط',
    },
    high: {
        bg: 'bg-rose-50 border-rose-200 text-rose-900',
        badge: 'bg-rose-600 text-white',
        icon: '❤️‍🩹',
        label: 'مؤشر مرتفع (يستدعي الاهتمام)',
        arrow: '↑ مؤشر مرتفع',
    },
};

const getSpecialistImage = (name = '', idx = 0) => {
    if (name.includes('سارة') || name.includes('ريم')) return '/images/sp-sara.jpg';
    if (name.includes('خالد')) return '/images/sp-khalid.jpg';
    if (name.includes('أحمد')) return '/images/sp-ahmad.jpg';
    const fallbacks = ['/images/sp-ahmad.jpg', '/images/sp-sara.jpg', '/images/sp-khalid.jpg'];
    return fallbacks[idx % fallbacks.length];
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
}) {
    const { auth } = usePage().props;
    const examinee = assessment.user || auth?.user;
    const [breathingOpen, setBreathingOpen] = useState(false);

    const style = SEVERITY_STYLES[assessment.severity_level] || SEVERITY_STYLES.moderate;
    const symptomScore = assessment.symptom_score ?? assessment.total_score ?? 0;
    const symptomMax = assessment.symptom_max_score || 42;
    const symptomPct = symptomMax > 0 ? Math.round((symptomScore / symptomMax) * 100) : 0;

    const impactScore = assessment.impact_score ?? 0;
    const impactMax = assessment.impact_max_score || 0;
    const impactPct = impactMax > 0 ? Math.round((impactScore / impactMax) * 100) : 0;

    const generalAnswers = assessment.general_answers || {};
    const treatmentAnswers = assessment.treatment_answers || {};

    return (
        <SakinaLayout>
            <Head title="تقرير التقييم النفسي الوصفي - منصة سكينة" />

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
                {/* Print Header */}
                <div className="hidden print:flex items-center justify-between border-b-2 border-sakina-700 pb-4 mb-6">
                    <div>
                        <h2 className="text-2xl font-extrabold text-sakina-800">منصة سكينة للدعم النفسي</h2>
                        <p className="text-xs text-gray-500">تقرير التقييم النفسي الأولي الوصفي (غير تشخيصي)</p>
                    </div>
                    <div className="text-xs text-gray-500">
                        تاريخ التقرير: {new Date(assessment.created_at).toLocaleDateString('ar-EG')}
                    </div>
                </div>

                {/* Top Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
                    <h1 className="text-2xl font-extrabold text-sakina-800">
                        📊 تقرير التقييم الأولي: {assessment.condition_label || 'التقييم النفسي'}
                    </h1>
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="px-4 py-2 rounded-xl bg-sakina-700 text-white text-xs sm:text-sm font-bold hover:bg-sakina-600 transition shadow-sm"
                        >
                            🖨️ طباعة / حفظ التقرير PDF
                        </button>
                        <button
                            type="button"
                            onClick={() => setBreathingOpen(true)}
                            className="px-4 py-2 rounded-xl bg-sakina-100 text-sakina-800 text-xs sm:text-sm font-bold hover:bg-sakina-200 transition"
                        >
                            🌬️ تمرين تنفس هادئ
                        </button>
                        <Link
                            href={route('assessment.index')}
                            className="px-4 py-2 rounded-xl bg-white border border-cream-200 text-xs sm:text-sm font-bold text-sakina-700 hover:bg-sakina-50 transition"
                        >
                            🔄 تقييم حالة أخرى
                        </Link>
                    </div>
                </div>

                {/* Examinee Info Card */}
                {examinee && (
                    <div className="bg-cream-50 rounded-2xl p-5 border border-cream-300 flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <div className="text-xs font-bold text-gray-500">بيانات المختبِر في التقرير</div>
                            <div className="text-lg font-extrabold text-sakina-800 mt-0.5">
                                👤 {examinee.name}
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-4 text-xs sm:text-sm font-semibold text-gray-600">
                            <span>📧 {examinee.email}</span>
                            {examinee.phone && <span>📞 {examinee.phone}</span>}
                            <span>📅 {new Date(assessment.created_at).toLocaleDateString('ar-EG')}</span>
                        </div>
                    </div>
                )}

                {/* URGENT SAFETY REPORT SECTION (Independent from Symptom Score) */}
                {assessment.safety_flagged && (
                    <div className="rounded-3xl p-6 bg-rose-50 border-2 border-rose-400 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="space-y-1.5 text-center sm:text-right">
                            <span className="inline-block px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-extrabold">
                                🚨 تقرير السلامة العاجل
                            </span>
                            <h3 className="text-lg font-extrabold text-rose-900">
                                🤍 لست وحدك — نرجو التواصل مع مختص بشري فوراً
                            </h3>
                            <p className="text-xs sm:text-sm text-rose-800 leading-relaxed">
                                أظهرت إجاباتك في أسئلة السلامة وجود أفكار أو نية حالية لإيذاء النفس. لا يُنتظر في هذه الحالة حساب الدرجات؛ سلامتك أولوية قصوى ويجب التحقق منها مع مختص فوراً.
                            </p>
                        </div>
                        {specialists[0] && (
                            <a
                                href={`tel:${specialists[0].contact_phone}`}
                                className="shrink-0 px-6 py-3.5 rounded-2xl bg-rose-600 text-white text-sm font-extrabold hover:bg-rose-700 transition shadow-sm"
                            >
                                📞 اتصال عاجل: {specialists[0].contact_phone}
                            </a>
                        )}
                    </div>
                )}

                {/* Main Descriptive Banner */}
                <div className={`rounded-3xl p-6 sm:p-8 border-2 shadow-sm ${style.bg}`}>
                    <div className="flex flex-col sm:flex-row items-center gap-6">
                        <div className="w-20 h-20 rounded-full bg-white/80 flex items-center justify-center text-4xl shadow-sm shrink-0">
                            {style.icon}
                        </div>
                        <div className="flex-1 text-center sm:text-right space-y-2">
                            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
                                <span className={`px-3.5 py-1 rounded-full text-xs font-bold ${style.badge}`}>
                                    {style.label}
                                </span>
                                <span className="text-sm font-extrabold">
                                    مؤشر الأعراض: {symptomScore} من {symptomMax} ({style.arrow} • {symptomPct}%)
                                </span>
                            </div>
                            <p className="text-sm sm:text-base leading-relaxed font-medium">
                                {assessment.recommendation}
                            </p>
                            <p className="text-xs opacity-75">
                                * تنويه مهم: هذه الدرجة مؤشر وصفي لتكرار الأعراض فقط ولا تُعد تشخيصاً طبياً أو بديلاً عن التقييم السريري المختص.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Independent Symptom vs. Daily Impact Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-sm space-y-3">
                        <div className="flex items-center justify-between">
                            <h2 className="text-base font-extrabold text-sakina-800">
                                📊 مؤشر شدة الأعراض (مستقل)
                            </h2>
                            <span className={`text-xs font-extrabold ${symptomPct >= 55 ? 'text-rose-600' : 'text-emerald-600'}`}>
                                {symptomPct >= 55 ? '↑ مرتفع' : '↓ منخفض'} ({symptomPct}%)
                            </span>
                        </div>
                        <div className="text-3xl font-extrabold text-sakina-900">
                            {symptomScore} <span className="text-base font-semibold text-gray-400">/ {symptomMax}</span>
                        </div>
                        <div className="h-2.5 bg-cream-100 rounded-full overflow-hidden">
                            <div
                                className={`h-full rounded-full ${symptomPct >= 55 ? 'bg-rose-500' : 'bg-sakina-500'}`}
                                style={{ width: `${symptomPct}%` }}
                            />
                        </div>
                        <p className="text-xs text-gray-500">
                            يشمل أسئلة تكرار الأعراض خلال الأسبوعين الماضيين فقط (مستبعداً أسئلة المدة والتاريخ والعلاج).
                        </p>
                    </div>

                    <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-sm space-y-3">
                        <div className="flex items-center justify-between">
                            <h2 className="text-base font-extrabold text-sakina-800">
                                🌍 تأثير الأعراض في الحياة اليومية (مستقل)
                            </h2>
                            {impactMax > 0 && (
                                <span className={`text-xs font-extrabold ${impactPct >= 55 ? 'text-amber-600' : 'text-emerald-600'}`}>
                                    {impactPct >= 55 ? '↑ تأثير ملحوظ' : '↓ تأثير محدود'} ({impactPct}%)
                                </span>
                            )}
                        </div>
                        <div className="text-3xl font-extrabold text-sakina-900">
                            {impactScore} <span className="text-base font-semibold text-gray-400">/ {impactMax || '—'}</span>
                        </div>
                        <div className="h-2.5 bg-cream-100 rounded-full overflow-hidden">
                            <div
                                className="h-full rounded-full bg-amber-500"
                                style={{ width: `${impactPct}%` }}
                            />
                        </div>
                        <p className="text-xs text-gray-500">
                            يقيس مدى تأثر العمل أو الدراسة والعلاقات الاجتماعية والأنشطة اليومية بصورة مستقلة عن مجموع الأعراض.
                        </p>
                    </div>
                </div>

                {/* General Profile & Treatment Plan Summary */}
                {(Object.keys(generalAnswers).length > 0 || Object.keys(treatmentAnswers).length > 0) && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {Object.keys(generalAnswers).length > 0 && (
                            <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-sm space-y-3">
                                <h2 className="text-base font-extrabold text-sakina-800 border-b border-cream-100 pb-2">
                                    📝 ملخص البيانات الأولية والتاريخ العام
                                </h2>
                                <div className="space-y-2 text-xs">
                                    {generalQuestions.slice(0, 10).map((q) => {
                                        const ans = generalAnswers[q.id];
                                        if (ans === undefined || ans === '') return null;
                                        return (
                                            <div key={q.id} className="flex justify-between gap-3 py-1 border-b border-cream-50">
                                                <span className="text-gray-600">{q.question_text}</span>
                                                <strong className="text-sakina-900 shrink-0">{formatAnswerText(q, ans)}</strong>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {Object.keys(treatmentAnswers).length > 0 && (
                            <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-sm space-y-3">
                                <h2 className="text-base font-extrabold text-sakina-800 border-b border-cream-100 pb-2">
                                    🤝 تفضيلات الخطة العلاجية والمتابعة
                                </h2>
                                <div className="space-y-2 text-xs">
                                    {treatmentQuestions.map((q) => {
                                        const ans = treatmentAnswers[q.id];
                                        if (ans === undefined || ans === '') return null;
                                        return (
                                            <div key={q.id} className="flex justify-between gap-3 py-1 border-b border-cream-50">
                                                <span className="text-gray-600">{q.question_text}</span>
                                                <strong className="text-sakina-900 shrink-0">{formatAnswerText(q, ans)}</strong>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Specialists Direct Phone Contact */}
                <div className="space-y-4 print:hidden">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-extrabold text-sakina-800">
                            🩺 أرقام المختصين المعتمدين للتواصل الهاتفي
                        </h2>
                        <Link
                            href={route('specialists.directory')}
                            className="text-sm font-bold text-sakina-700 hover:underline"
                        >
                            عرض الدليل الكامل ←
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        {specialists.map((sp, idx) => (
                            <div
                                key={sp.id}
                                className="bg-gradient-to-b from-white to-sakina-50/40 rounded-3xl p-5 border border-sakina-200 shadow-sm text-center flex flex-col justify-between"
                            >
                                <div>
                                    <img
                                        src={getSpecialistImage(sp.user?.name, idx)}
                                        alt={sp.user?.name}
                                        className="w-20 h-20 rounded-full object-cover mx-auto mb-3 border-2 border-sakina-200"
                                    />
                                    <h3 className="font-bold text-sakina-800 text-base">
                                        {sp.user?.name}
                                    </h3>
                                    <p className="text-xs font-semibold text-sakina-600 mt-0.5">
                                        {sp.specialty}
                                    </p>
                                </div>
                                <div className="mt-4">
                                    <a
                                        href={`tel:${sp.contact_phone}`}
                                        className="block w-full py-2.5 rounded-full bg-sakina-700 text-white text-center text-xs font-bold hover:bg-sakina-600 transition"
                                    >
                                        📞 اتصال: {sp.contact_phone}
                                    </a>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <BreathingModal isOpen={breathingOpen} onClose={() => setBreathingOpen(false)} />
        </SakinaLayout>
    );
}
