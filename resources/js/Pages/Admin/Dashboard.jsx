import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import {
    BarChart3,
    BookOpen,
    Check,
    ClipboardList,
    Download,
    Phone,
    Plus,
    Scale,
    ShieldAlert,
    Stethoscope,
    Trash2,
    Users,
} from 'lucide-react';
import AdminLayout from '@/Layouts/AdminLayout';
import { getSpecialistImage } from '@/Utils/media';

export default function AdminDashboard({
    stats,
    chartData = { severity: { low: 0, moderate: 0, high: 0 }, axes_avg: { mood: 0, anxiety: 0, burnout: 0 } },
    users = [],
    specialists = [],
    articles = [],
    questions = [],
    scoringRules = [],
}) {
    const { auth } = usePage().props;
    const isSuperAdmin = auth?.user?.role === 'super_admin';
    const [tab, setTab] = useState('overview');
    const [questionSectionFilter, setQuestionSectionFilter] = useState('all');
    const [editingQuestion, setEditingQuestion] = useState(null);
    const [showAddSpecialist, setShowAddSpecialist] = useState(false);
    const [showAddAdmin, setShowAddAdmin] = useState(false);

    const adminForm = useForm({
        name: '',
        email: '',
        phone: '',
        password: '',
    });

    const questionForm = useForm({
        category: 'depression',
        scale_type: 'frequency_0_3',
        question_text: '',
    });

    const editQuestionForm = useForm({
        category: 'depression',
        scale_type: 'frequency_0_3',
        question_text: '',
    });

    const specialistForm = useForm({
        name: '',
        email: '',
        password: 'password',
        title: 'استشاري نفسي',
        specialty: '',
        experience_years: 5,
        contact_phone: '',
        bio: '',
    });

    const addQuestion = (e) => {
        e.preventDefault();
        questionForm.post(route('admin.questions.store'), {
            onSuccess: () => questionForm.reset('question_text'),
        });
    };

    const startEditQuestion = (q) => {
        setEditingQuestion(q);
        editQuestionForm.setData({
            category: q.section_key || q.category,
            scale_type: q.scale_type || 'frequency_0_3',
            question_text: q.question_text,
        });
    };

    const saveEditQuestion = (e) => {
        e.preventDefault();
        editQuestionForm.put(route('admin.questions.update', editingQuestion.id), {
            onSuccess: () => setEditingQuestion(null),
        });
    };

    const addSpecialist = (e) => {
        e.preventDefault();
        specialistForm.post(route('admin.specialists.store'), {
            onSuccess: () => {
                specialistForm.reset();
                setShowAddSpecialist(false);
            },
        });
    };

    const addAdmin = (e) => {
        e.preventDefault();
        adminForm.post(route('admin.admins.store'), {
            onSuccess: () => {
                adminForm.reset();
                setShowAddAdmin(false);
            },
        });
    };

    const navItems = [
        { id: 'overview', label: 'نظرة عامة والتحليلات', badge: 0, icon: BarChart3 },
        { id: 'specialists', label: 'المستشارون والاعتماد', badge: stats.pending_specialists, icon: Stethoscope },
        { id: 'articles', label: 'المقالات التوعوية', badge: stats.pending_articles, icon: BookOpen },
        { id: 'questions', label: 'أسئلة المقاييس', badge: 0, icon: ClipboardList },
        { id: 'rules', label: 'قواعد الدرجات', badge: 0, icon: Scale },
        { id: 'users', label: 'المستخدمون', badge: 0, icon: Users },
    ];

    const severityChartData = [
        { name: 'طبيعي', value: chartData.severity?.low || 0, color: '#2A9D8F' },
        { name: 'متوسط', value: chartData.severity?.moderate || 0, color: '#D97706' },
        { name: 'خطير', value: chartData.severity?.high || 0, color: '#E11D48' },
    ];

    const axesChartData = [
        { name: 'الاكتئاب', avg: chartData.axes_avg?.mood || 0, max: 15 },
        { name: 'القلق', avg: chartData.axes_avg?.anxiety || 0, max: 15 },
        { name: 'الاحتراق', avg: chartData.axes_avg?.burnout || 0, max: 12 },
    ];

    return (
        <AdminLayout activeTab={tab} setActiveTab={setTab} navItems={navItems}>
            <Head title="لوحة الإدارة (/Admin) - منصة سكينة" />

            <div className="max-w-7xl mx-auto space-y-6">
                {/* KPI Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white rounded-3xl p-5 border border-cream-200 shadow-soft">
                        <div className="text-xs font-bold text-gray-500">المستفيدون المسجلون</div>
                        <div className="text-3xl font-extrabold text-sakina-900 mt-1">{stats.total_users}</div>
                    </div>
                    <div className="bg-white rounded-3xl p-5 border border-cream-200 shadow-soft">
                        <div className="text-xs font-bold text-gray-500">المستشارون المعتمدون</div>
                        <div className="text-3xl font-extrabold text-sakina-700 mt-1">{stats.total_specialists}</div>
                    </div>
                    <div className="bg-white rounded-3xl p-5 border border-cream-200 shadow-soft">
                        <div className="text-xs font-bold text-gray-500">التقييمات المنجزة</div>
                        <div className="text-3xl font-extrabold text-sakina-700 mt-1">{stats.total_assessments}</div>
                    </div>
                    <div className="bg-white rounded-3xl p-5 border border-cream-200 shadow-soft">
                        <div className="text-xs font-bold text-gray-500">المقالات المنشورة</div>
                        <div className="text-3xl font-extrabold text-emerald-700 mt-1">
                            {articles.filter((a) => a.status === 'approved').length}
                        </div>
                    </div>
                </div>

                {/* Safety Alert Summary (if any urgent safety triggered) */}
                {stats.safety_flagged_assessments > 0 && (
                    <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-bold flex items-center gap-2.5">
                        <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0" />
                        <span>
                            يوجد ({stats.safety_flagged_assessments}) تقييمات فعّلت تنبيه السلامة العاجل — يرجى مراجعة التصدير الإحصائي.
                        </span>
                    </div>
                )}

                {/* Tab 0: Overview & Recharts Analytics */}
                {tab === 'overview' && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-6"
                    >
                        <div className="flex justify-end">
                            <a
                                href={route('admin.export.assessments')}
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-sakina-700 to-sakina-600 text-white text-xs font-bold hover:opacity-95 transition shadow-sm"
                            >
                                <Download className="w-4 h-4" />
                                <span>تصدير الإحصائيات المجهولة (CSV / Excel)</span>
                            </a>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Severity Breakdown PieChart */}
                            <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft space-y-4">
                                <div>
                                    <h2 className="text-lg font-extrabold text-sakina-900">
                                        توزيع مستويات نتائج التقييم
                                    </h2>
                                    <p className="text-xs text-gray-500 mt-0.5">
                                        نسب الحالات المسجلة عبر مقاييس سكينة
                                    </p>
                                </div>

                                <div className="h-60 w-full" dir="ltr">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={severityChartData}
                                                dataKey="value"
                                                nameKey="name"
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={52}
                                                outerRadius={82}
                                                paddingAngle={4}
                                            >
                                                {severityChartData.map((entry) => (
                                                    <Cell key={entry.name} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <Tooltip
                                                contentStyle={{ borderRadius: '12px', fontSize: '12px', direction: 'rtl' }}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>

                                <div className="flex flex-wrap justify-center gap-4 text-xs font-bold">
                                    {severityChartData.map((item) => (
                                        <span key={item.name} className="inline-flex items-center gap-1.5 text-gray-700">
                                            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                                            <span>{item.name}: {item.value}</span>
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {/* Axes Averages BarChart */}
                            <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft space-y-4">
                                <div>
                                    <h2 className="text-lg font-extrabold text-sakina-900">
                                        متوسط درجات المحاور الأساسية
                                    </h2>
                                    <p className="text-xs text-gray-500 mt-0.5">
                                        مقارنة تفاعلية لمتوسط الدرجات المسجلة
                                    </p>
                                </div>

                                <div className="h-64 w-full" dir="ltr">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={axesChartData} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="4 4" stroke="#E6DFD3" />
                                            <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#374151' }} />
                                            <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} />
                                            <Tooltip
                                                contentStyle={{ borderRadius: '12px', fontSize: '12px', direction: 'rtl' }}
                                            />
                                            <Bar dataKey="avg" name="المتوسط" fill="#1B4D3E" radius={[10, 10, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* Tab 1: Specialists */}
                {tab === 'specialists' && (
                    <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft space-y-5">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-extrabold text-sakina-900">
                                اعتماد وإدارة المستشارين النفسيين
                            </h2>
                            <button
                                onClick={() => setShowAddSpecialist(!showAddSpecialist)}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-sakina-700 to-sakina-600 text-white text-xs font-bold hover:opacity-95"
                            >
                                <Plus className="w-4 h-4" />
                                <span>{showAddSpecialist ? 'إلغاء' : 'إضافة مستشار جديد'}</span>
                            </button>
                        </div>

                        {showAddSpecialist && (
                            <form onSubmit={addSpecialist} className="p-5 rounded-2xl bg-cream-50 border border-cream-200 space-y-3">
                                <h3 className="font-bold text-sm text-sakina-900">بيانات المستشار الجديد</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <input
                                        type="text"
                                        placeholder="الاسم الكامل"
                                        value={specialistForm.data.name}
                                        onChange={(e) => specialistForm.setData('name', e.target.value)}
                                        className="rounded-xl border-cream-300 text-sm"
                                        required
                                    />
                                    <input
                                        type="email"
                                        placeholder="البريد الإلكتروني"
                                        value={specialistForm.data.email}
                                        onChange={(e) => specialistForm.setData('email', e.target.value)}
                                        className="rounded-xl border-cream-300 text-sm"
                                        required
                                    />
                                    <input
                                        type="text"
                                        placeholder="رقم التواصل"
                                        value={specialistForm.data.contact_phone}
                                        onChange={(e) => specialistForm.setData('contact_phone', e.target.value)}
                                        className="rounded-xl border-cream-300 text-sm"
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <input
                                        type="text"
                                        placeholder="اللقب (مثال: دكتور واستشاري)"
                                        value={specialistForm.data.title}
                                        onChange={(e) => specialistForm.setData('title', e.target.value)}
                                        className="rounded-xl border-cream-300 text-sm"
                                        required
                                    />
                                    <input
                                        type="text"
                                        placeholder="التخصص"
                                        value={specialistForm.data.specialty}
                                        onChange={(e) => specialistForm.setData('specialty', e.target.value)}
                                        className="rounded-xl border-cream-300 text-sm"
                                        required
                                    />
                                    <input
                                        type="number"
                                        placeholder="سنوات الخبرة"
                                        value={specialistForm.data.experience_years}
                                        onChange={(e) => specialistForm.setData('experience_years', e.target.value)}
                                        className="rounded-xl border-cream-300 text-sm"
                                        required
                                    />
                                </div>
                                <textarea
                                    rows="2"
                                    placeholder="السيرة الذاتية والنبذة..."
                                    value={specialistForm.data.bio}
                                    onChange={(e) => specialistForm.setData('bio', e.target.value)}
                                    className="w-full rounded-xl border-cream-300 text-sm"
                                    required
                                />
                                <button
                                    type="submit"
                                    className="px-5 py-2 rounded-full bg-sakina-700 text-white text-xs font-bold hover:bg-sakina-600"
                                >
                                    حفظ واعتماد المستشار
                                </button>
                            </form>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {specialists.map((sp, idx) => (
                                <div
                                    key={sp.id}
                                    className="p-4 rounded-2xl border border-cream-200 bg-cream-50/40 flex flex-col justify-between gap-4"
                                >
                                    <div className="flex items-center gap-3.5">
                                        <img
                                            src={getSpecialistImage(sp.user?.name, idx)}
                                            alt={sp.user?.name}
                                            className="w-14 h-14 rounded-full object-cover border-2 border-sakina-200 shrink-0"
                                        />
                                        <div>
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <h3 className="font-bold text-sakina-900">{sp.user?.name}</h3>
                                                <span
                                                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                                        sp.is_approved
                                                            ? 'bg-emerald-50 text-emerald-700'
                                                            : 'bg-amber-50 text-amber-800'
                                                    }`}
                                                >
                                                    {sp.is_approved ? 'معتمد' : 'بانتظار الاعتماد'}
                                                </span>
                                            </div>
                                            <p className="text-xs text-gray-600 mt-1">
                                                {sp.specialty} • خبرة {sp.experience_years} سنوات
                                            </p>
                                            <p className="text-xs text-sakina-700 font-bold mt-0.5 inline-flex items-center gap-1">
                                                <Phone className="w-3 h-3" /> {sp.contact_phone}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap gap-2 pt-2 border-t border-cream-200">
                                        {!sp.is_approved ? (
                                            <button
                                                onClick={() => router.patch(route('admin.specialists.approve', sp.id))}
                                                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-sakina-700 text-white text-xs font-bold hover:bg-sakina-600"
                                            >
                                                <Check className="w-3.5 h-3.5" />
                                                <span>اعتماد</span>
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => router.patch(route('admin.specialists.reject', sp.id))}
                                                className="px-3.5 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold"
                                            >
                                                إيقاف الظهور
                                            </button>
                                        )}
                                        <button
                                            onClick={() => {
                                                if (confirm('هل أنت متأكد من حذف هذا المستشار؟')) {
                                                    router.delete(route('admin.specialists.destroy', sp.id));
                                                }
                                            }}
                                            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold hover:bg-rose-100"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                            <span>حذف</span>
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Tab 2: Articles */}
                {tab === 'articles' && (
                    <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft space-y-4">
                        <h2 className="text-lg font-extrabold text-sakina-900">
                            مراجعة واعتماد المقالات التوعوية
                        </h2>
                        <div className="space-y-3">
                            {articles.map((art) => (
                                <div
                                    key={art.id}
                                    className="p-4 rounded-2xl border border-cream-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                                >
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold text-sakina-900">{art.title}</span>
                                            <span className="px-2.5 py-0.5 rounded-full bg-sakina-50 text-sakina-700 text-xs font-bold">
                                                {art.category}
                                            </span>
                                        </div>
                                        <p className="text-xs text-gray-500 mt-1">
                                            بقلم: {art.author?.name} • الحالة: {art.status}
                                        </p>
                                    </div>
                                    <div className="flex gap-2">
                                        {art.status !== 'approved' && (
                                            <button
                                                onClick={() => router.patch(route('admin.articles.approve', art.id))}
                                                className="px-3.5 py-1.5 rounded-full bg-sakina-700 text-white text-xs font-bold"
                                            >
                                                اعتماد ونشر
                                            </button>
                                        )}
                                        {art.status !== 'rejected' && (
                                            <button
                                                onClick={() => router.patch(route('admin.articles.reject', art.id))}
                                                className="px-3.5 py-1.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold"
                                            >
                                                رفض
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Tab 4: Questions */}
                {tab === 'questions' && (
                    <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft space-y-6">
                        <div>
                            <h2 className="text-lg font-extrabold text-sakina-900 mb-3">
                                إدارة أسئلة المقاييس النفسية ({questions.length} سؤالاً)
                            </h2>
                            <form onSubmit={addQuestion} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                                <select
                                    value={questionForm.data.category}
                                    onChange={(e) => questionForm.setData('category', e.target.value)}
                                    className="sm:col-span-3 rounded-xl border-cream-300 text-sm"
                                >
                                    <option value="general">الأسئلة العامة</option>
                                    <option value="depression">الاكتئاب</option>
                                    <option value="anxiety">اضطرابات القلق</option>
                                    <option value="burnout">الضغوط والاحتراق</option>
                                    <option value="ocd">الوسواس القهري</option>
                                    <option value="ptsd">اضطراب ما بعد الصدمة</option>
                                    <option value="sleep">اضطرابات النوم</option>
                                    <option value="treatment_plan">الخطة العلاجية</option>
                                </select>
                                <select
                                    value={questionForm.data.scale_type}
                                    onChange={(e) => questionForm.setData('scale_type', e.target.value)}
                                    className="sm:col-span-2 rounded-xl border-cream-300 text-sm"
                                >
                                    <option value="frequency_0_3">تكرار 0–3</option>
                                    <option value="impact_0_3">تأثير 0–3</option>
                                    <option value="duration_1_5">المدة 1–5</option>
                                    <option value="yes_no_unsure">نعم / لا</option>
                                    <option value="safety">مقياس السلامة</option>
                                    <option value="text">إجابة نصية</option>
                                </select>
                                <input
                                    type="text"
                                    value={questionForm.data.question_text}
                                    onChange={(e) => questionForm.setData('question_text', e.target.value)}
                                    placeholder="اكتب نص السؤال التقييمي الجديد..."
                                    className="sm:col-span-5 rounded-xl border-cream-300 text-sm"
                                    required
                                />
                                <button
                                    type="submit"
                                    className="sm:col-span-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-sakina-700 to-sakina-600 text-white text-sm font-bold hover:opacity-95"
                                >
                                    + إضافة
                                </button>
                            </form>
                        </div>

                        {/* Section Filter Pills */}
                        <div className="flex flex-wrap gap-2">
                            {[
                                { k: 'all', l: 'الكل' },
                                { k: 'general', l: 'العامة (14)' },
                                { k: 'depression', l: 'الاكتئاب (30)' },
                                { k: 'anxiety', l: 'القلق (35)' },
                                { k: 'burnout', l: 'الضغوط (30)' },
                                { k: 'ocd', l: 'الوسواس (21)' },
                                { k: 'ptsd', l: 'الصدمة (20)' },
                                { k: 'sleep', l: 'النوم (12)' },
                                { k: 'treatment_plan', l: 'الخطة العلاجية (12)' },
                            ].map((pill) => (
                                <button
                                    key={pill.k}
                                    type="button"
                                    onClick={() => setQuestionSectionFilter(pill.k)}
                                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                                        questionSectionFilter === pill.k
                                            ? 'bg-gradient-to-r from-sakina-700 to-sakina-600 text-white shadow-xs'
                                            : 'bg-cream-100 text-gray-600 hover:bg-sakina-50'
                                    }`}
                                >
                                    {pill.l}
                                </button>
                            ))}
                        </div>

                        {editingQuestion && (
                            <form onSubmit={saveEditQuestion} className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-3">
                                <div className="text-xs font-bold text-amber-900">تعديل السؤال رقم #{editingQuestion.order_index}</div>
                                <div className="flex flex-col sm:flex-row gap-2">
                                    <select
                                        value={editQuestionForm.data.category}
                                        onChange={(e) => editQuestionForm.setData('category', e.target.value)}
                                        className="rounded-xl border-amber-300 text-sm"
                                    >
                                        <option value="general">الأسئلة العامة</option>
                                        <option value="depression">الاكتئاب</option>
                                        <option value="anxiety">اضطرابات القلق</option>
                                        <option value="burnout">الضغوط والاحتراق</option>
                                        <option value="ocd">الوسواس القهري</option>
                                        <option value="ptsd">اضطراب ما بعد الصدمة</option>
                                        <option value="sleep">اضطرابات النوم</option>
                                        <option value="treatment_plan">الخطة العلاجية</option>
                                    </select>
                                    <input
                                        type="text"
                                        value={editQuestionForm.data.question_text}
                                        onChange={(e) => editQuestionForm.setData('question_text', e.target.value)}
                                        className="flex-1 rounded-xl border-amber-300 text-sm"
                                        required
                                    />
                                    <button type="submit" className="px-4 py-2 rounded-full bg-sakina-700 text-white text-xs font-bold">
                                        حفظ التعديل
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setEditingQuestion(null)}
                                        className="px-4 py-2 rounded-full bg-white border border-cream-300 text-xs font-bold"
                                    >
                                        إلغاء
                                    </button>
                                </div>
                            </form>
                        )}

                        <div className="space-y-2.5">
                            {questions
                                .filter((q) => questionSectionFilter === 'all' || (q.section_key || q.category) === questionSectionFilter)
                                .map((q) => (
                                    <div
                                        key={q.id}
                                        className="p-3.5 rounded-2xl border border-cream-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                    >
                                        <div>
                                            <span className="text-xs font-bold text-sakina-700 bg-sakina-50 px-2.5 py-0.5 rounded-full ml-2">
                                                {q.category_label}
                                            </span>
                                            <span className="text-[11px] font-bold text-sakina-700 bg-sakina-50 px-2 py-0.5 rounded-full ml-2">
                                                {q.scale_type || 'frequency_0_3'}
                                            </span>
                                            <span className="text-sm font-semibold text-sakina-900">
                                                {q.order_index}. {q.question_text}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <button
                                                onClick={() => startEditQuestion(q)}
                                                className="px-3 py-1.5 rounded-full bg-sakina-50 text-sakina-700 text-xs font-bold"
                                            >
                                                تعديل
                                            </button>
                                            <button
                                                onClick={() => router.patch(route('admin.questions.toggle', q.id))}
                                                className={`px-3 py-1.5 rounded-full text-xs font-bold ${
                                                    q.is_active
                                                        ? 'bg-emerald-50 text-emerald-700'
                                                        : 'bg-cream-100 text-gray-500'
                                                }`}
                                            >
                                                {q.is_active ? 'مفعل' : 'معطل'}
                                            </button>
                                            <button
                                                onClick={() => router.delete(route('admin.questions.destroy', q.id))}
                                                className="px-3 py-1.5 rounded-full bg-rose-50 text-rose-700 text-xs font-bold"
                                            >
                                                حذف
                                            </button>
                                        </div>
                                    </div>
                                ))}
                        </div>
                    </div>
                )}

                {/* Tab 5: Dynamic Scoring Rules */}
                {tab === 'rules' && (
                    <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft space-y-5">
                        <div>
                            <h2 className="text-lg font-extrabold text-sakina-900">
                                قواعد احتساب الدرجات والتصنيف الوصفي
                            </h2>
                            <p className="text-xs text-gray-500 mt-0.5">
                                تعديل نطاق الدرجات والتوصيات الإرشادية لكل مستوى
                            </p>
                        </div>
                        <div className="space-y-4">
                            {scoringRules.map((rule) => (
                                <ScoringRuleCard key={rule.id} rule={rule} />
                            ))}
                        </div>
                    </div>
                )}

                {/* Tab 6: Users & Moderators */}
                {tab === 'users' && (
                    <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <h2 className="text-lg font-extrabold text-sakina-900">
                                قائمة الحسابات والمشرفين ({users.length})
                            </h2>
                            {isSuperAdmin && (
                                <button
                                    type="button"
                                    onClick={() => setShowAddAdmin(!showAddAdmin)}
                                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-sakina-700 text-white text-xs font-bold hover:bg-sakina-600 transition shadow-sm"
                                >
                                    <Plus className="w-4 h-4" />
                                    <span>إضافة مشرف جديد (Admin)</span>
                                </button>
                            )}
                        </div>

                        {isSuperAdmin && showAddAdmin && (
                            <form
                                onSubmit={addAdmin}
                                className="p-5 rounded-2xl bg-sakina-50 border border-sakina-200 space-y-4"
                            >
                                <h3 className="text-sm font-extrabold text-sakina-900">
                                    بيانات المشرف الجديد (يُمنح صلاحيات الإدارة دون إدارة المشرفين)
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                    <div>
                                        <label className="block text-[11px] font-bold text-gray-600 mb-1">اسم المشرف</label>
                                        <input
                                            type="text"
                                            value={adminForm.data.name}
                                            onChange={(e) => adminForm.setData('name', e.target.value)}
                                            className="w-full rounded-xl border-cream-300 text-sm"
                                            required
                                        />
                                        {adminForm.errors.name && (
                                            <p className="text-[11px] text-rose-600 mt-1">{adminForm.errors.name}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-bold text-gray-600 mb-1">البريد الإلكتروني</label>
                                        <input
                                            type="email"
                                            value={adminForm.data.email}
                                            onChange={(e) => adminForm.setData('email', e.target.value)}
                                            className="w-full rounded-xl border-cream-300 text-sm"
                                            required
                                        />
                                        {adminForm.errors.email && (
                                            <p className="text-[11px] text-rose-600 mt-1">{adminForm.errors.email}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-bold text-gray-600 mb-1">رقم الجوال (اختياري)</label>
                                        <input
                                            type="text"
                                            value={adminForm.data.phone}
                                            onChange={(e) => adminForm.setData('phone', e.target.value)}
                                            className="w-full rounded-xl border-cream-300 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-bold text-gray-600 mb-1">كلمة المرور</label>
                                        <input
                                            type="password"
                                            value={adminForm.data.password}
                                            onChange={(e) => adminForm.setData('password', e.target.value)}
                                            className="w-full rounded-xl border-cream-300 text-sm"
                                            required
                                        />
                                        {adminForm.errors.password && (
                                            <p className="text-[11px] text-rose-600 mt-1">{adminForm.errors.password}</p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex justify-end gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setShowAddAdmin(false)}
                                        className="px-4 py-2 rounded-full bg-white border border-cream-300 text-xs font-bold text-gray-700"
                                    >
                                        إلغاء
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={adminForm.processing}
                                        className="px-6 py-2 rounded-full bg-sakina-700 text-white text-xs font-bold hover:bg-sakina-600 transition"
                                    >
                                        {adminForm.processing ? 'جاري الإضافة...' : 'حفظ وإضافة المشرف'}
                                    </button>
                                </div>
                            </form>
                        )}

                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-right">
                                <thead className="bg-cream-100 text-sakina-900 text-xs">
                                    <tr>
                                        <th className="p-3 rounded-r-xl">الاسم</th>
                                        <th className="p-3">البريد</th>
                                        <th className="p-3">الدور</th>
                                        <th className="p-3">الحالة</th>
                                        <th className="p-3 rounded-l-xl">إجراء</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-cream-100">
                                    {users.map((u) => {
                                        const canManage =
                                            u.role !== 'super_admin' &&
                                            (u.role !== 'admin' || isSuperAdmin);
                                        return (
                                            <tr key={u.id}>
                                                <td className="p-3 font-bold text-sakina-900">{u.name}</td>
                                                <td className="p-3 text-gray-500">{u.email}</td>
                                                <td className="p-3">
                                                    <span
                                                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                                            u.role === 'super_admin'
                                                                ? 'bg-sakina-700 text-white'
                                                                : 'bg-sakina-50 text-sakina-800 border border-sakina-200'
                                                        }`}
                                                    >
                                                        {u.role === 'super_admin'
                                                            ? 'Super Admin'
                                                            : u.role === 'admin'
                                                            ? 'مشرف (Admin)'
                                                            : u.role === 'specialist'
                                                            ? 'مستشار'
                                                            : 'مستفيد'}
                                                    </span>
                                                </td>
                                                <td className="p-3">
                                                    <span className={`text-xs font-bold ${u.is_active ? 'text-emerald-600' : 'text-rose-600'}`}>
                                                        {u.is_active ? 'نشط' : 'معطل'}
                                                    </span>
                                                </td>
                                                <td className="p-3 flex gap-2">
                                                    {canManage && (
                                                        <>
                                                            <button
                                                                onClick={() => router.patch(route('admin.users.toggle', u.id))}
                                                                className="px-3 py-1 rounded-full border border-cream-300 text-xs font-bold hover:bg-cream-100"
                                                            >
                                                                {u.is_active ? 'تعطيل' : 'تفعيل'}
                                                            </button>
                                                            <button
                                                                onClick={() => {
                                                                    if (confirm('هل تريد حذف هذا الحساب نهائياً؟')) {
                                                                        router.delete(route('admin.users.destroy', u.id));
                                                                    }
                                                                }}
                                                                className="px-3 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-bold hover:bg-rose-100"
                                                            >
                                                                حذف
                                                            </button>
                                                        </>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}

function ScoringRuleCard({ rule }) {
    const form = useForm({
        label: rule.label,
        min_score: rule.min_score,
        max_score: rule.max_score,
        recommendation: rule.recommendation,
    });

    const save = (e) => {
        e.preventDefault();
        form.put(route('admin.scoring-rules.update', rule.id));
    };

    return (
        <form onSubmit={save} className="p-4 rounded-2xl border border-cream-200 bg-cream-50/60 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                    <label className="block text-[11px] font-bold text-gray-600 mb-1">اسم المستوى ({rule.level})</label>
                    <input
                        type="text"
                        value={form.data.label}
                        onChange={(e) => form.setData('label', e.target.value)}
                        className="w-full rounded-xl border-cream-300 text-sm"
                        required
                    />
                </div>
                <div>
                    <label className="block text-[11px] font-bold text-gray-600 mb-1">من درجة</label>
                    <input
                        type="number"
                        value={form.data.min_score}
                        onChange={(e) => form.setData('min_score', e.target.value)}
                        className="w-full rounded-xl border-cream-300 text-sm"
                        required
                    />
                </div>
                <div>
                    <label className="block text-[11px] font-bold text-gray-600 mb-1">إلى درجة</label>
                    <input
                        type="number"
                        value={form.data.max_score}
                        onChange={(e) => form.setData('max_score', e.target.value)}
                        className="w-full rounded-xl border-cream-300 text-sm"
                        required
                    />
                </div>
            </div>
            <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1">الرسالة التوجيهية للمستفيد</label>
                <textarea
                    rows="2"
                    value={form.data.recommendation}
                    onChange={(e) => form.setData('recommendation', e.target.value)}
                    className="w-full rounded-xl border-cream-300 text-sm"
                    required
                />
            </div>
            <button
                type="submit"
                disabled={form.processing}
                className="px-5 py-2 rounded-full bg-sakina-700 text-white text-xs font-bold hover:bg-sakina-600"
            >
                حفظ القاعدة
            </button>
        </form>
    );
}
