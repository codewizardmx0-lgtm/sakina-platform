import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import SakinaLayout from '@/Layouts/SakinaLayout';

const MOOD_OPTIONS = [
    { key: 'happy', emoji: '😊', label: 'مرتاح' },
    { key: 'calm', emoji: '🌿', label: 'هادئ' },
    { key: 'anxious', emoji: '😟', label: 'قلق' },
    { key: 'sad', emoji: '😔', label: 'حزين' },
    { key: 'exhausted', emoji: '😫', label: 'مرهق' },
];

const SEVERITY_BADGES = {
    low: { label: 'منخفض (مستقر)', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    moderate: { label: 'متوسط', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
    high: { label: 'مرتفع', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
};

const getInitials = (name = '') => {
    const parts = name.trim().split(/\s+/);
    return parts.length >= 2 ? `${parts[0][0]} ${parts[1][0]}` : name.slice(0, 2);
};

export default function UserProfile({ assessments = [], moodLogs = [], chartData = [] }) {
    const { auth } = usePage().props;
    const user = auth.user;
    const [activeTab, setActiveTab] = useState('activities'); // activities | info | security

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

    const width = 560;
    const height = 170;
    const padX = 36;
    const padY = 22;

    const points = chartData.map((pt, idx) => {
        const x =
            chartData.length === 1
                ? width / 2
                : padX + (idx / (chartData.length - 1)) * (width - padX * 2);
        const y = height - padY - (pt.total / 42) * (height - padY * 2);
        return { ...pt, x, y };
    });

    const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');

    return (
        <SakinaLayout>
            <Head title="الملف الشخصي - منصة سكينة" />

            {/* تصميم عريض متجاوب للكمبيوتر (12 عمود) والجوال (عمود واحد) */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Right Sidebar Card (4 cols on PC) */}
                    <div className="lg:col-span-4 space-y-5">
                        <div className="bg-white rounded-3xl border border-cream-200 shadow-sm overflow-hidden text-center">
                            <div className="h-24 bg-gradient-to-r from-sakina-700 to-sakina-600" />
                            <div className="px-6 pb-6">
                                <div className="w-24 h-24 rounded-full bg-sakina-700 text-white border-4 border-white shadow-md flex items-center justify-center text-3xl font-extrabold mx-auto -mt-12 mb-3">
                                    {getInitials(user.name)}
                                </div>
                                <h1 className="text-2xl font-extrabold text-sakina-800">{user.name}</h1>
                                <p className="text-sm text-gray-500">{user.email}</p>
                                <p className="text-xs text-gray-400 mt-1">
                                    📅 عضو منذ {new Date(user.created_at || Date.now()).getFullYear()}
                                </p>

                                <div className="flex flex-wrap justify-center gap-2 mt-4">
                                    <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                                        ✓ اختبارات مكتملة {assessments.length}
                                    </span>
                                    <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold">
                                        🌿 {moodLogs.length} سجل مزاج
                                    </span>
                                </div>

                                <div className="mt-5 pt-4 border-t border-cream-100">
                                    <Link
                                        href={route('assessment.index')}
                                        className="block w-full py-3 rounded-xl bg-sakina-700 text-white text-sm font-bold hover:bg-sakina-600 transition shadow-sm"
                                    >
                                        📝 إجراء تقييم نفسي جديد
                                    </Link>
                                </div>
                            </div>
                        </div>

                        {/* Navigation Tabs in Sidebar on PC */}
                        <div className="bg-white rounded-3xl p-4 border border-cream-200 shadow-sm space-y-2">
                            {[
                                { id: 'activities', label: '📈 أنشطتي وتطور حالتي' },
                                { id: 'info', label: '👤 معلوماتي وتفضيلاتي' },
                                { id: 'security', label: '🛡️ الأمان وإدارة الحساب' },
                            ].map((t) => (
                                <button
                                    key={t.id}
                                    type="button"
                                    onClick={() => setActiveTab(t.id)}
                                    className={`w-full text-right px-4 py-3 rounded-xl text-sm font-extrabold transition ${
                                        activeTab === t.id
                                            ? 'bg-sakina-700 text-white shadow-sm'
                                            : 'bg-cream-50 text-sakina-800 hover:bg-sakina-50'
                                    }`}
                                >
                                    {t.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Left Main Content (8 cols on PC) */}
                    <div className="lg:col-span-8 space-y-6">
                        {/* Tab 1: أنشطتي */}
                        {activeTab === 'activities' && (
                            <div className="space-y-6">
                                {chartData.length > 0 && (
                                    <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-sm">
                                        <h2 className="text-lg font-extrabold text-sakina-800">📈 مؤشر تطور حالتك عبر الزمن</h2>
                                        <p className="text-xs text-gray-500 mt-0.5 mb-4">
                                            انخفاض الدرجة الكلية (من 42) يعني تحسناً واستقراراً نفسياً أكبر
                                        </p>
                                        <div className="overflow-x-auto">
                                            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-48">
                                                {[0, 14, 28, 42].map((val) => {
                                                    const y = height - padY - (val / 42) * (height - padY * 2);
                                                    return (
                                                        <g key={val}>
                                                            <line x1={padX} y1={y} x2={width - padX} y2={y} stroke="#EAE3D7" strokeDasharray="4 4" />
                                                            <text x={padX - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#9CA3AF">{val}</text>
                                                        </g>
                                                    );
                                                })}
                                                {points.length > 1 && (
                                                    <polyline fill="none" stroke="#1D6F63" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={polylinePoints} />
                                                )}
                                                {points.map((p, i) => (
                                                    <g key={i}>
                                                        <circle cx={p.x} cy={p.y} r="6" fill="#2A9D8F" stroke="#fff" strokeWidth="2" />
                                                        <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1B4D3E">{p.total}</text>
                                                        <text x={p.x} y={height - 4} textAnchor="middle" fontSize="10" fill="#6B7280">{p.date}</text>
                                                    </g>
                                                ))}
                                            </svg>
                                        </div>
                                    </div>
                                )}

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Daily Mood Tracker */}
                                    <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-sm space-y-4">
                                        <h2 className="text-lg font-extrabold text-sakina-800">🌤️ سجل المزاج اليومي</h2>
                                        <form onSubmit={submitMood} className="space-y-3">
                                            <div className="flex flex-wrap gap-1.5">
                                                {MOOD_OPTIONS.map((m) => (
                                                    <button
                                                        type="button"
                                                        key={m.key}
                                                        onClick={() => moodForm.setData('mood', m.key)}
                                                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                                                            moodForm.data.mood === m.key
                                                                ? 'bg-sakina-700 text-white border-sakina-700'
                                                                : 'bg-cream-50 text-gray-700 border-cream-200 hover:bg-sakina-50'
                                                        }`}
                                                    >
                                                        {m.emoji} {m.label}
                                                    </button>
                                                ))}
                                            </div>
                                            <div className="flex gap-2">
                                                <input
                                                    type="text"
                                                    value={moodForm.data.note}
                                                    onChange={(e) => moodForm.setData('note', e.target.value)}
                                                    placeholder="ملاحظة عن يومك..."
                                                    className="flex-1 rounded-xl border-cream-300 text-sm"
                                                />
                                                <button
                                                    type="submit"
                                                    disabled={moodForm.processing}
                                                    className="px-4 py-2 rounded-xl bg-sakina-700 text-white text-sm font-bold hover:bg-sakina-600"
                                                >
                                                    حفظ
                                                </button>
                                            </div>
                                        </form>

                                        <div className="space-y-2 pt-1 max-h-56 overflow-y-auto">
                                            {moodLogs.map((log) => {
                                                const opt = MOOD_OPTIONS.find((o) => o.key === log.mood) || MOOD_OPTIONS[1];
                                                return (
                                                    <div key={log.id} className="p-2.5 rounded-xl bg-cream-50 border border-cream-200 flex items-center justify-between text-xs">
                                                        <span>
                                                            <strong>{opt.emoji} {opt.label}</strong> {log.note && `— ${log.note}`}
                                                        </span>
                                                        <span className="text-gray-400">{new Date(log.created_at).toLocaleDateString('ar-EG')}</span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Past Assessments */}
                                    <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-sm">
                                        <div className="flex items-center justify-between mb-4">
                                            <h2 className="text-lg font-extrabold text-sakina-800">📋 سجل التقييمات ({assessments.length})</h2>
                                        </div>
                                        {assessments.length === 0 ? (
                                            <p className="text-sm text-gray-500">لا توجد تقييمات مسجلة بعد.</p>
                                        ) : (
                                            <div className="space-y-2.5 max-h-80 overflow-y-auto">
                                                {assessments.map((a) => {
                                                    const sev = SEVERITY_BADGES[a.severity_level] || SEVERITY_BADGES.moderate;
                                                    const sScore = a.symptom_score ?? a.total_score;
                                                    const sMax = a.symptom_max_score || 42;
                                                    return (
                                                        <div key={a.id} className="p-3 rounded-2xl border border-cream-200 flex items-center justify-between text-xs sm:text-sm">
                                                            <div className="flex items-center gap-2 flex-wrap">
                                                                <span className="font-bold text-sakina-900">{a.condition_label || 'تقييم نفسي'}</span>
                                                                <span className="font-extrabold text-sakina-700">({sScore}/{sMax})</span>
                                                                <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${sev.cls}`}>{sev.label}</span>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-xs text-gray-400">{new Date(a.created_at).toLocaleDateString('ar-EG')}</span>
                                                                <Link href={route('assessment.result', a.id)} className="text-xs font-bold text-sakina-700 hover:underline">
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
                            </div>
                        )}

                        {/* Tab 2: معلوماتي وتفضيلاتي */}
                        {activeTab === 'info' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-sm">
                                    <h2 className="text-lg font-extrabold text-sakina-800 mb-3">👤 معلوماتي</h2>
                                    <div className="divide-y divide-cream-100 text-sm">
                                        <div className="py-3 flex justify-between"><span className="text-gray-500">الاسم</span><strong>{user.name}</strong></div>
                                        <div className="py-3 flex justify-between"><span className="text-gray-500">البريد</span><strong>{user.email}</strong></div>
                                        <div className="py-3 flex justify-between"><span className="text-gray-500">الجوال</span><strong>{user.phone || 'غير مسجل'}</strong></div>
                                        <div className="py-3 flex justify-between"><span className="text-gray-500">تاريخ الميلاد</span><strong>{user.birth_date || '1999-05-15'}</strong></div>
                                    </div>
                                </div>

                                <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-sm">
                                    <h2 className="text-lg font-extrabold text-sakina-800 mb-3">⚙️ تفضيلاتي</h2>
                                    <div className="divide-y divide-cream-100 text-sm">
                                        <label className="py-3 flex justify-between items-center cursor-pointer">
                                            <span>تذكير يومي</span>
                                            <input type="checkbox" defaultChecked className="rounded text-sakina-700 focus:ring-sakina-500" />
                                        </label>
                                        <label className="py-3 flex justify-between items-center cursor-pointer">
                                            <span>الوضع الهادئ</span>
                                            <input type="checkbox" className="rounded text-sakina-700 focus:ring-sakina-500" />
                                        </label>
                                        <label className="py-3 flex justify-between items-center cursor-pointer">
                                            <span>لغة عربية</span>
                                            <input type="checkbox" defaultChecked className="rounded text-sakina-700 focus:ring-sakina-500" />
                                        </label>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Tab 3: الأمان */}
                        {activeTab === 'security' && (
                            <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-sm space-y-5">
                                <h2 className="text-lg font-extrabold text-sakina-800">🛡️ الأمان وحماية الخصوصية</h2>
                                <div className="py-3 flex justify-between items-center border-b border-cream-100 text-sm">
                                    <span>تغيير كلمة المرور والبيانات الأساسية</span>
                                    <Link href={route('profile.edit')} className="px-4 py-2 rounded-xl bg-sakina-700 text-white text-xs font-bold hover:bg-sakina-600">
                                        تعديل البيانات / كلمة المرور
                                    </Link>
                                </div>
                                <div className="py-2 flex justify-between items-center text-sm">
                                    <span>سرية البيانات</span>
                                    <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                                        محمية 100%
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </SakinaLayout>
    );
}
