import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { motion } from 'framer-motion';
import {
    ArrowLeft,
    BookOpen,
    ClipboardCheck,
    Clock,
    LogOut,
    Phone,
    Settings,
    ShieldCheck,
    Sparkles,
    Stethoscope,
    User,
    Wind,
} from 'lucide-react';
import SakinaLayout from '@/Layouts/SakinaLayout';
import BreathingModal from '@/Components/BreathingModal';
import ResponsiveModal from '@/Components/ui/ResponsiveModal';
import { getArticleImage, getSpecialistImage } from '@/Utils/media';

const fadeUp = {
    hidden: { opacity: 0, y: 18 },
    visible: (i = 0) => ({
        opacity: 1,
        y: 0,
        transition: { duration: 0.4, delay: i * 0.08, ease: 'easeOut' },
    }),
};

export default function Home({ articles = [], specialists = [] }) {
    const { auth } = usePage().props;
    const user = auth?.user;
    const [selectedArticle, setSelectedArticle] = useState(null);
    const [breathingOpen, setBreathingOpen] = useState(false);

    // إذا كان المستخدم مسجلاً كمختص أو إدارة، نخفي الواجهة العادية ونظهر بوابته الخاصة فقط
    if (user && (user.role === 'super_admin' || user.role === 'admin' || user.role === 'specialist')) {
        const isAdmin = user.role === 'admin' || user.role === 'super_admin';
        const RoleIcon = isAdmin ? Settings : Stethoscope;
        return (
            <SakinaLayout>
                <Head title={isAdmin ? 'بوابة الإدارة - منصة سكينة' : 'بوابة المستشار - منصة سكينة'} />
                <section className="relative min-h-[75vh] flex items-center justify-center py-16 px-4 overflow-hidden">
                    <img
                        src="/images/bg-watercolor.jpg"
                        alt="خلفية سكينة"
                        className="absolute inset-0 w-full h-full object-cover opacity-50"
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="relative z-10 max-w-xl w-full glass-panel rounded-3xl p-8 sm:p-10 shadow-glass text-center space-y-5"
                    >
                        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-sakina-100 to-sakina-50 text-sakina-800 flex items-center justify-center mx-auto shadow-sm">
                            <RoleIcon className="w-9 h-9 text-sakina-700" strokeWidth={1.6} />
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-sakina-900">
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
                                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-gradient-to-r from-sakina-700 to-sakina-600 text-white font-bold text-sm hover:opacity-95 transition shadow-md"
                            >
                                <RoleIcon className="w-4 h-4" />
                                <span>{isAdmin ? 'الانتقال إلى لوحة الإدارة' : 'الانتقال إلى لوحة المستشار'}</span>
                            </Link>
                            <Link
                                href={route('logout')}
                                method="post"
                                as="button"
                                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 font-bold text-sm hover:bg-rose-100 transition"
                            >
                                <LogOut className="w-4 h-4" />
                                <span>تسجيل الخروج</span>
                            </Link>
                        </div>
                    </motion.div>
                </section>
            </SakinaLayout>
        );
    }

    return (
        <SakinaLayout>
            <Head title="الرئيسية - منصة سكينة" />

            {/* 1. Desktop Hero (بدون إطار أبيض داخلي — 5 أزرار متناسقة فوق الصورة بين الرجل والمرأة) */}
            <section className="hidden lg:flex relative overflow-hidden border-b border-cream-200 min-h-[600px] items-center justify-center px-6 py-12">
                <img
                    src="/images/hero-couple.jpg"
                    alt="راحتك النفسية تبدأ هنا"
                    className="absolute inset-0 w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-cream-50/45 via-cream-50/15 to-cream-50/35" />

                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={fadeUp}
                    className="relative z-10 max-w-lg mx-auto text-center space-y-5"
                >
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sakina-100/90 text-sakina-800 text-xs font-bold border border-sakina-200/80 shadow-xs">
                        <Sparkles className="w-3.5 h-3.5 text-sakina-600" />
                        <span>مساحتك الرقمية الآمنة للدعم النفسي</span>
                    </div>

                    <h1 className="text-4xl xl:text-5xl font-extrabold text-sakina-900 leading-tight drop-shadow-[0_1px_1px_rgba(255,255,255,0.9)]">
                        راحتك النفسية تبدأ هنا
                    </h1>

                    <p className="text-base text-sakina-900 font-semibold leading-relaxed max-w-md mx-auto drop-shadow-[0_1px_2px_rgba(255,255,255,0.95)]">
                        تقييم أولي متخصص لـ 6 حالات نفسية، مقالات توعوية، ودعم يومي بكل سرية وخصوصية.
                    </p>

                    <div className="flex flex-wrap justify-center gap-2.5 pt-1">
                        <Link
                            href={route('assessment.index')}
                            className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full bg-gradient-to-r from-sakina-700 to-sakina-600 text-white font-bold text-sm hover:opacity-95 shadow-md transition active:scale-[0.98]"
                        >
                            <ClipboardCheck className="w-4 h-4" />
                            <span>ابدأ التقييم</span>
                        </Link>
                        <Link
                            href={route('specialists.directory')}
                            className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full bg-white/95 text-sakina-800 border border-sakina-200 font-bold text-sm hover:bg-sakina-50 shadow-xs transition"
                        >
                            <Stethoscope className="w-4 h-4 text-sakina-600" />
                            <span>المختصين</span>
                        </Link>
                        <button
                            type="button"
                            onClick={() => setBreathingOpen(true)}
                            className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full bg-sakina-50/95 text-sakina-800 border border-sakina-200 font-bold text-sm hover:bg-sakina-100 shadow-xs transition active:scale-[0.98]"
                        >
                            <Wind className="w-4 h-4 text-sakina-600" />
                            <span>تمرين تنفس</span>
                        </button>
                    </div>

                    <div className="pt-1 flex justify-center gap-2.5">
                        {user ? (
                            <Link
                                href={route('dashboard')}
                                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-sakina-800/95 text-white text-xs font-bold shadow-sm hover:bg-sakina-700 transition"
                            >
                                <User className="w-3.5 h-3.5" />
                                <span>ملفي الشخصي</span>
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href={route('login')}
                                    className="px-6 py-2.5 rounded-full bg-sakina-800/95 text-white text-xs font-bold shadow-sm hover:bg-sakina-700 transition"
                                >
                                    تسجيل الدخول
                                </Link>
                                <Link
                                    href={route('register')}
                                    className="px-6 py-2.5 rounded-full bg-white/95 text-sakina-800 border border-sakina-200 text-xs font-bold shadow-sm hover:bg-sakina-50 transition"
                                >
                                    إنشاء حساب
                                </Link>
                            </>
                        )}
                    </div>

                    <div className="pt-2 flex justify-center gap-5 text-xs font-bold text-sakina-900">
                        <span className="inline-flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5 text-sakina-700" /> مختصون مرخصون
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5 text-sakina-700" /> سرية تامة 100%
                        </span>
                    </div>
                </motion.div>
            </section>

            {/* 2. Mobile / Tablet Hero (نفس الشكل النظيف بـ 5 أزرار بدون إطار أبيض داخلي) */}
            <section className="lg:hidden relative overflow-hidden border-b border-cream-200 min-h-[560px] flex items-start justify-center pt-8 pb-44 px-4">
                <img
                    src="/images/hero-couple-mobile.jpg"
                    alt="راحتك النفسية تبدأ هنا"
                    className="absolute inset-0 w-full h-full object-cover object-bottom"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-cream-50/75 via-cream-50/30 to-transparent" />

                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={fadeUp}
                    className="relative z-10 max-w-md w-full text-center space-y-4"
                >
                    <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-sakina-100/90 text-sakina-800 text-xs font-bold border border-sakina-200/80 shadow-xs">
                        <Sparkles className="w-3.5 h-3.5 text-sakina-600" />
                        <span>مساحتك الرقمية الآمنة للدعم النفسي</span>
                    </div>

                    <h1 className="text-3xl font-extrabold text-sakina-900 leading-tight drop-shadow-[0_1px_1px_rgba(255,255,255,0.9)]">
                        راحتك النفسية تبدأ هنا
                    </h1>

                    <p className="text-sm text-sakina-900 font-semibold leading-relaxed drop-shadow-[0_1px_2px_rgba(255,255,255,0.95)]">
                        تقييم أولي متخصص لـ 6 حالات نفسية، مقالات توعوية، ودعم يومي بكل سرية وخصوصية.
                    </p>

                    <div className="flex flex-wrap justify-center gap-2.5 pt-1">
                        <Link
                            href={route('assessment.index')}
                            className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full bg-gradient-to-r from-sakina-700 to-sakina-600 text-white font-bold text-sm shadow-md active:scale-[0.98]"
                        >
                            <ClipboardCheck className="w-4 h-4" />
                            <span>ابدأ التقييم</span>
                        </Link>
                        <Link
                            href={route('specialists.directory')}
                            className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full bg-white/95 text-sakina-800 border border-sakina-200 font-bold text-sm shadow-xs"
                        >
                            <Stethoscope className="w-4 h-4 text-sakina-600" />
                            <span>المختصين</span>
                        </Link>
                        <button
                            type="button"
                            onClick={() => setBreathingOpen(true)}
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-sakina-50/95 text-sakina-800 border border-sakina-200 font-bold text-xs shadow-xs"
                        >
                            <Wind className="w-3.5 h-3.5 text-sakina-600" />
                            <span>تمرين تنفس</span>
                        </button>
                    </div>

                    <div className="pt-1 flex justify-center gap-2">
                        {user ? (
                            <Link
                                href={route('dashboard')}
                                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-sakina-800/95 text-white text-xs font-bold shadow-sm"
                            >
                                <User className="w-3.5 h-3.5" />
                                <span>ملفي الشخصي</span>
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href={route('login')}
                                    className="px-4 py-2 rounded-full bg-sakina-800/95 text-white text-xs font-bold shadow-sm"
                                >
                                    تسجيل الدخول
                                </Link>
                                <Link
                                    href={route('register')}
                                    className="px-4 py-2 rounded-full bg-white/95 text-sakina-800 border border-sakina-200 text-xs font-bold shadow-sm"
                                >
                                    إنشاء حساب
                                </Link>
                            </>
                        )}
                    </div>
                </motion.div>
            </section>

            {/* How Sakina Works (3 Steps) */}
            <section className="py-14 bg-gradient-to-b from-sakina-50/70 to-cream-50 border-b border-cream-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-10">
                        <span className="inline-block px-3.5 py-1 rounded-full bg-sakina-100 text-sakina-700 text-xs font-bold mb-2">
                            رحلتك بخطوات واضحة
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-sakina-900">
                            كيف تعمل منصة سكينة؟
                        </h2>
                        <p className="text-sm sm:text-base text-gray-600 mt-1">
                            ثلاث خطوات بسيطة للبدء في رحلتك نحو الهدوء والاتزان النفسي
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {[
                            {
                                num: '1',
                                icon: ClipboardCheck,
                                title: 'أجب على التقييم',
                                desc: 'أجب عن الأسئلة العامة ثم اختر الحالة النفسية المناسبة لتقييم دقيق ومريح في دقائق.',
                            },
                            {
                                num: '2',
                                icon: Sparkles,
                                title: 'احصل على رؤى وصفية',
                                desc: 'يحلل النظام أعراضك وتأثيرها اليومي بصورة مستقلة مع إمكانية طباعة التقرير PDF.',
                            },
                            {
                                num: '3',
                                icon: Stethoscope,
                                title: 'تواصل مع مختص',
                                desc: 'اختر المستشار أو المستشارة المناسبة من الدليل المعتمد واتصل مباشرة بكل سرية.',
                            },
                        ].map((step, i) => {
                            const StepIcon = step.icon;
                            return (
                                <motion.div
                                    key={step.num}
                                    initial="hidden"
                                    whileInView="visible"
                                    viewport={{ once: true, amount: 0.2 }}
                                    custom={i}
                                    variants={fadeUp}
                                    className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft relative hover:border-sakina-200 transition"
                                >
                                    <span className="absolute top-5 left-5 w-8 h-8 rounded-full bg-gradient-to-br from-sakina-700 to-sakina-600 text-white text-xs font-extrabold flex items-center justify-center shadow-xs">
                                        {step.num}
                                    </span>
                                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sakina-50 to-sakina-100 text-sakina-700 flex items-center justify-center mb-4">
                                        <StepIcon className="w-6 h-6 text-sakina-700" strokeWidth={1.65} />
                                    </div>
                                    <h3 className="text-lg font-bold text-sakina-900 mb-2">{step.title}</h3>
                                    <p className="text-sm text-gray-600 leading-relaxed">{step.desc}</p>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Educational Articles Section */}
            <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                    <div>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-sakina-900 flex items-center gap-2.5">
                            <BookOpen className="w-7 h-7 text-sakina-600" strokeWidth={1.75} />
                            <span>المقالات التوعوية</span>
                        </h2>
                        <p className="text-sm text-gray-600 mt-1">
                            محتوى إرشادي هادئ يساعدك على فهم مشاعرك والتعامل مع الضغوط اليومية
                        </p>
                    </div>
                    <Link
                        href={route('articles.index')}
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-sakina-700 hover:text-sakina-700 transition"
                    >
                        <span>عرض جميع المقالات</span>
                        <ArrowLeft className="w-4 h-4" />
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                    {articles.map((article, idx) => {
                        const img = getArticleImage(article.category, idx, article.cover_image);
                        return (
                            <motion.div
                                key={article.id}
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true, amount: 0.15 }}
                                custom={idx}
                                variants={fadeUp}
                                whileHover={{ y: -4 }}
                                onClick={() => setSelectedArticle({ ...article, img })}
                                className="cursor-pointer bg-white rounded-3xl p-4 border border-cream-200 shadow-soft hover:border-sakina-300 transition flex flex-col justify-between"
                            >
                                <div>
                                    <div className="flex items-center justify-between text-xs mb-2.5">
                                        <span className="px-2.5 py-1 rounded-full bg-sakina-50 text-sakina-700 font-bold border border-sakina-100">
                                            {article.category}
                                        </span>
                                        <span className="inline-flex items-center gap-1 text-gray-400">
                                            <Clock className="w-3 h-3" /> {article.reading_time} دقائق
                                        </span>
                                    </div>
                                    <img
                                        src={img}
                                        alt={article.title}
                                        className="w-full h-36 object-cover rounded-2xl mb-3 border border-cream-200"
                                    />
                                    <h3 className="font-bold text-sakina-900 text-base mb-1.5 leading-snug">
                                        {article.title}
                                    </h3>
                                    <p className="text-xs text-gray-600 leading-relaxed line-clamp-3">
                                        {article.summary}
                                    </p>
                                </div>
                                <div className="mt-4 pt-3 border-t border-cream-100 flex items-center justify-between text-xs">
                                    <span className="text-gray-500">{article.author?.name}</span>
                                    <span className="font-bold text-sakina-700">اقرأ المزيد</span>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </section>

            {/* Recommended Specialists Section */}
            <section className="py-14 bg-gradient-to-b from-cream-100/70 to-sakina-50/40 border-t border-cream-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                        <div>
                            <h2 className="text-2xl sm:text-3xl font-extrabold text-sakina-900 flex items-center gap-2.5">
                                <Stethoscope className="w-7 h-7 text-sakina-700" strokeWidth={1.75} />
                                <span>المختصون الموصى بهم</span>
                            </h2>
                            <p className="text-sm text-gray-600 mt-1">
                                جميع البيانات والسير الذاتية موثقة ومعتمدة من إدارة منصة سكينة
                            </p>
                        </div>
                        <Link
                            href={route('specialists.directory')}
                            className="px-6 py-2.5 rounded-full bg-gradient-to-r from-sakina-700 to-sakina-600 text-white text-sm font-bold hover:opacity-95 transition shadow-sm"
                        >
                            دليل المستشارين الكامل
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {specialists.map((sp, idx) => (
                            <motion.div
                                key={sp.id}
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true, amount: 0.15 }}
                                custom={idx}
                                variants={fadeUp}
                                whileHover={{ y: -4 }}
                                className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft hover:border-sakina-200 text-center flex flex-col justify-between transition"
                            >
                                <div>
                                    <img
                                        src={getSpecialistImage(sp.user?.name, idx, sp.avatar)}
                                        alt={sp.user?.name}
                                        className="w-24 h-24 rounded-full object-cover mx-auto mb-3 border-2 border-sakina-200 shadow-sm"
                                    />
                                    <h3 className="font-extrabold text-sakina-900 text-lg">
                                        {sp.user?.name}
                                    </h3>
                                    <p className="text-xs font-bold text-sakina-700 mb-3">
                                        {sp.specialty}
                                    </p>
                                    <p className="text-xs text-gray-600 leading-relaxed mb-4">
                                        {sp.bio}
                                    </p>
                                </div>

                                <div className="pt-4 border-t border-cream-200 flex items-center justify-between gap-2">
                                    <span className="text-xs font-semibold text-gray-500">
                                        خبرة {sp.experience_years} سنوات
                                    </span>
                                    <Link
                                        href={route('assessment.index')}
                                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sakina-700 text-white text-xs font-bold hover:bg-sakina-600 transition"
                                    >
                                        <span>ابدأ التقييم للتواصل</span>
                                    </Link>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Responsive Article Reader (Drawer on Mobile, Glass Modal on Desktop) */}
            <ResponsiveModal
                open={Boolean(selectedArticle)}
                onClose={() => setSelectedArticle(null)}
                badge={
                    selectedArticle && (
                        <span className="px-3 py-1 rounded-full bg-sakina-50 text-sakina-700 border border-sakina-200 text-xs font-bold">
                            {selectedArticle.category}
                        </span>
                    )
                }
                title={selectedArticle?.title}
                subtitle={
                    selectedArticle &&
                    `بقلم: ${selectedArticle.author?.name} • وقت القراءة: ${selectedArticle.reading_time} دقائق`
                }
            >
                {selectedArticle && (
                    <div className="space-y-4">
                        {selectedArticle.img && (
                            <img
                                src={selectedArticle.img}
                                alt={selectedArticle.title}
                                className="w-full h-52 object-cover rounded-2xl border border-cream-200"
                            />
                        )}
                        <div className="prose prose-sm max-w-none text-gray-700 leading-loose whitespace-pre-line border-t border-cream-200 pt-4">
                            {selectedArticle.content}
                        </div>
                    </div>
                )}
            </ResponsiveModal>

            <BreathingModal isOpen={breathingOpen} onClose={() => setBreathingOpen(false)} />
        </SakinaLayout>
    );
}
