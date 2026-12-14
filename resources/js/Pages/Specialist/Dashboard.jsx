import { Head, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, CheckCircle2, Clock, FilePlus2, PenLine, UserCheck, XCircle } from 'lucide-react';
import SpecialistLayout from '@/Layouts/SpecialistLayout';
import EmptyState from '@/Components/ui/EmptyState';
import { getSpecialistImage } from '@/Utils/media';

const STATUS_BADGES = {
    approved: { label: 'منشور', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle2 },
    pending: { label: 'قيد المراجعة', cls: 'bg-amber-50 text-amber-800 border-amber-200', icon: Clock },
    rejected: { label: 'مرفوض', cls: 'bg-rose-50 text-rose-700 border-rose-200', icon: XCircle },
};

export default function SpecialistDashboard({ specialistProfile, articles = [] }) {
    const { auth } = usePage().props;
    const user = auth.user;
    const [activeTab, setActiveTab] = useState('articles');

    const navItems = [
        { id: 'articles', label: 'المقالات التوعوية', badge: 0, icon: BookOpen },
        { id: 'profile', label: 'ملفي المهني', badge: 0, icon: UserCheck },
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
                <div className="bg-white rounded-3xl p-5 border border-cream-200 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <img
                            src={getSpecialistImage(user.name)}
                            alt={user.name}
                            className="w-14 h-14 rounded-2xl object-cover border-2 border-lavender-200 shadow-xs"
                        />
                        <div>
                            <h1 className="text-xl font-extrabold text-sakina-900">
                                مرحباً، {user.name}
                            </h1>
                            <p className="text-xs text-gray-500 mt-0.5">
                                {specialistProfile?.specialty} • خبرة {specialistProfile?.experience_years} سنوات
                            </p>
                        </div>
                    </div>
                    {specialistProfile?.is_approved ? (
                        <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold w-fit">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>معتمد في دليل المستشارين</span>
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold w-fit">
                            <Clock className="w-3.5 h-3.5" />
                            <span>حسابك قيد الاعتماد من الإدارة</span>
                        </span>
                    )}
                </div>

                {/* Tab 1: Articles */}
                {activeTab === 'articles' && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-6"
                    >
                        <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft">
                            <h2 className="text-lg font-extrabold text-sakina-900 mb-1 flex items-center gap-2">
                                <FilePlus2 className="w-5 h-5 text-lavender-600" />
                                <span>نشر مقال توعوي وإرشادي جديد</span>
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
                                        className="w-full rounded-xl border-cream-300 text-sm focus:border-lavender-500 focus:ring-lavender-500"
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-700 mb-1">التصنيف</label>
                                        <select
                                            value={articleForm.data.category}
                                            onChange={(e) => articleForm.setData('category', e.target.value)}
                                            className="w-full rounded-xl border-cream-300 text-sm focus:border-lavender-500 focus:ring-lavender-500"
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
                                            className="w-full rounded-xl border-cream-300 text-sm focus:border-lavender-500 focus:ring-lavender-500"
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
                                        className="w-full rounded-xl border-cream-300 text-sm focus:border-lavender-500 focus:ring-lavender-500"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1">نص المقال</label>
                                    <textarea
                                        rows="4"
                                        value={articleForm.data.content}
                                        onChange={(e) => articleForm.setData('content', e.target.value)}
                                        className="w-full rounded-xl border-cream-300 text-sm focus:border-lavender-500 focus:ring-lavender-500"
                                        required
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={articleForm.processing}
                                    className="px-6 py-2.5 rounded-full bg-gradient-to-r from-sakina-700 to-lavender-700 text-white text-sm font-bold hover:opacity-95 transition shadow-sm"
                                >
                                    إرسال المقال للمراجعة
                                </button>
                            </form>
                        </div>

                        <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft">
                            <h3 className="text-base font-extrabold text-sakina-900 mb-4 flex items-center gap-2">
                                <BookOpen className="w-4 h-4 text-lavender-600" />
                                <span>مقالاتي المرسلة ({articles.length})</span>
                            </h3>
                            {articles.length === 0 ? (
                                <EmptyState
                                    icon={PenLine}
                                    title="لم ترسل أي مقالات بعد"
                                    description="شارك خبرتك العلمية بكتابة مقال توعوي هادئ لمساعدة المستفيدين."
                                />
                            ) : (
                                <div className="space-y-3">
                                    {articles.map((art) => {
                                        const st = STATUS_BADGES[art.status] || STATUS_BADGES.pending;
                                        const StIcon = st.icon;
                                        return (
                                            <div
                                                key={art.id}
                                                className="p-3.5 rounded-2xl border border-cream-200 flex items-center justify-between gap-3"
                                            >
                                                <div>
                                                    <h4 className="font-bold text-sm text-sakina-900">{art.title}</h4>
                                                    <p className="text-xs text-gray-500 mt-0.5">{art.category}</p>
                                                </div>
                                                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border shrink-0 ${st.cls}`}>
                                                    <StIcon className="w-3.5 h-3.5" />
                                                    <span>{st.label}</span>
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}

                {/* Tab 2: Professional Profile */}
                {activeTab === 'profile' && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft"
                    >
                        <h2 className="text-lg font-extrabold text-sakina-900 mb-4 flex items-center gap-2">
                            <UserCheck className="w-5 h-5 text-lavender-600" />
                            <span>بياناتي المهنية في الدليل</span>
                        </h2>
                        <form onSubmit={submitProfile} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1">اللقب العلمي</label>
                                    <input
                                        type="text"
                                        value={profileForm.data.title}
                                        onChange={(e) => profileForm.setData('title', e.target.value)}
                                        className="w-full rounded-xl border-cream-300 text-sm focus:border-lavender-500 focus:ring-lavender-500"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1">التخصص</label>
                                    <input
                                        type="text"
                                        value={profileForm.data.specialty}
                                        onChange={(e) => profileForm.setData('specialty', e.target.value)}
                                        className="w-full rounded-xl border-cream-300 text-sm focus:border-lavender-500 focus:ring-lavender-500"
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
                                        className="w-full rounded-xl border-cream-300 text-sm focus:border-lavender-500 focus:ring-lavender-500"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1">رقم التواصل المباشر</label>
                                    <input
                                        type="text"
                                        value={profileForm.data.contact_phone}
                                        onChange={(e) => profileForm.setData('contact_phone', e.target.value)}
                                        className="w-full rounded-xl border-cream-300 text-sm focus:border-lavender-500 focus:ring-lavender-500"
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
                                    className="w-full rounded-xl border-cream-300 text-sm focus:border-lavender-500 focus:ring-lavender-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1">الشهادات والاعتمادات</label>
                                <input
                                    type="text"
                                    value={profileForm.data.certificates}
                                    onChange={(e) => profileForm.setData('certificates', e.target.value)}
                                    className="w-full rounded-xl border-cream-300 text-sm focus:border-lavender-500 focus:ring-lavender-500"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={profileForm.processing}
                                className="px-6 py-3 rounded-full bg-gradient-to-r from-sakina-700 to-lavender-700 text-white text-sm font-bold hover:opacity-95 transition shadow-sm"
                            >
                                حفظ التحديثات
                            </button>
                        </form>
                    </motion.div>
                )}
            </div>
        </SpecialistLayout>
    );
}
