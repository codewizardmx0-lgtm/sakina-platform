import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import SakinaLayout from '@/Layouts/SakinaLayout';
import BreathingModal from '@/Components/BreathingModal';

const getArticleImage = (category = '', idx = 0) => {
    if (category.includes('القلق')) return '/images/art-breathing.jpg';
    if (category.includes('الاحتراق') || category.includes('الضغوط')) return '/images/art-burnout.jpg';
    if (category.includes('النوم')) return '/images/art-sleep.jpg';
    if (category.includes('الصحة')) return '/images/art-counseling.jpg';
    const fallbacks = ['/images/art-breathing.jpg', '/images/art-burnout.jpg', '/images/art-sleep.jpg', '/images/art-counseling.jpg'];
    return fallbacks[idx % fallbacks.length];
};

const getSpecialistImage = (name = '', idx = 0) => {
    if (name.includes('سارة') || name.includes('ريم')) return '/images/sp-sara.jpg';
    if (name.includes('خالد')) return '/images/sp-khalid.jpg';
    if (name.includes('أحمد')) return '/images/sp-ahmad.jpg';
    const fallbacks = ['/images/sp-ahmad.jpg', '/images/sp-sara.jpg', '/images/sp-khalid.jpg'];
    return fallbacks[idx % fallbacks.length];
};

export default function Home({ articles = [], specialists = [], questionsCount = 14 }) {
    const { auth } = usePage().props;
    const user = auth?.user;
    const [selectedArticle, setSelectedArticle] = useState(null);
    const [breathingOpen, setBreathingOpen] = useState(false);

    // إذا كان المستخدم مسجلاً كمختص أو إدارة، نخفي الواجهة العادية ونظهر له بوابته وأزراره الخاصة فقط
    if (user && (user.role === 'admin' || user.role === 'specialist')) {
        const isAdmin = user.role === 'admin';
        return (
            <SakinaLayout>
                <Head title={isAdmin ? 'بوابة الإدارة - منصة سكينة' : 'بوابة المستشار - منصة سكينة'} />
                <section className="relative min-h-[75vh] flex items-center justify-center py-16 px-4 overflow-hidden">
                    <img
                        src="/images/hero-couple.jpg"
                        alt="خلفية سكينة"
                        className="absolute inset-0 w-full h-full object-cover opacity-35"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-cream-50/80 via-cream-50/70 to-cream-100/90" />

                    <div className="relative z-10 max-w-xl w-full bg-white/90 backdrop-blur-md rounded-3xl p-8 sm:p-10 border border-cream-200 shadow-xl text-center space-y-5">
                        <div className="w-20 h-20 rounded-full bg-sakina-100 text-sakina-700 flex items-center justify-center text-4xl mx-auto">
                            {isAdmin ? '⚙️' : '🩺'}
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-sakina-800">
                            مرحباً بك، {user.name}
                        </h1>
                        <p className="text-sm sm:text-base text-gray-600">
                            {isAdmin
                                ? 'أنت مسجل دخولك الآن بصلاحيات الإدارة المركزية لمنصة سكينة.'
                                : 'أنت مسجل دخولك الآن بصلاحيات المستشار النفسي في منصة سكينة.'}
                        </p>
                        <div className="flex flex-col sm:flex-row gap-3 pt-2 justify-center">
                            <Link
                                href={route(isAdmin ? 'admin.dashboard' : 'specialist.dashboard')}
                                className="px-8 py-3.5 rounded-2xl bg-sakina-700 text-white font-bold text-sm hover:bg-sakina-600 transition shadow-md"
                            >
                                {isAdmin ? '⚙️ الانتقال إلى لوحة الإدارة' : '🩺 الانتقال إلى لوحة المستشار'}
                            </Link>
                            <Link
                                href={route('logout')}
                                method="post"
                                as="button"
                                className="px-6 py-3.5 rounded-2xl bg-rose-50 text-rose-700 border border-rose-200 font-bold text-sm hover:bg-rose-100 transition"
                            >
                                تسجيل الخروج
                            </Link>
                        </div>
                    </div>
                </section>
            </SakinaLayout>
        );
    }

    return (
        <SakinaLayout>
            <Head title="الرئيسية - منصة سكينة" />

            {/* 1. Desktop Hero (hidden on mobile, centered text between man & woman like reference image 1) */}
            <section className="hidden lg:flex relative overflow-hidden border-b border-cream-200 min-h-[600px] items-center justify-center">
                <img
                    src="/images/hero-couple.jpg"
                    alt="راحتك النفسية تبدأ هنا"
                    className="absolute inset-0 w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-cream-50/20" />

                {/* المحتوى في المنتصف تماماً في المساحة الفارغة بين الرجل والمرأة */}
                <div className="relative z-10 max-w-xl mx-auto px-6 py-12 text-center space-y-5 bg-cream-50/65 backdrop-blur-[2px] rounded-3xl border border-white/60 shadow-sm">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sakina-100/95 text-sakina-800 text-xs font-bold">
                        <span>🌿</span>
                        <span>مساحتك الرقمية الآمنة للدعم النفسي</span>
                    </div>

                    <h1 className="text-4xl xl:text-5xl font-extrabold text-sakina-900 leading-tight">
                        راحتك النفسية تبدأ هنا
                    </h1>

                    <p className="text-base text-sakina-900 font-semibold leading-relaxed">
                        مساحة هادئة للتأمل والسلام الداخلي — تقييم أولي ({questionsCount} سؤالاً)، مقالات توعوية، ودعم يومي
                    </p>

                    <div className="flex flex-wrap justify-center gap-3 pt-1">
                        <Link
                            href={route('assessment.index')}
                            className="px-7 py-3 rounded-full bg-sakina-700 text-white font-bold text-sm hover:bg-sakina-600 shadow-md transition"
                        >
                            📝 ابدأ التقييم المجاني
                        </Link>
                        <Link
                            href={route('articles.index')}
                            className="px-6 py-3 rounded-full bg-sakina-100 text-sakina-900 border border-sakina-300 font-bold text-sm hover:bg-sakina-200 transition"
                        >
                            📖 استكشف المقالات
                        </Link>
                        <button
                            type="button"
                            onClick={() => setBreathingOpen(true)}
                            className="px-5 py-3 rounded-full bg-white/95 text-sakina-800 border border-sakina-200 font-bold text-sm hover:bg-white transition"
                        >
                            🌬️ تمرين تنفس
                        </button>
                    </div>

                    <div className="pt-2 flex justify-center gap-4 text-xs font-bold text-sakina-900">
                        <span>✓ مختصون مرخصون</span>
                        <span>✓ سرية تامة 100%</span>
                    </div>
                </div>
            </section>

            {/* 2. Mobile Hero (preserved as approved by user) */}
            <section className="lg:hidden relative overflow-hidden border-b border-cream-200 py-8">
                <img
                    src="/images/bg-watercolor.jpg"
                    alt="خلفية سكينة الهادئة"
                    className="absolute inset-0 w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-cream-50/45" />

                <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6">
                    <div className="grid grid-cols-1 gap-6 items-center">
                        <div className="space-y-4">
                            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sakina-100/90 text-sakina-800 text-xs font-bold shadow-sm">
                                <span>🌿</span>
                                <span>مساحتك الرقمية الآمنة للدعم النفسي</span>
                            </div>

                            <h1 className="text-3xl font-extrabold text-sakina-900 leading-tight">
                                راحتك النفسية تبدأ هنا...
                                <span className="block text-sakina-700 mt-1">لتهدأ وتفهم نفسك</span>
                            </h1>

                            <p className="text-sm text-gray-700 font-medium leading-relaxed">
                                منصة سكينة توفر لك تقييماً نفسياً أولياً موثوقاً من {questionsCount} سؤالاً، ومحتوى توعوياً هادئاً، واتصالاً مباشراً بمختصين معتمدين.
                            </p>

                            <div className="flex flex-wrap gap-2.5">
                                <Link
                                    href={route('assessment.index')}
                                    className="px-5 py-3 rounded-2xl bg-sakina-700 text-white font-bold text-sm hover:bg-sakina-600 shadow-md transition"
                                >
                                    📝 ابدأ التقييم المجاني
                                </Link>
                                <Link
                                    href={route('specialists.directory')}
                                    className="px-5 py-3 rounded-2xl bg-white/95 text-sakina-800 border border-sakina-200 font-bold text-sm"
                                >
                                    🩺 المختصين
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => setBreathingOpen(true)}
                                    className="px-4 py-3 rounded-2xl bg-sakina-100/95 text-sakina-900 font-bold text-xs"
                                >
                                    🌬️ تمرين تنفس
                                </button>
                            </div>
                        </div>

                        <div className="bg-white/95 backdrop-blur-md rounded-3xl p-4 shadow-xl border border-white/80 space-y-4">
                            <div className="rounded-2xl overflow-hidden border border-cream-200 bg-cream-50">
                                <img
                                    src="/images/hero-couple.jpg"
                                    alt="مساحة هادئة للتأمل والسلام الداخلي"
                                    className="w-full aspect-[16/9] object-contain"
                                />
                                <div className="bg-sakina-800/90 px-3 py-2 text-center text-white">
                                    <p className="font-bold text-xs">
                                        &ldquo;مساحة هادئة للتأمل والسلام الداخلي&rdquo;
                                    </p>
                                </div>
                            </div>

                            {user ? (
                                <Link
                                    href={route('dashboard')}
                                    className="block w-full py-3 rounded-xl bg-sakina-700 text-white text-center font-bold text-sm"
                                >
                                    الانتقال إلى ملفي الشخصي
                                </Link>
                            ) : (
                                <div className="grid grid-cols-2 gap-2.5">
                                    <Link href={route('login')} className="py-3 rounded-xl bg-sakina-700 text-white text-center font-bold text-sm">
                                        تسجيل الدخول
                                    </Link>
                                    <Link href={route('register')} className="py-3 rounded-xl bg-sakina-50 text-sakina-800 border border-sakina-200 text-center font-bold text-sm">
                                        إنشاء حساب
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* How Sakina Works (3 Steps) */}
            <section className="py-12 bg-sakina-50/70 border-b border-cream-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-10">
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-sakina-800">
                            🌿 كيف تعمل سكينة؟ 🌿
                        </h2>
                        <p className="text-sm sm:text-base text-gray-600 mt-1">
                            ثلاث خطوات بسيطة للبدء في رحلتك نحو الهدوء والاتزان النفسي
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {[
                            {
                                num: '1',
                                icon: '📋',
                                title: 'أجب على التقييم',
                                desc: 'أجب عن 14 سؤالاً علمياً مقسمة على 3 أقسام (المزاج، القلق، التعب والإجهاد) خلال 3 دقائق فقط.',
                            },
                            {
                                num: '2',
                                icon: '📊',
                                title: 'احصل على رؤى شخصية',
                                desc: 'يحتسب النظام نتيجتك آلياً ويعرض لك تفصيلاً دقيقاً مع إمكانية طباعة التقرير PDF.',
                            },
                            {
                                num: '3',
                                icon: '🩺',
                                title: 'تواصل مع مختص',
                                desc: 'اختر المستشار المناسب من الدليل المعتمد واتصل به مباشرة بكل سرية وخصوصية.',
                            },
                        ].map((step) => (
                            <div
                                key={step.num}
                                className="bg-white rounded-2xl p-6 border border-cream-200 shadow-sm relative"
                            >
                                <span className="absolute top-4 left-4 w-8 h-8 rounded-full bg-sakina-700 text-white text-sm font-bold flex items-center justify-center">
                                    {step.num}
                                </span>
                                <div className="text-3xl mb-3">{step.icon}</div>
                                <h3 className="text-lg font-bold text-sakina-800 mb-2">{step.title}</h3>
                                <p className="text-sm text-gray-600 leading-relaxed">{step.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Educational Articles Section (with Watercolor Illustrations) */}
            <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                    <div>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-sakina-800">
                            📖 المقالات التوعوية
                        </h2>
                        <p className="text-sm text-gray-600 mt-1">
                            محتوى إرشادي هادئ يساعدك على فهم مشاعرك والتعامل مع الضغوط اليومية
                        </p>
                    </div>
                    <Link
                        href={route('articles.index')}
                        className="text-sm font-bold text-sakina-700 hover:text-sakina-500 transition"
                    >
                        عرض جميع المقالات ←
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                    {articles.map((article, idx) => (
                        <div
                            key={article.id}
                            onClick={() => setSelectedArticle({ ...article, img: getArticleImage(article.category, idx) })}
                            className="cursor-pointer bg-white rounded-2xl p-4 border border-cream-200 shadow-sm hover:shadow-md hover:border-sakina-300 transition flex flex-col justify-between"
                        >
                            <div>
                                <div className="flex items-center justify-between text-xs mb-2.5">
                                    <span className="px-2.5 py-1 rounded-full bg-sakina-50 text-sakina-700 font-bold">
                                        {article.category}
                                    </span>
                                    <span className="text-gray-400">{article.reading_time} دقائق</span>
                                </div>
                                <img
                                    src={getArticleImage(article.category, idx)}
                                    alt={article.title}
                                    className="w-full h-36 object-cover rounded-xl mb-3 border border-cream-200"
                                />
                                <h3 className="font-bold text-sakina-800 text-base mb-1.5 leading-snug">
                                    {article.title}
                                </h3>
                                <p className="text-xs text-gray-600 leading-relaxed line-clamp-3">
                                    {article.summary}
                                </p>
                            </div>
                            <div className="mt-4 pt-3 border-t border-cream-100 flex items-center justify-between text-xs">
                                <span className="text-gray-500">{article.author?.name}</span>
                                <span className="font-bold text-sakina-600">اقرأ المزيد</span>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Recommended Specialists Section (صورة 3 - بطاقة المستشار النظيفة مع الصورة المائية) */}
            <section className="py-12 bg-cream-100/80 border-t border-cream-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                        <div>
                            <h2 className="text-2xl sm:text-3xl font-extrabold text-sakina-800">
                                🩺 المختصون الموصى بهم
                            </h2>
                            <p className="text-sm text-gray-600 mt-1">
                                جميع البيانات والسير الذاتية موثقة ومعتمدة من إدارة منصة سكينة
                            </p>
                        </div>
                        <Link
                            href={route('specialists.directory')}
                            className="px-5 py-2.5 rounded-xl bg-sakina-700 text-white text-sm font-bold hover:bg-sakina-600 transition"
                        >
                            دليل المستشارين الكامل
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {specialists.map((sp, idx) => (
                            <div
                                key={sp.id}
                                className="bg-gradient-to-b from-white to-sakina-50/40 rounded-3xl p-6 border border-sakina-200 shadow-sm text-center flex flex-col justify-between"
                            >
                                <div>
                                    <img
                                        src={getSpecialistImage(sp.user?.name, idx)}
                                        alt={sp.user?.name}
                                        className="w-24 h-24 rounded-full object-cover mx-auto mb-3 border-2 border-sakina-200 shadow-sm"
                                    />
                                    <h3 className="font-extrabold text-sakina-800 text-lg">
                                        {sp.user?.name}
                                    </h3>
                                    <p className="text-xs font-bold text-sakina-600 mb-3">
                                        {sp.specialty}
                                    </p>
                                    <p className="text-xs text-gray-600 leading-relaxed mb-4">
                                        {sp.bio}
                                    </p>
                                </div>

                                <div className="pt-4 border-t border-cream-200 flex items-center justify-between">
                                    <span className="text-xs font-semibold text-gray-500">
                                        خبرة {sp.experience_years} سنوات
                                    </span>
                                    <a
                                        href={`tel:${sp.contact_phone}`}
                                        className="px-4 py-2 rounded-full bg-sakina-700 text-white text-xs font-bold hover:bg-sakina-600 transition"
                                    >
                                        📞 {sp.contact_phone}
                                    </a>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Article Reader Modal */}
            {selectedArticle && (
                <div
                    className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
                    onClick={() => setSelectedArticle(null)}
                >
                    <div
                        className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 max-h-[85vh] overflow-y-auto shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-4 mb-4">
                            <div>
                                <span className="px-3 py-1 rounded-full bg-sakina-50 text-sakina-700 text-xs font-bold">
                                    {selectedArticle.category}
                                </span>
                                <h3 className="text-xl sm:text-2xl font-extrabold text-sakina-800 mt-3">
                                    {selectedArticle.title}
                                </h3>
                                <p className="text-xs text-gray-500 mt-1">
                                    بقلم: {selectedArticle.author?.name} • وقت القراءة: {selectedArticle.reading_time} دقائق
                                </p>
                            </div>
                            <button
                                onClick={() => setSelectedArticle(null)}
                                className="p-2 rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200"
                            >
                                ✕
                            </button>
                        </div>

                        {selectedArticle.img && (
                            <img
                                src={selectedArticle.img}
                                alt={selectedArticle.title}
                                className="w-full h-52 object-cover rounded-2xl mb-4 border border-cream-200"
                            />
                        )}

                        <div className="prose prose-sm max-w-none text-gray-700 leading-loose whitespace-pre-line border-t border-cream-200 pt-4">
                            {selectedArticle.content}
                        </div>

                        <div className="mt-6 pt-4 border-t border-cream-200 flex justify-end">
                            <button
                                onClick={() => setSelectedArticle(null)}
                                className="px-5 py-2 rounded-xl bg-sakina-700 text-white text-sm font-bold hover:bg-sakina-600"
                            >
                                إغلاق
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <BreathingModal isOpen={breathingOpen} onClose={() => setBreathingOpen(false)} />
        </SakinaLayout>
    );
}
