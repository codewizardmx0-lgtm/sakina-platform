import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import SakinaLayout from '@/Layouts/SakinaLayout';

const getSpecialistImage = (name = '', idx = 0) => {
    if (name.includes('سارة') || name.includes('ريم')) return '/images/sp-sara.jpg';
    if (name.includes('خالد')) return '/images/sp-khalid.jpg';
    if (name.includes('أحمد')) return '/images/sp-ahmad.jpg';
    const fallbacks = ['/images/sp-ahmad.jpg', '/images/sp-sara.jpg', '/images/sp-khalid.jpg'];
    return fallbacks[idx % fallbacks.length];
};

export default function SpecialistsDirectory({ specialists = [], filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');

    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route('specialists.directory'), { search }, { preserveState: true });
    };

    return (
        <SakinaLayout>
            <Head title="دليل المستشارين النفسيين - منصة سكينة" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-sakina-50 text-sakina-700 text-xs font-bold">
                        <span>🛡️</span>
                        <span>جميع البيانات والسير الذاتية موثقة من قبل الإدارة</span>
                    </div>
                    <h1 className="text-3xl font-extrabold text-sakina-800">
                        🌿 دليل المستشارين والأخصائيين النفسيين 🌿
                    </h1>
                    <p className="text-sm sm:text-base text-gray-600">
                        اختر المختص المناسب لحالتك وتواصل معه هاتفياً بكل يسر وسرية
                    </p>
                </div>

                {/* Search Bar */}
                <form onSubmit={handleSearch} className="max-w-xl mx-auto mb-10 flex gap-2">
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="ابحث باسم المستشار أو التخصص (مثال: القلق، الاحتراق، الأسري)..."
                        className="flex-1 rounded-2xl border-cream-300 bg-white focus:border-sakina-500 focus:ring-sakina-500 text-sm py-3 px-4 shadow-sm"
                    />
                    <button
                        type="submit"
                        className="px-6 py-3 rounded-2xl bg-sakina-700 text-white text-sm font-bold hover:bg-sakina-600 transition shadow-sm"
                    >
                        🔍 بحث
                    </button>
                </form>

                {specialists.length === 0 ? (
                    <div className="bg-white rounded-3xl p-10 text-center border border-cream-200 text-gray-500">
                        لا توجد نتائج مطابقة لبحثك حالياً.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {specialists.map((sp, idx) => (
                            <div
                                key={sp.id}
                                className="bg-gradient-to-b from-white to-sakina-50/40 rounded-3xl p-6 border-2 border-sakina-100 shadow-sm hover:shadow-md transition text-center flex flex-col justify-between"
                            >
                                <div>
                                    <img
                                        src={getSpecialistImage(sp.user?.name, idx)}
                                        alt={sp.user?.name}
                                        className="w-28 h-28 rounded-full object-cover mx-auto mb-4 border-4 border-sakina-100 shadow-sm"
                                    />

                                    <div className="flex items-center justify-center gap-2 flex-wrap mb-1">
                                        <h2 className="text-lg font-extrabold text-sakina-800">
                                            {sp.user?.name}
                                        </h2>
                                        <span className="text-[11px] font-bold text-sakina-700 bg-sakina-50 px-2.5 py-0.5 rounded-full border border-sakina-200">
                                            {sp.experience_years} سنوات خبرة
                                        </span>
                                    </div>

                                    <p className="text-xs font-bold text-sakina-600 mb-3">
                                        {sp.title} • {sp.specialty}
                                    </p>

                                    <p className="text-sm text-gray-600 leading-relaxed mb-4">
                                        {sp.bio}
                                    </p>

                                    {sp.certificates && (
                                        <div className="p-3 rounded-xl bg-sakina-50/70 border border-sakina-200 text-xs text-sakina-900 mb-4">
                                            <span className="font-bold">🎓 الشهادات: </span>
                                            {sp.certificates}
                                        </div>
                                    )}
                                </div>

                                <div className="pt-4 border-t border-cream-200">
                                    <a
                                        href={`tel:${sp.contact_phone}`}
                                        className="block w-full py-3 rounded-full bg-sakina-700 text-white text-center text-sm font-bold hover:bg-sakina-600 transition shadow-sm"
                                    >
                                        📞 {sp.contact_phone}
                                    </a>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </SakinaLayout>
    );
}
