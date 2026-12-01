import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import SpecialistLayout from '@/Layouts/SpecialistLayout';

const STATUS_BADGES = {
    approved: { label: 'منشور ✓', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    pending: { label: 'قيد المراجعة ⏳', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
    rejected: { label: 'مرفوض ✕', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
};

const REQ_STATUS = {
    pending: { label: 'طلب جديد ⏳', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
    contacted: { label: 'تم التواصل 📞', cls: 'bg-sky-50 text-sky-800 border-sky-200' },
    completed: { label: 'مكتمل ✓', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    cancelled: { label: 'ملغي ✕', cls: 'bg-gray-100 text-gray-500 border-gray-200' },
};

export default function SpecialistDashboard({
    specialistProfile,
    articles = [],
    consultationRequests = [],
}) {
    const { auth } = usePage().props;
    const user = auth.user;
    const [activeTab, setActiveTab] = useState('articles');

    const navItems = [
        { id: 'articles', label: '✍️ المقالات التوعوية', badge: 0 },
        { id: 'profile', label: '👨‍⚕️ ملفي المهني', badge: 0 },
    ];

    const profileForm = useForm({
        title: specialistProfile?.title || '',
        specialty: specialistProfile?.specialty || '',
        experience_years: specialistProfile?.experience_years || 1,
        bio: specialistProfile?.bio || '',
        certificates: specialistProfile?.certificates || '',
        contact_phone: specialistProfile?.contact_phone || '',
    });

    const articleForm = useForm({
        title: '',
        category: 'القلق والتوتر',
        summary: '',
        content: '',
        reading_time: 3,
    });

    const submitProfile = (e) => {
        e.preventDefault();
        profileForm.post(route('specialist.profile.update'));
    };

    const submitArticle = (e) => {
        e.preventDefault();
        articleForm.post(route('specialist.articles.store'), {
            onSuccess: () => articleForm.reset(),
        });
    };

    return (
        <SpecialistLayout activeTab={activeTab} setActiveTab={setActiveTab} navItems={navItems}>
            <Head title="بوابة المستشار النفسي - منصة سكينة" />

            <div className="max-w-5xl mx-auto space-y-6">
                {/* Approval Banner */}
                <div className="bg-white rounded-2xl p-5 border border-sakina-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-xl font-extrabold text-sakina-900">
                            مرحباً، {user.name}
                        </h1>
                        <p className="text-xs text-gray-500 mt-0.5">
                            {specialistProfile?.specialty} • خبرة {specialistProfile?.experience_years} سنوات
                        </p>
                    </div>
                    {specialistProfile?.is_approved ? (
                        <span className="px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold w-fit">
                            ✓ معتمد في دليل المستشارين
                        </span>
                    ) : (
                        <span className="px-4 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold w-fit">
                            ⏳ حسابك قيد الاعتماد من الإدارة
                        </span>
                    )}
                </div>

                {/* Tab 1: Articles */}
                {activeTab === 'articles' && (
                    <div className="space-y-6">
                        <div className="bg-white rounded-3xl p-6 border border-sakina-100 shadow-sm">
                            <h2 className="text-lg font-extrabold text-sakina-800 mb-1">
                                ✍️ نشر مقال توعوي وإرشادي جديد
                            </h2>
                            <p className="text-xs text-gray-500 mb-4">
                                يخضع المقال لمراجعة الإدارة قبل نشره للزوار والمستفيدين
                            </p>

                            <form onSubmit={submitArticle} className="space-y-3.5">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1">عنوان المقال</label>
                                    <input
                                        type="text"
                                        value={articleForm.data.title}
                                        onChange={(e) => articleForm.setData('title', e.target.value)}
                                        placeholder="مثال: كيف تتعامل مع ضغوط الاختبارات؟"
                                        className="w-full rounded-xl border-gray-300 text-sm"
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-700 mb-1">التصنيف</label>
                                        <select
                                            value={articleForm.data.category}
                                            onChange={(e) => articleForm.setData('category', e.target.value)}
                                            className="w-full rounded-xl border-gray-300 text-sm"
                                        >
                                            <option value="القلق والتوتر">القلق والتوتر</option>
                                            <option value="الضغوط والاحتراق">الضغوط والاحتراق</option>
                                            <option value="النوم والهدوء">النوم والهدوء</option>
                                            <option value="الصحة النفسية">الصحة النفسية</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-700 mb-1">وقت القراءة (دقائق)</label>
                                        <input
                                            type="number"
                                            min="1"
                                            max="30"
                                            value={articleForm.data.reading_time}
                                            onChange={(e) => articleForm.setData('reading_time', e.target.value)}
                                            className="w-full rounded-xl border-gray-300 text-sm"
                                            required
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1">ملخص قصير</label>
                                    <input
                                        type="text"
                                        value={articleForm.data.summary}
                                        onChange={(e) => articleForm.setData('summary', e.target.value)}
                                        className="w-full rounded-xl border-gray-300 text-sm"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1">نص المقال</label>
                                    <textarea
                                        rows="4"
                                        value={articleForm.data.content}
                                        onChange={(e) => articleForm.setData('content', e.target.value)}
                                        className="w-full rounded-xl border-gray-300 text-sm"
                                        required
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={articleForm.processing}
                                    className="px-6 py-2.5 rounded-xl bg-sakina-700 text-white text-sm font-bold hover:bg-sakina-600 transition"
                                >
                                    إرسال المقال للمراجعة
                                </button>
                            </form>
                        </div>

                        <div className="bg-white rounded-3xl p-6 border border-sakina-100 shadow-sm">
                            <h3 className="text-base font-extrabold text-sakina-800 mb-4">
                                📚 مقالاتي المرسلة ({articles.length})
                            </h3>
                            <div className="space-y-3">
                                {articles.map((art) => {
                                    const st = STATUS_BADGES[art.status] || STATUS_BADGES.pending;
                                    return (
                                        <div
                                            key={art.id}
                                            className="p-3.5 rounded-2xl border border-gray-200 flex items-center justify-between gap-3"
                                        >
                                            <div>
                                                <h4 className="font-bold text-sm text-sakina-900">{art.title}</h4>
                                                <p className="text-xs text-gray-500 mt-0.5">{art.category}</p>
                                            </div>
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold border shrink-0 ${st.cls}`}>
                                                {st.label}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                )}

                {/* Tab 3: Professional Profile */}
                {activeTab === 'profile' && (
                    <div className="bg-white rounded-3xl p-6 border border-sakina-100 shadow-sm">
                        <h2 className="text-lg font-extrabold text-sakina-800 mb-4">
                            👨‍⚕️ بياناتي المهنية في الدليل
                        </h2>
                        <form onSubmit={submitProfile} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1">اللقب العلمي</label>
                                    <input
                                        type="text"
                                        value={profileForm.data.title}
                                        onChange={(e) => profileForm.setData('title', e.target.value)}
                                        className="w-full rounded-xl border-gray-300 text-sm"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1">التخصص</label>
                                    <input
                                        type="text"
                                        value={profileForm.data.specialty}
                                        onChange={(e) => profileForm.setData('specialty', e.target.value)}
                                        className="w-full rounded-xl border-gray-300 text-sm"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1">سنوات الخبرة</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={profileForm.data.experience_years}
                                        onChange={(e) => profileForm.setData('experience_years', e.target.value)}
                                        className="w-full rounded-xl border-gray-300 text-sm"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1">رقم التواصل المباشر</label>
                                    <input
                                        type="text"
                                        value={profileForm.data.contact_phone}
                                        onChange={(e) => profileForm.setData('contact_phone', e.target.value)}
                                        className="w-full rounded-xl border-gray-300 text-sm"
                                        required
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1">النبذة التعريفية</label>
                                <textarea
                                    rows="3"
                                    value={profileForm.data.bio}
                                    onChange={(e) => profileForm.setData('bio', e.target.value)}
                                    className="w-full rounded-xl border-gray-300 text-sm"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1">الشهادات والاعتمادات</label>
                                <input
                                    type="text"
                                    value={profileForm.data.certificates}
                                    onChange={(e) => profileForm.setData('certificates', e.target.value)}
                                    className="w-full rounded-xl border-gray-300 text-sm"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={profileForm.processing}
                                className="px-6 py-3 rounded-xl bg-sakina-700 text-white text-sm font-bold hover:bg-sakina-600 transition"
                            >
                                حفظ التحديثات
                            </button>
                        </form>
                    </div>
                )}
            </div>
        </SpecialistLayout>
    );
}
