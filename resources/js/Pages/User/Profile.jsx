import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import {
    Activity,
    ArrowRight,
    Calendar,
    Camera,
    CheckCircle2,
    ClipboardCheck,
    CloudRain,
    Frown,
    Leaf,
    Lock,
    Settings,
    ShieldCheck,
    Smile,
    Sparkles,
    Sun,
    Trash2,
    TrendingUp,
    User,
    Zap,
} from 'lucide-react';
import SakinaLayout from '@/Layouts/SakinaLayout';
import EmptyState from '@/Components/ui/EmptyState';
import ImagePicker from '@/Components/ui/ImagePicker';
import ResponsiveModal from '@/Components/ui/ResponsiveModal';
import { getInitials } from '@/Utils/media';
import { getSeverityLabel, getSeverityStyle } from '@/Utils/severity';

const MOOD_OPTIONS = [
    { key: 'happy', icon: Smile, label: 'مرتاح' },
    { key: 'calm', icon: Leaf, label: 'هادئ' },
    { key: 'anxious', icon: Zap, label: 'قلق' },
    { key: 'sad', icon: CloudRain, label: 'حزين' },
    { key: 'exhausted', icon: Frown, label: 'مرهق' },
];

const SEVERITY_BADGES = {
    low: { label: 'طبيعي', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    moderate: { label: 'متوسط', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
    high: { label: 'خطير', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
};

export default function UserProfile({ assessments = [], moodLogs = [], chartData = [] }) {
    const { auth } = usePage().props;
    const user = auth.user;
    const [activeTab, setActiveTab] = useState('activities');
    const [avatarModalOpen, setAvatarModalOpen] = useState(false);
    const avatarForm = useForm({ avatar: user.avatar || '' });

    const submitAvatar = (e) => {
        e.preventDefault();
        avatarForm.post(route('user.avatar.update'), {
            onSuccess: () => setAvatarModalOpen(false),
        });
    };

    const moodForm = useForm({
        mood: 'calm',
        note: '',
    });

    const submitMood = (e) => {
        e.preventDefault();
        moodForm.post(route('user.moods.store'), {
            onSuccess: () => moodForm.reset('note'),
        });
    };

    return (
        <SakinaLayout>
            <Head title="الملف الشخصي - منصة سكينة" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex justify-start mb-4">
                    <button
                        type="button"
                        onClick={() => (window.history.length > 1 ? window.history.back() : router.visit(route('home')))}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-cream-200 text-xs font-bold text-sakina-800 hover:bg-sakina-50 transition"
                    >
                        <ArrowRight className="w-3.5 h-3.5" />
                        <span>رجوع للواجهة السابقة</span>
                    </button>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Right Sidebar Card */}
                    <div className="lg:col-span-4 space-y-5">
                        <div className="bg-white rounded-3xl border border-cream-200 shadow-soft overflow-hidden text-center">
                            <div className="h-24 bg-gradient-to-r from-sakina-800 via-sakina-700 to-sakina-600" />
                            <div className="px-6 pb-6">
                                <div className="relative w-24 h-24 mx-auto -mt-12 mb-3">
                                    {user.avatar ? (
                                        <img
                                            src={user.avatar}
                                            alt={user.name}
                                            className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md"
                                        />
                                    ) : (
                                        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-sakina-700 to-sakina-600 text-white border-4 border-white shadow-md flex items-center justify-center text-2xl font-extrabold">
                                            {getInitials(user.name)}
                                        </div>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            avatarForm.setData('avatar', user.avatar || '');
                                            setAvatarModalOpen(true);
                                        }}
                                        className="absolute bottom-0 left-0 w-8 h-8 rounded-full bg-sakina-700 text-white border-2 border-white flex items-center justify-center shadow-sm hover:bg-sakina-600 transition"
                                        title="تغيير الصورة الشخصية"
                                    >
                                        <Camera className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                                <h1 className="text-2xl font-extrabold text-sakina-900">{user.name}</h1>
                                <p className="text-sm text-gray-500">{user.email}</p>
                                <p className="inline-flex items-center gap-1 text-xs text-gray-400 mt-1">
                                    <Calendar className="w-3.5 h-3.5" />
                                    <span>عضو منذ {new Date(user.created_at || Date.now()).getFullYear()}</span>
                                </p>

                                <div className="flex flex-wrap justify-center gap-2 mt-4">
                                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                        <span>اختبارات مكتملة {assessments.length}</span>
                                    </span>
                                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-sakina-50 text-sakina-700 border border-sakina-200 text-xs font-bold">
                                        <Leaf className="w-3.5 h-3.5" />
                                        <span>{moodLogs.length} سجل مزاج</span>
                                    </span>
                                </div>

                                <div className="mt-5 pt-4 border-t border-cream-100">
                                    <Link
                                        href={route('assessment.index')}
                                        className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-full bg-gradient-to-r from-sakina-700 to-sakina-600 text-white text-sm font-bold hover:opacity-95 transition shadow-sm active:scale-[0.98]"
                                    >
                                        <ClipboardCheck className="w-4 h-4" />
                                        <span>إجراء تقييم نفسي جديد</span>
                                    </Link>
                                </div>
                            </div>
                        </div>

                        {/* Sidebar Navigation */}
                        <div className="bg-white rounded-3xl p-4 border border-cream-200 shadow-soft space-y-2">
                            {[
                                { id: 'activities', label: 'أنشطتي وتطور حالتي', icon: Activity },
                                { id: 'info', label: 'معلوماتي وتفضيلاتي', icon: User },
                                { id: 'security', label: 'الأمان وإدارة الحساب', icon: ShieldCheck },
                            ].map((t) => {
                                const TabIcon = t.icon;
                                const active = activeTab === t.id;
                                return (
                                    <button
                                        key={t.id}
                                        type="button"
                                        onClick={() => setActiveTab(t.id)}
                                        className={`w-full text-right px-4 py-3 rounded-2xl text-sm font-bold transition flex items-center gap-2.5 ${
                                            active
                                                ? 'bg-gradient-to-r from-sakina-700 to-sakina-600 text-white shadow-sm'
                                                : 'bg-cream-50 text-sakina-900 hover:bg-sakina-50'
                                        }`}
                                    >
                                        <TabIcon className={`w-4 h-4 ${active ? 'text-white' : 'text-sakina-600'}`} />
                                        <span>{t.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Left Main Content */}
                    <div className="lg:col-span-8 space-y-6">
                        <AnimatePresence mode="wait">
                            {activeTab === 'activities' && (
                                <motion.div
                                    key="activities"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="space-y-6"
                                >
                                    {chartData.length > 0 && (
                                        <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft">
                                            <div className="flex items-center justify-between mb-1">
                                                <h2 className="text-lg font-extrabold text-sakina-900 flex items-center gap-2">
                                                    <TrendingUp className="w-5 h-5 text-sakina-600" />
                                                    <span>مؤشر تطور حالتك عبر الزمن</span>
                                                </h2>
                                                <span className="text-xs font-bold text-sakina-700 bg-sakina-50 px-3 py-1 rounded-full">
                                                    تفاعلي
                                                </span>
                                            </div>
                                            <p className="text-xs text-gray-500 mb-5">
                                                النسبة المئوية لتكرار الأعراض (0–100%) عبر جميع الحالات النفسية التي قيّمتها
                                            </p>
                                            <div className="h-56 w-full" dir="ltr">
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                                                        <defs>
                                                            <linearGradient id="sakinaTrendGrad" x1="0" y1="0" x2="0" y2="1">
                                                                <stop offset="5%" stopColor="#1B4D3E" stopOpacity={0.35} />
                                                                <stop offset="95%" stopColor="#2A9D8F" stopOpacity={0.04} />
                                                            </linearGradient>
                                                        </defs>
                                                        <CartesianGrid strokeDasharray="4 4" stroke="#E6DFD3" />
                                                        <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#6B7280' }} />
                                                        <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#6B7280' }} />
                                                        <Tooltip
                                                            contentStyle={{
                                                                borderRadius: '16px',
                                                                border: '1px solid #C5DFD5',
                                                                backgroundColor: 'rgba(255,255,255,0.95)',
                                                                fontSize: '12px',
                                                                direction: 'rtl',
                                                            }}
                                                            formatter={(val, _name, props) => [
                                                                `${val}% (${props?.payload?.score ?? 0}/${props?.payload?.max ?? 42}) — ${props?.payload?.condition ?? ''}`,
                                                                props?.payload?.label || 'المؤشر',
                                                            ]}
                                                        />
                                                        <Area
                                                            type="monotone"
                                                            dataKey="percent"
                                                            stroke="#1B4D3E"
                                                            strokeWidth={3}
                                                            fillOpacity={1}
                                                            fill="url(#sakinaTrendGrad)"
                                                        />
                                                    </AreaChart>
                                                </ResponsiveContainer>
                                            </div>
                                        </div>
                                    )}

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {/* Daily Mood Tracker */}
                                        <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft space-y-4">
                                            <h2 className="text-lg font-extrabold text-sakina-900 flex items-center gap-2">
                                                <Sun className="w-5 h-5 text-amber-500" />
                                                <span>سجل المزاج اليومي</span>
                                            </h2>
                                            <form onSubmit={submitMood} className="space-y-3">
                                                <div className="flex flex-wrap gap-1.5">
                                                    {MOOD_OPTIONS.map((m) => {
                                                        const MIcon = m.icon;
                                                        const active = moodForm.data.mood === m.key;
                                                        return (
                                                            <button
                                                                type="button"
                                                                key={m.key}
                                                                onClick={() => moodForm.setData('mood', m.key)}
                                                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition active:scale-[0.97] ${
                                                                    active
                                                                        ? 'bg-gradient-to-r from-sakina-700 to-sakina-600 text-white border-transparent shadow-xs'
                                                                        : 'bg-cream-50 text-gray-700 border-cream-200 hover:bg-sakina-50'
                                                                }`}
                                                            >
                                                                <MIcon className="w-3.5 h-3.5" />
                                                                <span>{m.label}</span>
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                                <div className="flex gap-2">
                                                    <input
                                                        type="text"
                                                        value={moodForm.data.note}
                                                        onChange={(e) => moodForm.setData('note', e.target.value)}
                                                        placeholder="ملاحظة عن يومك..."
                                                        className="flex-1 rounded-xl border-cream-300 text-sm focus:border-sakina-500 focus:ring-sakina-500"
                                                    />
                                                    <button
                                                        type="submit"
                                                        disabled={moodForm.processing}
                                                        className="px-5 py-2 rounded-xl bg-sakina-700 text-white text-sm font-bold hover:bg-sakina-600 transition"
                                                    >
                                                        حفظ
                                                    </button>
                                                </div>
                                            </form>

                                            <div className="space-y-2 pt-1 max-h-56 overflow-y-auto">
                                                {moodLogs.length === 0 ? (
                                                    <p className="text-xs text-gray-400 text-center py-4">
                                                        سجّل مزاجك اليومي لتتبع مشاعرك بسهولة.
                                                    </p>
                                                ) : (
                                                    moodLogs.map((log) => {
                                                        const opt = MOOD_OPTIONS.find((o) => o.key === log.mood) || MOOD_OPTIONS[1];
                                                        const MIcon = opt.icon;
                                                        return (
                                                            <div
                                                                key={log.id}
                                                                className="p-3 rounded-2xl bg-cream-50 border border-cream-200 flex items-center justify-between text-xs"
                                                            >
                                                                <span className="inline-flex items-center gap-1.5">
                                                                    <MIcon className="w-3.5 h-3.5 text-sakina-600" />
                                                                    <strong>{opt.label}</strong>
                                                                    {log.note && <span className="text-gray-600">— {log.note}</span>}
                                                                </span>
                                                                <div className="flex items-center gap-2 shrink-0">
                                                                    <span className="text-gray-400">
                                                                        {new Date(log.created_at).toLocaleDateString('ar-EG')}
                                                                    </span>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => router.delete(route('user.moods.destroy', log.id), { preserveScroll: true })}
                                                                        className="text-gray-400 hover:text-rose-600 transition"
                                                                        title="حذف التدوينة"
                                                                    >
                                                                        <Trash2 className="w-3.5 h-3.5" />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        );
                                                    })
                                                )}
                                            </div>
                                        </div>

                                        {/* Past Assessments */}
                                        <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft">
                                            <div className="flex items-center justify-between mb-4">
                                                <h2 className="text-lg font-extrabold text-sakina-900 flex items-center gap-2">
                                                    <ClipboardCheck className="w-5 h-5 text-sakina-700" />
                                                    <span>سجل التقييمات ({assessments.length})</span>
                                                </h2>
                                            </div>
                                            {assessments.length === 0 ? (
                                                <EmptyState
                                                    icon={Sparkles}
                                                    title="لا توجد تقييمات مسجلة بعد"
                                                    description="ابدأ أول تقييم نفسي لك الآن لتحصل على قراءة وصفية واضحة لحالتك."
                                                    actionLabel="ابدأ التقييم الآن"
                                                    actionHref={route('assessment.index')}
                                                />
                                            ) : (
                                                <div className="space-y-2.5 max-h-80 overflow-y-auto">
                                                    {assessments.map((a) => {
                                                        const pal = getSeverityStyle(a.result_color, a.severity_level);
                                                        const sev = { label: getSeverityLabel(a), cls: pal.pill };
                                                        const sScore = a.symptom_score ?? a.total_score;
                                                        const sMax = a.symptom_max_score || 42;
                                                        return (
                                                            <div
                                                                key={a.id}
                                                                className="p-3 rounded-2xl border border-cream-200 hover:border-sakina-200 transition flex items-center justify-between text-xs sm:text-sm"
                                                            >
                                                                <div className="flex items-center gap-2 flex-wrap">
                                                                    <span className="font-bold text-sakina-900">
                                                                        {a.condition_label || 'تقييم نفسي'}
                                                                    </span>
                                                                    <span className="font-extrabold text-sakina-700">
                                                                        ({sScore}/{sMax})
                                                                    </span>
                                                                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${sev.cls}`}>
                                                                        {sev.label}
                                                                    </span>
                                                                </div>
                                                                <div className="flex items-center gap-2">
                                                                    <span className="text-xs text-gray-400">
                                                                        {new Date(a.created_at).toLocaleDateString('ar-EG')}
                                                                    </span>
                                                                    <Link
                                                                        href={route('assessment.result', a.id)}
                                                                        className="text-xs font-bold text-sakina-700 hover:underline"
                                                                    >
                                                                        التقرير
                                                                    </Link>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {activeTab === 'info' && (
                                <motion.div
                                    key="info"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="grid grid-cols-1 md:grid-cols-2 gap-6"
                                >
                                    <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft">
                                        <h2 className="text-lg font-extrabold text-sakina-900 mb-3 flex items-center gap-2">
                                            <User className="w-5 h-5 text-sakina-600" />
                                            <span>معلوماتي</span>
                                        </h2>
                                        <div className="divide-y divide-cream-100 text-sm">
                                            <div className="py-3 flex justify-between"><span className="text-gray-500">الاسم</span><strong>{user.name}</strong></div>
                                            <div className="py-3 flex justify-between"><span className="text-gray-500">البريد</span><strong>{user.email}</strong></div>
                                            <div className="py-3 flex justify-between"><span className="text-gray-500">الجوال</span><strong>{user.phone || 'غير مسجل'}</strong></div>
                                            <div className="py-3 flex justify-between"><span className="text-gray-500">تاريخ الميلاد</span><strong>{user.birth_date || '1999-05-15'}</strong></div>
                                        </div>
                                    </div>

                                    <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft">
                                        <h2 className="text-lg font-extrabold text-sakina-900 mb-3 flex items-center gap-2">
                                            <Settings className="w-5 h-5 text-sakina-600" />
                                            <span>تفضيلاتي</span>
                                        </h2>
                                        <div className="divide-y divide-cream-100 text-sm">
                                            <label className="py-3 flex justify-between items-center cursor-pointer">
                                                <span>تذكير يومي</span>
                                                <input type="checkbox" defaultChecked className="rounded text-sakina-600 focus:ring-sakina-500" />
                                            </label>
                                            <label className="py-3 flex justify-between items-center cursor-pointer">
                                                <span>الوضع الهادئ</span>
                                                <input type="checkbox" className="rounded text-sakina-600 focus:ring-sakina-500" />
                                            </label>
                                            <label className="py-3 flex justify-between items-center cursor-pointer">
                                                <span>لغة عربية</span>
                                                <input type="checkbox" defaultChecked className="rounded text-sakina-600 focus:ring-sakina-500" />
                                            </label>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {activeTab === 'security' && (
                                <motion.div
                                    key="security"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft space-y-5"
                                >
                                    <h2 className="text-lg font-extrabold text-sakina-900 flex items-center gap-2">
                                        <Lock className="w-5 h-5 text-sakina-600" />
                                        <span>الأمان وحماية الخصوصية</span>
                                    </h2>
                                    <div className="py-3 flex justify-between items-center border-b border-cream-100 text-sm">
                                        <span>تغيير كلمة المرور والبيانات الأساسية</span>
                                        <Link
                                            href={route('profile.edit')}
                                            className="px-5 py-2 rounded-full bg-gradient-to-r from-sakina-700 to-sakina-600 text-white text-xs font-bold hover:opacity-95"
                                        >
                                            تعديل البيانات / كلمة المرور
                                        </Link>
                                    </div>
                                    <div className="py-2 flex justify-between items-center text-sm">
                                        <span>سرية البيانات</span>
                                        <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                                            محمية 100%
                                        </span>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>

            <ResponsiveModal
                open={avatarModalOpen}
                onClose={() => setAvatarModalOpen(false)}
                title="تحديث الصورة الشخصية"
                subtitle="اختر صورة شخصية أو أضف رابطاً — تُحفظ مضغوطة داخل قاعدة البيانات"
            >
                <form onSubmit={submitAvatar} className="space-y-4">
                    <ImagePicker
                        label="صورتك الشخصية"
                        value={avatarForm.data.avatar}
                        onChange={(val) => avatarForm.setData('avatar', val)}
                        shape="avatar"
                    />
                    <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setAvatarModalOpen(false)} className="px-5 py-2 rounded-full bg-cream-100 text-gray-700 text-xs font-bold">إلغاء</button>
                        <button type="submit" disabled={avatarForm.processing} className="px-6 py-2 rounded-full bg-sakina-700 text-white text-xs font-bold">حفظ الصورة</button>
                    </div>
                </form>
            </ResponsiveModal>
        </SakinaLayout>
    );
}
