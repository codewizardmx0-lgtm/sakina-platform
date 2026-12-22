import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Award, Lock, Phone, Search, ShieldCheck, Stethoscope } from 'lucide-react';
import SakinaLayout from '@/Layouts/SakinaLayout';
import EmptyState from '@/Components/ui/EmptyState';
import { getSpecialistImage } from '@/Utils/media';

export default function SpecialistsDirectory({
    specialists = [],
    filters = {},
    canViewContacts = false,
    isLoggedIn = false,
}) {
    const [search, setSearch] = useState(filters.search || '');

    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route('specialists.directory'), { search }, { preserveState: true });
    };

    const handleBack = () => {
        if (window.history.length > 1) {
            window.history.back();
        } else {
            router.visit(route('home'));
        }
    };

    return (
        <SakinaLayout>
            <Head title="دليل المستشارين النفسيين - منصة سكينة" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="flex justify-start mb-4">
                    <button
                        type="button"
                        onClick={handleBack}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-cream-200 text-xs font-bold text-sakina-800 hover:bg-sakina-50 transition"
                    >
                        <ArrowRight className="w-3.5 h-3.5" />
                        <span>رجوع للواجهة السابقة</span>
                    </button>
                </div>

                <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-sakina-50 text-sakina-800 border border-sakina-200 text-xs font-bold">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>جميع البيانات والسير الذاتية موثقة من قبل الإدارة</span>
                    </div>
                    <h1 className="text-3xl font-extrabold text-sakina-900">
                        دليل المستشارين والأخصائيين النفسيين
                    </h1>
                    <p className="text-sm sm:text-base text-gray-600">
                        {canViewContacts
                            ? 'اختر المختص أو المختصة المناسبة لحالتك وتواصل هاتفياً بكل يسر وسرية'
                            : 'تُعرض أرقام التواصل المباشر بعد تسجيل الدخول وإتمام التقييم النفسي وظهور حالتك'}
                    </p>
                </div>

                {/* Search Bar */}
                <form onSubmit={handleSearch} className="max-w-xl mx-auto mb-10 flex gap-2">
                    <div className="relative flex-1">
                        <Search className="w-4 h-4 text-sakina-600 absolute right-4 top-3.5" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="ابحث باسم المستشار أو التخصص (مثال: القلق، الاحتراق، الأسري)..."
                            className="w-full rounded-full border-cream-300 bg-white focus:border-sakina-600 focus:ring-sakina-600 text-sm py-3 pr-11 pl-4 shadow-soft"
                        />
                    </div>
                    <button
                        type="submit"
                        className="px-6 py-3 rounded-full bg-sakina-700 text-white text-sm font-bold hover:bg-sakina-600 transition shadow-sm"
                    >
                        بحث
                    </button>
                </form>

                {specialists.length === 0 ? (
                    <EmptyState
                        icon={Stethoscope}
                        title="لا توجد نتائج مطابقة لبحثك"
                        description="لم نجد مستشاراً مطابقاً لعبارة البحث الحالية. يمكنك عرض الدليل الكامل."
                        actionLabel="عرض جميع المختصين"
                        onAction={() => {
                            setSearch('');
                            router.get(route('specialists.directory'));
                        }}
                    />
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {specialists.map((sp, idx) => (
                            <motion.div
                                key={sp.id}
                                initial={{ opacity: 0, y: 14 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                whileHover={{ y: -4 }}
                                className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft hover:border-sakina-300 transition text-center flex flex-col justify-between"
                            >
                                <div>
                                    <img
                                        src={getSpecialistImage(sp.user?.name, idx, sp.avatar)}
                                        alt={sp.user?.name}
                                        className="w-28 h-28 rounded-full object-cover mx-auto mb-4 border-4 border-sakina-100 shadow-sm"
                                    />

                                    <div className="flex items-center justify-center gap-2 flex-wrap mb-1">
                                        <h2 className="text-lg font-extrabold text-sakina-900">
                                            {sp.user?.name}
                                        </h2>
                                        <span className="text-[11px] font-bold text-sakina-800 bg-sakina-50 px-2.5 py-0.5 rounded-full border border-sakina-200">
                                            {sp.experience_years} سنوات خبرة
                                        </span>
                                    </div>

                                    <p className="text-xs font-bold text-sakina-700 mb-3">
                                        {sp.title} • {sp.specialty}
                                    </p>

                                    <p className="text-sm text-gray-600 leading-relaxed mb-4">
                                        {sp.bio}
                                    </p>

                                    {sp.certificates && (
                                        <div className="p-3 rounded-2xl bg-sakina-50 border border-sakina-100 text-xs text-sakina-900 mb-4 flex items-start gap-2 text-right">
                                            <Award className="w-4 h-4 text-sakina-700 shrink-0 mt-0.5" />
                                            <span>
                                                <strong className="ml-1">الشهادات:</strong>
                                                {sp.certificates}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <div className="pt-4 border-t border-cream-200">
                                    {canViewContacts && sp.contact_phone ? (
                                        <a
                                            href={`tel:${sp.contact_phone}`}
                                            className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-full bg-sakina-700 text-white text-sm font-bold hover:bg-sakina-600 transition shadow-sm active:scale-[0.98]"
                                        >
                                            <Phone className="w-4 h-4" />
                                            <span>{sp.contact_phone}</span>
                                        </a>
                                    ) : (
                                        <Link
                                            href={isLoggedIn ? route('assessment.index') : route('login')}
                                            className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-full bg-sakina-50 text-sakina-800 border border-sakina-200 text-xs font-bold hover:bg-sakina-100 transition"
                                        >
                                            <Lock className="w-3.5 h-3.5" />
                                            <span>
                                                {isLoggedIn
                                                    ? 'أكمل التقييم لإظهار رقم التواصل'
                                                    : 'سجّل الدخول وأكمل التقييم لإظهار الرقم'}
                                            </span>
                                        </Link>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </SakinaLayout>
    );
}
