import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { motion } from 'framer-motion';
import {
    AlertCircle,
    BookOpen,
    CheckCircle2,
    Clock,
    FilePlus2,
    Lock,
    PenLine,
    Trash2,
    UserCheck,
    XCircle,
} from 'lucide-react';
import SpecialistLayout from '@/Layouts/SpecialistLayout';
import EmptyState from '@/Components/ui/EmptyState';
import ImagePicker from '@/Components/ui/ImagePicker';
import ResponsiveModal from '@/Components/ui/ResponsiveModal';
import { getArticleImage, getSpecialistImage } from '@/Utils/media';

const STATUS_BADGES = {
    approved: { label: 'منشور', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle2 },
    pending: { label: 'قيد المراجعة', cls: 'bg-amber-50 text-amber-800 border-amber-200', icon: Clock },
    rejected: { label: 'مرفوض', cls: 'bg-rose-50 text-rose-700 border-rose-200', icon: XCircle },
};

const DEFAULT_CATEGORIES = [
    'القلق والتوتر',
    'الضغوط والاحتراق',
    'النوم والهدوء',
    'الصحة النفسية',
    'الدعم المجتمعي',
    'الاكتئاب والمزاج',
    'العلاقات الأسرية',
];

export default function SpecialistDashboard({ specialistProfile, articles = [], categories = DEFAULT_CATEGORIES }) {
    const { auth } = usePage().props;
    const user = auth.user;
    const [activeTab, setActiveTab] = useState('articles');
    const [editingArticle, setEditingArticle] = useState(null);

    const navItems = [
        { id: 'articles', label: 'المقالات التوعوية', badge: articles.filter((a) => a.status === 'rejected').length, icon: BookOpen },
        { id: 'profile', label: 'ملفي المهني والصورة', badge: 0, icon: UserCheck },
    ];

    const profileForm = useForm({
        name: user.name || '',
        title: specialistProfile?.title || '',
        specialty: specialistProfile?.specialty || '',
        experience_years: specialistProfile?.experience_years || 1,
        bio: specialistProfile?.bio || '',
        certificates: specialistProfile?.certificates || '',
        contact_phone: specialistProfile?.contact_phone || '',
        avatar: specialistProfile?.avatar || user.avatar || '',
    });

    const articleForm = useForm({
        title: '',
        category: categories[0] || 'القلق والتوتر',
        summary: '',
        content: '',
        reading_time: 3,
        cover_image: '',
    });

    const editArticleForm = useForm({
        title: '',
        category: categories[0] || 'القلق والتوتر',
        summary: '',
        content: '',
        reading_time: 3,
        cover_image: '',
    });

    const submitProfile = (e) => {
        e.preventDefault();
        profileForm.post(route('specialist.profile.update'));
    };

    const submitArticle = (e) => {
        e.preventDefault();
        articleForm.post(route('specialist.articles.store'), {
            onSuccess: () => articleForm.reset('title', 'summary', 'content', 'cover_image'),
        });
    };

    const openEditArticle = (art) => {
        setEditingArticle(art);
        editArticleForm.setData({
            title: art.title || '',
            category: art.category || categories[0],
            summary: art.summary || '',
            content: art.content || '',
            reading_time: art.reading_time || 3,
            cover_image: art.cover_image || '',
        });
    };

    const submitEditArticle = (e) => {
        e.preventDefault();
        editArticleForm.put(route('specialist.articles.update', editingArticle.id), {
            onSuccess: () => setEditingArticle(null),
        });
    };

    return (
        <SpecialistLayout activeTab={activeTab} setActiveTab={setActiveTab} navItems={navItems}>
            <Head title="بوابة المستشار النفسي - منصة سكينة" />

            <div className="max-w-5xl mx-auto space-y-6">
                {/* Header & Approval Banner */}
                <div className="bg-white rounded-3xl p-5 border border-cream-200 shadow-soft space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <img
                                src={getSpecialistImage(user.name, 0, specialistProfile?.avatar || user.avatar)}
                                alt={user.name}
                                className="w-16 h-16 rounded-2xl object-cover border-2 border-sakina-200 shadow-xs"
                            />
                            <div>
                                <h1 className="text-xl font-extrabold text-sakina-900">مرحباً، {user.name}</h1>
                                <p className="text-xs text-gray-500 mt-0.5">
                                    {specialistProfile?.title} • {specialistProfile?.specialty} • خبرة {specialistProfile?.experience_years} سنوات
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

                    {specialistProfile?.rejection_reason && !specialistProfile?.is_approved && (
                        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-start gap-2">
                            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                            <span>ملاحظة الإدارة بخصوص حسابك: {specialistProfile.rejection_reason}</span>
                        </div>
                    )}
                </div>

                {/* Tab 1: Articles */}
                {activeTab === 'articles' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                        <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft">
                            <h2 className="text-lg font-extrabold text-sakina-900 mb-1 flex items-center gap-2">
                                <FilePlus2 className="w-5 h-5 text-sakina-600" />
                                <span>نشر مقال توعوي وإرشادي جديد</span>
                            </h2>
                            <p className="text-xs text-gray-500 mb-4">
                                يمكنك الآن إضافة صورة غلاف خاصة بالمقال، ويخضع المقال لمراجعة الإدارة قبل نشره
                            </p>

                            <form onSubmit={submitArticle} className="space-y-4">
                                <ImagePicker
                                    label="صورة غلاف المقال (اختياري)"
                                    value={articleForm.data.cover_image}
                                    onChange={(val) => articleForm.setData('cover_image', val)}
                                    shape="cover"
                                    maxWidth={800}
                                    maxHeight={450}
                                />

                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1">عنوان المقال</label>
                                    <input
                                        type="text"
                                        value={articleForm.data.title}
                                        onChange={(e) => articleForm.setData('title', e.target.value)}
                                        placeholder="مثال: كيف تتعامل مع ضغوط الاختبارات؟"
                                        className="w-full rounded-xl border-cream-300 text-sm focus:border-sakina-500 focus:ring-sakina-500"
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-700 mb-1">التصنيف</label>
                                        <select
                                            value={articleForm.data.category}
                                            onChange={(e) => articleForm.setData('category', e.target.value)}
                                            className="w-full rounded-xl border-cream-300 text-sm focus:border-sakina-500 focus:ring-sakina-500"
                                        >
                                            {categories.map((cat) => (
                                                <option key={cat} value={cat}>{cat}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-700 mb-1">وقت القراءة (دقائق)</label>
                                        <input
                                            type="number"
                                            min="1"
                                            max="60"
                                            value={articleForm.data.reading_time}
                                            onChange={(e) => articleForm.setData('reading_time', Number(e.target.value))}
                                            className="w-full rounded-xl border-cream-300 text-sm focus:border-sakina-500 focus:ring-sakina-500"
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
                                        className="w-full rounded-xl border-cream-300 text-sm focus:border-sakina-500 focus:ring-sakina-500"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1">نص المقال</label>
                                    <textarea
                                        rows="5"
                                        value={articleForm.data.content}
                                        onChange={(e) => articleForm.setData('content', e.target.value)}
                                        className="w-full rounded-xl border-cream-300 text-sm focus:border-sakina-500 focus:ring-sakina-500"
                                        required
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={articleForm.processing}
                                    className="px-6 py-2.5 rounded-full bg-sakina-700 text-white text-sm font-bold hover:bg-sakina-600 transition shadow-sm"
                                >
                                    {articleForm.processing ? 'جاري الإرسال...' : 'إرسال المقال للمراجعة'}
                                </button>
                            </form>
                        </div>

                        <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft">
                            <h3 className="text-base font-extrabold text-sakina-900 mb-4 flex items-center gap-2">
                                <BookOpen className="w-4 h-4 text-sakina-600" />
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
                                    {articles.map((art, idx) => {
                                        const st = STATUS_BADGES[art.status] || STATUS_BADGES.pending;
                                        const StIcon = st.icon;
                                        return (
                                            <div key={art.id} className="p-4 rounded-2xl border border-cream-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                                <div className="flex items-start gap-3 min-w-0">
                                                    <img
                                                        src={getArticleImage(art.category, idx, art.cover_image)}
                                                        alt={art.title}
                                                        className="w-20 h-14 rounded-xl object-cover border border-cream-200 shrink-0"
                                                    />
                                                    <div className="min-w-0">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <h4 className="font-bold text-sm text-sakina-900">{art.title}</h4>
                                                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${st.cls}`}>
                                                                <StIcon className="w-3 h-3" />
                                                                <span>{st.label}</span>
                                                            </span>
                                                        </div>
                                                        <p className="text-xs text-gray-500 mt-0.5">{art.category} • {art.reading_time} دقائق</p>
                                                        {art.status === 'rejected' && art.rejection_reason && (
                                                            <p className="text-xs text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200 mt-1.5">
                                                                سبب الرفض من الإدارة: {art.rejection_reason}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2 shrink-0">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditArticle(art)}
                                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-sakina-50 text-sakina-800 text-xs font-bold hover:bg-sakina-100"
                                                    >
                                                        <PenLine className="w-3.5 h-3.5" /> تعديل
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            if (confirm('هل تريد حذف هذا المقال؟')) {
                                                                router.delete(route('specialist.articles.destroy', art.id));
                                                            }
                                                        }}
                                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-rose-50 text-rose-700 text-xs font-bold hover:bg-rose-100"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" /> حذف
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}

                {/* Tab 2: Professional Profile + Avatar + Account Security Link */}
                {activeTab === 'profile' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                        <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft">
                            <h2 className="text-lg font-extrabold text-sakina-900 mb-4 flex items-center gap-2">
                                <UserCheck className="w-5 h-5 text-sakina-600" />
                                <span>بياناتي المهنية والصورة الشخصية في الدليل</span>
                            </h2>
                            <form onSubmit={submitProfile} className="space-y-4">
                                <ImagePicker
                                    label="الصورة الشخصية / شعار المختص (تظهر في الدليل والتقارير)"
                                    value={profileForm.data.avatar}
                                    onChange={(val) => profileForm.setData('avatar', val)}
                                    shape="avatar"
                                />

                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1">الاسم الكامل الظاهر في الدليل</label>
                                    <input
                                        type="text"
                                        value={profileForm.data.name}
                                        onChange={(e) => profileForm.setData('name', e.target.value)}
                                        className="w-full rounded-xl border-cream-300 text-sm focus:border-sakina-500 focus:ring-sakina-500"
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-700 mb-1">اللقب العلمي</label>
                                        <input
                                            type="text"
                                            value={profileForm.data.title}
                                            onChange={(e) => profileForm.setData('title', e.target.value)}
                                            className="w-full rounded-xl border-cream-300 text-sm focus:border-sakina-500 focus:ring-sakina-500"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-700 mb-1">التخصص</label>
                                        <input
                                            type="text"
                                            value={profileForm.data.specialty}
                                            onChange={(e) => profileForm.setData('specialty', e.target.value)}
                                            className="w-full rounded-xl border-cream-300 text-sm focus:border-sakina-500 focus:ring-sakina-500"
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
                                            onChange={(e) => profileForm.setData('experience_years', Number(e.target.value))}
                                            className="w-full rounded-xl border-cream-300 text-sm focus:border-sakina-500 focus:ring-sakina-500"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-700 mb-1">رقم التواصل المباشر</label>
                                        <input
                                            type="text"
                                            value={profileForm.data.contact_phone}
                                            onChange={(e) => profileForm.setData('contact_phone', e.target.value)}
                                            className="w-full rounded-xl border-cream-300 text-sm focus:border-sakina-500 focus:ring-sakina-500"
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
                                        className="w-full rounded-xl border-cream-300 text-sm focus:border-sakina-500 focus:ring-sakina-500"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1">الشهادات والاعتمادات</label>
                                    <input
                                        type="text"
                                        value={profileForm.data.certificates}
                                        onChange={(e) => profileForm.setData('certificates', e.target.value)}
                                        className="w-full rounded-xl border-cream-300 text-sm focus:border-sakina-500 focus:ring-sakina-500"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={profileForm.processing}
                                    className="px-7 py-3 rounded-full bg-sakina-700 text-white text-sm font-bold hover:bg-sakina-600 transition shadow-sm"
                                >
                                    {profileForm.processing ? 'جاري الحفظ...' : 'حفظ التحديثات والصورة'}
                                </button>
                            </form>
                        </div>

                        <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-sakina-50 text-sakina-700 flex items-center justify-center">
                                    <Lock className="w-5 h-5" />
                                </div>
                                <div>
                                    <div className="font-extrabold text-sakina-900 text-sm">إعدادات البريد وكلمة المرور</div>
                                    <div className="text-xs text-gray-500">تحديث بريد الدخول أو تغيير كلمة المرور الخاصة بحسابك</div>
                                </div>
                            </div>
                            <Link
                                href={route('profile.edit')}
                                className="px-5 py-2.5 rounded-full bg-sakina-50 text-sakina-800 border border-sakina-200 text-xs font-bold hover:bg-sakina-100 transition"
                            >
                                إدارة الحساب وكلمة المرور
                            </Link>
                        </div>
                    </motion.div>
                )}
            </div>

            {/* Edit Article Modal */}
            <ResponsiveModal
                open={Boolean(editingArticle)}
                onClose={() => setEditingArticle(null)}
                title="تعديل المقال وإعادة إرساله للمراجعة"
            >
                <form onSubmit={submitEditArticle} className="space-y-4">
                    <ImagePicker
                        label="صورة غلاف المقال"
                        value={editArticleForm.data.cover_image}
                        onChange={(val) => editArticleForm.setData('cover_image', val)}
                        shape="cover"
                        maxWidth={800}
                        maxHeight={450}
                    />
                    <input type="text" value={editArticleForm.data.title} onChange={(e) => editArticleForm.setData('title', e.target.value)} className="w-full rounded-xl border-cream-300 text-sm" required />
                    <div className="grid grid-cols-2 gap-3">
                        <select value={editArticleForm.data.category} onChange={(e) => editArticleForm.setData('category', e.target.value)} className="rounded-xl border-cream-300 text-sm">
                            {categories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                        </select>
                        <input type="number" min="1" max="60" value={editArticleForm.data.reading_time} onChange={(e) => editArticleForm.setData('reading_time', Number(e.target.value))} className="rounded-xl border-cream-300 text-sm" required />
                    </div>
                    <input type="text" value={editArticleForm.data.summary} onChange={(e) => editArticleForm.setData('summary', e.target.value)} className="w-full rounded-xl border-cream-300 text-sm" required />
                    <textarea rows="5" value={editArticleForm.data.content} onChange={(e) => editArticleForm.setData('content', e.target.value)} className="w-full rounded-xl border-cream-300 text-sm" required />
                    <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setEditingArticle(null)} className="px-5 py-2 rounded-full bg-cream-100 text-gray-700 text-xs font-bold">إلغاء</button>
                        <button type="submit" disabled={editArticleForm.processing} className="px-6 py-2 rounded-full bg-sakina-700 text-white text-xs font-bold">حفظ وإعادة إرسال</button>
                    </div>
                </form>
            </ResponsiveModal>
        </SpecialistLayout>
    );
}
