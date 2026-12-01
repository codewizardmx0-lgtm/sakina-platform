import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import SakinaLayout from '@/Layouts/SakinaLayout';

const OPTIONS = [
    { value: 0, label: 'أبداً', sub: '0' },
    { value: 1, label: 'بعض الأيام', sub: '1' },
    { value: 2, label: 'معظم الأيام', sub: '2' },
    { value: 3, label: 'يومياً تقريباً', sub: '3' },
];

const SECTIONS_META = [
    {
        key: 'mood',
        title: '🌿 القسم الأول: المزاج والاكتئاب (الأسئلة 1-5)',
        badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    {
        key: 'anxiety',
        title: '🛡️ القسم الثاني: القلق والتوتر (الأسئلة 6-10)',
        badge: 'bg-amber-50 text-amber-800 border-amber-200',
    },
    {
        key: 'burnout',
        title: '⚡ القسم الثالث: التعب والإجهاد والاحتراق (الأسئلة 11-14)',
        badge: 'bg-sakina-50 text-sakina-700 border-sakina-200',
    },
];

export default function AssessmentIndex({ questions = [] }) {
    const { data, setData, post, processing } = useForm({
        answers: {},
    });

    const [validationError, setValidationError] = useState('');

    const answeredCount = Object.keys(data.answers).length;
    const totalCount = questions.length;
    const progress = totalCount > 0 ? Math.round((answeredCount / totalCount) * 100) : 0;

    const selectAnswer = (questionId, value) => {
        setValidationError('');
        setData('answers', {
            ...data.answers,
            [questionId]: value,
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (answeredCount < totalCount) {
            setValidationError(`يرجى الإجابة على جميع الأسئلة (${answeredCount} من ${totalCount} مكتمل).`);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }
        post(route('assessment.store'));
    };

    let globalIdx = 0;

    return (
        <SakinaLayout>
            <Head title="مقياس التقييم النفسي الأولي - منصة سكينة" />

            <div className="max-w-5xl mx-auto px-4 py-6 sm:py-8">
                {/* Top Watercolor Couple Banner (مطابق لصورة 1) */}
                <div className="rounded-3xl overflow-hidden border border-cream-200 shadow-sm mb-6">
                    <img
                        src="/images/hero-couple.jpg"
                        alt="مقياس التقييم النفسي"
                        className="w-full h-44 object-cover object-center"
                    />
                </div>

                {/* Sticky Progress Header */}
                <div className="sticky top-16 z-30 bg-cream-50/95 backdrop-blur-md py-4 border-b border-cream-200 mb-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-2.5">
                        <div>
                            <h1 className="text-xl sm:text-2xl font-extrabold text-sakina-800">
                                📋 مقياس التقييم النفسي الأولي ({totalCount} سؤالاً)
                            </h1>
                            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                                تقييم نفسي أولي بسرية تامة • مدة الإجابة: 3-4 دقائق • اختر الخيار الذي يصف حالتك خلال الأسبوعين الماضيين
                            </p>
                        </div>
                        <Link
                            href={route('home')}
                            className="px-3.5 py-2 rounded-xl bg-white border border-cream-200 text-xs font-bold text-gray-600 hover:bg-cream-100 transition"
                        >
                            🏠 الرئيسية
                        </Link>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="flex-1 h-2.5 bg-cream-200 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-sakina-600 transition-all duration-300 rounded-full"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                        <span className="text-xs font-bold text-sakina-700 whitespace-nowrap">
                            التقدم: {answeredCount} من {totalCount} ({progress}%)
                        </span>
                    </div>
                </div>

                {validationError && (
                    <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-bold">
                        ⚠️ {validationError}
                    </div>
                )}

                {/* Sections Displayed Together on Same Screen (صورة 1) */}
                <form onSubmit={handleSubmit} className="space-y-8">
                    {SECTIONS_META.map((sec) => {
                        const secQuestions = questions.filter((q) => q.category === sec.key);
                        if (secQuestions.length === 0) return null;

                        return (
                            <div key={sec.key} className="space-y-4">
                                <div className="bg-gradient-to-r from-sakina-700 to-sakina-600 text-white px-6 py-3 rounded-full text-center font-extrabold text-sm sm:text-base shadow-sm">
                                    {sec.title}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {secQuestions.map((q) => {
                                        globalIdx++;
                                        const selected = data.answers[q.id];
                                        return (
                                            <div
                                                key={q.id}
                                                className={`bg-white rounded-2xl p-5 border transition shadow-sm flex flex-col justify-between ${
                                                    selected !== undefined
                                                        ? 'border-sakina-300 bg-sakina-50/25'
                                                        : 'border-cream-200'
                                                }`}
                                            >
                                                <div>
                                                    <div className="flex items-center justify-between gap-2 mb-2.5">
                                                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${sec.badge}`}>
                                                            {q.category_label}
                                                        </span>
                                                        <span className="text-xs font-bold text-gray-400">
                                                            {globalIdx} من {totalCount}
                                                        </span>
                                                    </div>

                                                    <p className="font-bold text-sakina-900 text-sm sm:text-base mb-4 leading-relaxed">
                                                        {globalIdx}. {q.question_text}
                                                    </p>
                                                </div>

                                                <div className="grid grid-cols-2 gap-2">
                                                    {OPTIONS.map((opt) => {
                                                        const active = selected === opt.value;
                                                        return (
                                                            <button
                                                                type="button"
                                                                key={opt.value}
                                                                onClick={() => selectAnswer(q.id, opt.value)}
                                                                className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition flex items-center justify-between ${
                                                                    active
                                                                        ? 'bg-sakina-700 text-white border-sakina-700 shadow-sm'
                                                                        : 'bg-cream-50/70 text-gray-700 border-cream-200 hover:bg-sakina-50 hover:border-sakina-300'
                                                                }`}
                                                            >
                                                                <span>{opt.label}</span>
                                                                <span
                                                                    className={`text-[11px] px-1.5 py-0.5 rounded-md ${
                                                                        active
                                                                            ? 'bg-white/20 text-white'
                                                                            : 'bg-cream-200/70 text-gray-500'
                                                                    }`}
                                                                >
                                                                    {opt.sub}
                                                                </span>
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}

                    <div className="pt-4 text-center space-y-2">
                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full sm:w-auto sm:min-w-[340px] px-10 py-4 rounded-2xl bg-sakina-700 text-white font-extrabold text-lg hover:bg-sakina-600 shadow-lg shadow-sakina-700/20 transition disabled:opacity-50"
                        >
                            {processing ? 'جاري تحليل النتيجة...' : '✨ إظهار النتيجة والتوصيات'}
                        </button>
                        <p className="text-xs text-gray-500">
                            🔒 جميع الإجابات سرية تماماً • محمية وفق سياسة الخصوصية
                        </p>
                    </div>
                </form>
            </div>
        </SakinaLayout>
    );
}
