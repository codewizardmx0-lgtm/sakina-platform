import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';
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
    AlertTriangle,
    Award,
    BarChart3,
    BookOpen,
    Calendar,
    Check,
    ClipboardList,
    Clock,
    Download,
    Eye,
    Layers,
    Mail,
    PenLine,
    Phone,
    Plus,
    Scale,
    Search,
    ShieldAlert,
    Stethoscope,
    Trash2,
    Users,
    X,
} from 'lucide-react';
import AdminLayout from '@/Layouts/AdminLayout';
import ResponsiveModal from '@/Components/ui/ResponsiveModal';
import ImagePicker from '@/Components/ui/ImagePicker';
import QuestionInput from '@/Components/QuestionInput';
import { getArticleImage, getInitials, getSpecialistImage } from '@/Utils/media';
import { COLOR_PALETTES, getSeverityLabel, getSeverityStyle } from '@/Utils/severity';
import { getSectionIcon, SECTION_ICON_OPTIONS } from '@/Utils/sectionIcons';

const SCALE_TYPE_LABELS = {
    frequency_0_3: 'تكرار الأعراض (0–3)',
    impact_0_3: 'شدة التأثير اليومي (0–3)',
    duration_1_5: 'مدة ظهور الأعراض (1–5)',
    yes_no_unsure: 'نعم / لا / غير متأكد',
    yes_no_with_note: 'نعم / لا مع حقل توضيح',
    ocd_time_0_4: 'الوقت المستغرق يومياً (0–4)',
    choice: 'اختيار واحد مخصص',
    multi_choice: 'اختيار متعدد مخصص',
    safety: 'مقياس السلامة العاجل',
    number: 'إدخال رقمي',
    text: 'إجابة نصية',
};

const PRESET_OPTIONS = {
    freq: [
        { value: 0, label: 'أبداً', sub: '0' },
        { value: 1, label: 'بعض الأيام', sub: '1' },
        { value: 2, label: 'معظم الأيام', sub: '2' },
        { value: 3, label: 'يومياً تقريباً', sub: '3' },
    ],
    impact: [
        { value: 0, label: 'لا يوجد تأثير', sub: '0' },
        { value: 1, label: 'تأثير بسيط', sub: '1' },
        { value: 2, label: 'تأثير متوسط', sub: '2' },
        { value: 3, label: 'تأثير شديد', sub: '3' },
    ],
    yesno: [
        { value: 0, label: 'لا', sub: '0' },
        { value: 1, label: 'نعم', sub: '1' },
        { value: 2, label: 'غير متأكد', sub: '2' },
    ],
    safety: [
        { value: 'no', label: 'لا', sub: '' },
        { value: 'yes_past', label: 'نعم، سابقاً', sub: '' },
        { value: 'yes_now', label: 'نعم، حالياً', sub: '' },
    ],
};

const ARTICLE_STATUS_MAP = {
    approved: { label: 'منشور', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    pending: { label: 'قيد المراجعة', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
    rejected: { label: 'مرفوض', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
};

const ROLE_LABELS = {
    super_admin: { label: 'Super Admin', cls: 'bg-sakina-700 text-white' },
    admin: { label: 'مشرف (Admin)', cls: 'bg-sakina-100 text-sakina-800 border border-sakina-200' },
    specialist: { label: 'مستشار نفسي', cls: 'bg-emerald-50 text-emerald-700 border border-emerald-200' },
    beneficiary: { label: 'مستفيد', cls: 'bg-cream-100 text-gray-700 border border-cream-200' },
};

export default function AdminDashboard({
    stats,
    chartData = { severity: { low: 0, moderate: 0, high: 0 }, axes_dynamic: [] },
    users = [],
    specialists = [],
    articles = [],
    sections = [],
    questions = [],
    scoringRules = [],
    recentAssessments = [],
}) {
    const { auth } = usePage().props;
    const isSuperAdmin = auth?.user?.role === 'super_admin';

    const [tab, setTab] = useState('overview');
    const [questionSectionFilter, setQuestionSectionFilter] = useState('all');
    const [questionSearch, setQuestionSearch] = useState('');
    const [userRoleFilter, setUserRoleFilter] = useState('all');
    const [userSearch, setUserSearch] = useState('');
    const [showAddAdmin, setShowAddAdmin] = useState(false);

    // Floating Modals State
    const [questionModalOpen, setQuestionModalOpen] = useState(false);
    const [editingQuestion, setEditingQuestion] = useState(null);
    const [previewVal, setPreviewVal] = useState(null);

    const [sectionModalOpen, setSectionModalOpen] = useState(false);
    const [editingSection, setEditingSection] = useState(null);

    const [ruleModalOpen, setRuleModalOpen] = useState(false);
    const [editingRule, setEditingRule] = useState(null);

    const [specialistModalOpen, setSpecialistModalOpen] = useState(false);
    const [editingSpecialist, setEditingSpecialist] = useState(null);
    const [viewSpecialist, setViewSpecialist] = useState(null);

    const [viewArticle, setViewArticle] = useState(null);
    const [rejectTarget, setRejectTarget] = useState(null); // { type: 'article' | 'specialist', item }
    const [rejectReason, setRejectReason] = useState('');

    // Forms
    const adminForm = useForm({ name: '', email: '', phone: '', password: '' });

    const sectionForm = useForm({
        key: '',
        label: '',
        english_label: '',
        goal: '',
        icon: 'sparkles',
        type: 'condition',
        order_index: 1,
    });

    const questionForm = useForm({
        category: sections[1]?.key || 'depression',
        sub_section: '',
        question_text: '',
        scale_type: 'frequency_0_3',
        options: [...PRESET_OPTIONS.freq],
        counts_in_score: true,
        counts_in_impact: false,
        is_safety: false,
        is_active: true,
        order_index: 1,
    });

    const ruleForm = useForm({
        label: '',
        section_key: '',
        score_mode: 'percent',
        min_score: 0,
        max_score: 100,
        color: 'emerald',
        severity_group: 'low',
        advice_title: '',
        recommendation: '',
        tips: [''],
        order_index: 1,
    });

    const specialistForm = useForm({
        name: '',
        email: '',
        password: 'password',
        title: 'استشاري نفسي',
        specialty: '',
        experience_years: 5,
        contact_phone: '',
        certificates: '',
        bio: '',
        avatar: '',
    });

    // Dynamic condition options
    const conditionSections = useMemo(() => sections.filter((s) => s.type === 'condition'), [sections]);

    const sectionCounts = useMemo(() => {
        const map = { all: questions.length };
        questions.forEach((q) => {
            const k = q.section_key || q.category;
            map[k] = (map[k] || 0) + 1;
        });
        return map;
    }, [questions]);

    // Detect overlaps / gaps in global percent scoring rules
    const rulesWarnings = useMemo(() => {
        const globalPercent = scoringRules
            .filter((r) => !r.section_key && r.score_mode === 'percent')
            .sort((a, b) => a.min_score - b.min_score);
        const warnings = [];
        for (let i = 1; i < globalPercent.length; i++) {
            const prev = globalPercent[i - 1];
            const curr = globalPercent[i];
            if (curr.min_score <= prev.max_score) {
                warnings.push(`تداخل بين «${prev.label}» (${prev.min_score}–${prev.max_score}%) و«${curr.label}» (${curr.min_score}–${curr.max_score}%).`);
            } else if (curr.min_score > prev.max_score + 1) {
                warnings.push(`فجوة بين «${prev.label}» (${prev.max_score}%) و«${curr.label}» (${curr.min_score}%).`);
            }
        }
        return warnings;
    }, [scoringRules]);

    // Filtered Lists
    const filteredQuestions = useMemo(() => {
        return questions.filter((q) => {
            const matchSec = questionSectionFilter === 'all' || (q.section_key || q.category) === questionSectionFilter;
            const matchTxt = !questionSearch.trim() || q.question_text.toLowerCase().includes(questionSearch.toLowerCase());
            return matchSec && matchTxt;
        });
    }, [questions, questionSectionFilter, questionSearch]);

    const filteredUsers = useMemo(() => {
        return users.filter((u) => {
            const matchRole = userRoleFilter === 'all' || u.role === userRoleFilter;
            const term = userSearch.trim().toLowerCase();
            const matchTxt = !term || u.name.toLowerCase().includes(term) || u.email.toLowerCase().includes(term);
            return matchRole && matchTxt;
        });
    }, [users, userRoleFilter, userSearch]);

    const navItems = [
        { id: 'overview', label: 'نظرة عامة والتحليلات', badge: stats.safety_flagged_assessments, icon: BarChart3 },
        { id: 'sections', label: 'الأنواع والأقسام', badge: 0, icon: Layers },
        { id: 'questions', label: 'أسئلة المقاييس', badge: 0, icon: ClipboardList },
        { id: 'rules', label: 'قواعد الدرجات والنتائج', badge: 0, icon: Scale },
        { id: 'specialists', label: 'المستشارون والاعتماد', badge: stats.pending_specialists, icon: Stethoscope },
        { id: 'articles', label: 'المقالات التوعوية', badge: stats.pending_articles, icon: BookOpen },
        { id: 'users', label: 'المستخدمون والمشرفون', badge: 0, icon: Users },
    ];

    const severityChartData = [
        { name: 'طبيعي / منخفض', value: chartData.severity?.low || 0, color: '#059669' },
        { name: 'متوسط', value: chartData.severity?.moderate || 0, color: '#D97706' },
        { name: 'خطير / مرتفع', value: chartData.severity?.high || 0, color: '#E11D48' },
    ];

    // Modal Openers
    const openNewQuestion = () => {
        setEditingQuestion(null);
        setPreviewVal(null);
        const defaultSec = questionSectionFilter !== 'all' ? questionSectionFilter : (conditionSections[0]?.key || sections[0]?.key || 'depression');
        questionForm.setData({
            category: defaultSec,
            sub_section: 'أسئلة مضافة من الإدارة',
            question_text: '',
            scale_type: 'frequency_0_3',
            options: [...PRESET_OPTIONS.freq],
            counts_in_score: !['general', 'treatment_plan'].includes(defaultSec),
            counts_in_impact: false,
            is_safety: false,
            is_active: true,
            order_index: (sectionCounts[defaultSec] || 0) + 1,
        });
        setQuestionModalOpen(true);
    };

    const openEditQuestion = (q) => {
        setEditingQuestion(q);
        setPreviewVal(null);
        const existingOpts = Array.isArray(q.options) && q.options.length > 0
            ? q.options.map((o) => ({ value: o.value, label: o.label, sub: o.sub ?? '' }))
            : q.scale_type === 'impact_0_3'
            ? [...PRESET_OPTIONS.impact]
            : q.scale_type === 'yes_no_unsure'
            ? [...PRESET_OPTIONS.yesno]
            : q.scale_type === 'safety'
            ? [...PRESET_OPTIONS.safety]
            : [...PRESET_OPTIONS.freq];

        questionForm.setData({
            category: q.section_key || q.category,
            sub_section: q.sub_section || '',
            question_text: q.question_text,
            scale_type: q.scale_type || 'frequency_0_3',
            options: existingOpts,
            counts_in_score: Boolean(q.counts_in_score),
            counts_in_impact: Boolean(q.counts_in_impact),
            is_safety: Boolean(q.is_safety),
            is_active: Boolean(q.is_active),
            order_index: q.order_index || 1,
        });
        setQuestionModalOpen(true);
    };

    const submitQuestion = (e) => {
        e.preventDefault();
        const needsOptions = !['number', 'text'].includes(questionForm.data.scale_type);
        const payload = {
            ...questionForm.data,
            options: needsOptions
                ? questionForm.data.options.filter((o) => String(o.label || '').trim() !== '')
                : null,
        };
        if (editingQuestion) {
            router.put(route('admin.questions.update', editingQuestion.id), payload, {
                onSuccess: () => setQuestionModalOpen(false),
            });
        } else {
            router.post(route('admin.questions.store'), payload, {
                onSuccess: () => setQuestionModalOpen(false),
            });
        }
    };

    const openNewSection = () => {
        setEditingSection(null);
        sectionForm.setData({
            key: '',
            label: '',
            english_label: '',
            goal: '',
            icon: 'sparkles',
            type: 'condition',
            order_index: conditionSections.length + 1,
        });
        setSectionModalOpen(true);
    };

    const openEditSection = (sec) => {
        setEditingSection(sec);
        sectionForm.setData({
            key: sec.key,
            label: sec.label,
            english_label: sec.english_label || '',
            goal: sec.goal || '',
            icon: sec.icon || 'sparkles',
            type: sec.type,
            order_index: sec.order_index || 1,
        });
        setSectionModalOpen(true);
    };

    const submitSection = (e) => {
        e.preventDefault();
        if (editingSection) {
            sectionForm.put(route('admin.sections.update', editingSection.id), {
                onSuccess: () => setSectionModalOpen(false),
            });
        } else {
            sectionForm.post(route('admin.sections.store'), {
                onSuccess: () => setSectionModalOpen(false),
            });
        }
    };

    const openNewRule = () => {
        setEditingRule(null);
        ruleForm.setData({
            label: '',
            section_key: '',
            score_mode: 'percent',
            min_score: 0,
            max_score: 20,
            color: 'emerald',
            severity_group: 'low',
            advice_title: '',
            recommendation: '',
            tips: [''],
            order_index: scoringRules.length + 1,
        });
        setRuleModalOpen(true);
    };

    const openEditRule = (rule) => {
        setEditingRule(rule);
        ruleForm.setData({
            label: rule.label || '',
            section_key: rule.section_key || '',
            score_mode: rule.score_mode || 'percent',
            min_score: rule.min_score ?? 0,
            max_score: rule.max_score ?? 100,
            color: rule.color || (rule.severity_group === 'low' ? 'emerald' : rule.severity_group === 'high' ? 'rose' : 'amber'),
            severity_group: rule.severity_group || rule.level || 'moderate',
            advice_title: rule.advice_title || '',
            recommendation: rule.recommendation || '',
            tips: Array.isArray(rule.tips) && rule.tips.length > 0 ? [...rule.tips] : [''],
            order_index: rule.order_index || 1,
        });
        setRuleModalOpen(true);
    };

    const submitRule = (e) => {
        e.preventDefault();
        if (editingRule) {
            ruleForm.put(route('admin.scoring-rules.update', editingRule.id), {
                onSuccess: () => setRuleModalOpen(false),
            });
        } else {
            ruleForm.post(route('admin.scoring-rules.store'), {
                onSuccess: () => setRuleModalOpen(false),
            });
        }
    };

    const openNewSpecialist = () => {
        setEditingSpecialist(null);
        specialistForm.setData({
            name: '',
            email: '',
            password: 'password',
            title: 'استشاري نفسي',
            specialty: '',
            experience_years: 5,
            contact_phone: '',
            certificates: '',
            bio: '',
            avatar: '',
        });
        setSpecialistModalOpen(true);
    };

    const openEditSpecialist = (sp) => {
        setEditingSpecialist(sp);
        specialistForm.setData({
            name: sp.user?.name || '',
            email: sp.user?.email || '',
            password: '',
            title: sp.title || '',
            specialty: sp.specialty || '',
            experience_years: sp.experience_years || 1,
            contact_phone: sp.contact_phone || '',
            certificates: sp.certificates || '',
            bio: sp.bio || '',
            avatar: sp.avatar || '',
        });
        setSpecialistModalOpen(true);
    };

    const submitSpecialist = (e) => {
        e.preventDefault();
        if (editingSpecialist) {
            specialistForm.put(route('admin.specialists.update', editingSpecialist.id), {
                onSuccess: () => setSpecialistModalOpen(false),
            });
        } else {
            specialistForm.post(route('admin.specialists.store'), {
                onSuccess: () => setSpecialistModalOpen(false),
            });
        }
    };

    const submitReject = (e) => {
        e.preventDefault();
        if (!rejectTarget) return;
        const routeName = rejectTarget.type === 'article' ? 'admin.articles.reject' : 'admin.specialists.reject';
        router.patch(
            route(routeName, rejectTarget.item.id),
            { rejection_reason: rejectReason },
            {
                onSuccess: () => {
                    setRejectTarget(null);
                    setRejectReason('');
                    setViewArticle(null);
                    setViewSpecialist(null);
                },
            }
        );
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
                        <div className="text-xs font-bold text-gray-500">الأسئلة / المقالات المنشورة</div>
                        <div className="text-3xl font-extrabold text-emerald-700 mt-1">
                            {questions.length} <span className="text-sm font-bold text-gray-400">/ {stats.approved_articles}</span>
                        </div>
                    </div>
                </div>

                {/* Safety Alert Summary */}
                {stats.safety_flagged_assessments > 0 && (
                    <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-bold flex items-center gap-2.5">
                        <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0" />
                        <span>
                            يوجد ({stats.safety_flagged_assessments}) تقييمات فعّلت تنبيه السلامة العاجل — يرجى مراجعة الجدول أدناه أو التصدير الإحصائي.
                        </span>
                    </div>
                )}

                {/* TAB 0: OVERVIEW */}
                {tab === 'overview' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                        <div className="flex justify-end">
                            <a
                                href={route('admin.export.assessments')}
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-sakina-700 text-white text-xs font-bold hover:bg-sakina-600 transition shadow-sm"
                            >
                                <Download className="w-4 h-4" />
                                <span>تصدير الإحصائيات المجهولة (CSV / Excel)</span>
                            </a>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft space-y-4">
                                <div>
                                    <h2 className="text-lg font-extrabold text-sakina-900">توزيع مستويات نتائج التقييم</h2>
                                    <p className="text-xs text-gray-500 mt-0.5">نسب الحالات المسجلة عبر مقاييس سكينة</p>
                                </div>
                                <div className="h-60 w-full" dir="ltr">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie data={severityChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={52} outerRadius={82} paddingAngle={4}>
                                                {severityChartData.map((entry) => (
                                                    <Cell key={entry.name} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px', direction: 'rtl' }} />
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

                            <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft space-y-4">
                                <div>
                                    <h2 className="text-lg font-extrabold text-sakina-900">متوسط نسبة الأعراض لكل حالة (ديناميكي)</h2>
                                    <p className="text-xs text-gray-500 mt-0.5">يعرض جميع الأنواع المفعّلة بنسبة مئوية موحدة (0–100%)</p>
                                </div>
                                <div className="h-64 w-full" dir="ltr">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={chartData.axes_dynamic || []} margin={{ top: 10, right: 12, left: -18, bottom: 20 }}>
                                            <CartesianGrid strokeDasharray="4 4" stroke="#E6DFD3" />
                                            <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#374151' }} interval={0} angle={-12} textAnchor="end" />
                                            <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#6B7280' }} />
                                            <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px', direction: 'rtl' }} />
                                            <Bar dataKey="avg" name="المتوسط %" fill="#1B4D3E" radius={[8, 8, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>

                        {/* Recent Assessments Table */}
                        <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft space-y-4">
                            <h2 className="text-lg font-extrabold text-sakina-900">
                                أحدث التقييمات المسجلة ({recentAssessments.length})
                            </h2>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-right">
                                    <thead className="bg-cream-100 text-sakina-900 text-xs">
                                        <tr>
                                            <th className="p-3 rounded-r-xl">المستفيد</th>
                                            <th className="p-3">الحالة</th>
                                            <th className="p-3">الدرجة</th>
                                            <th className="p-3">النتيجة</th>
                                            <th className="p-3">السلامة</th>
                                            <th className="p-3 rounded-l-xl">التاريخ</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-cream-100">
                                        {recentAssessments.map((a) => {
                                            const st = getSeverityStyle(a.result_color, a.severity_level);
                                            return (
                                                <tr key={a.id}>
                                                    <td className="p-3 font-bold text-sakina-900">{a.user?.name || '—'}</td>
                                                    <td className="p-3 text-xs text-gray-600">{a.condition_label}</td>
                                                    <td className="p-3 font-bold text-xs">{a.symptom_score} / {a.symptom_max_score}</td>
                                                    <td className="p-3">
                                                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${st.pill}`}>
                                                            {getSeverityLabel(a)}
                                                        </span>
                                                    </td>
                                                    <td className="p-3 text-xs">
                                                        {a.safety_flagged ? (
                                                            <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white font-bold">عاجل</span>
                                                        ) : (
                                                            <span className="text-emerald-700 font-bold">آمن</span>
                                                        )}
                                                    </td>
                                                    <td className="p-3 text-xs text-gray-500">{new Date(a.created_at).toLocaleDateString('ar-EG')}</td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* TAB 1: SECTIONS / CONDITIONS MANAGEMENT */}
                {tab === 'sections' && (
                    <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-lg font-extrabold text-sakina-900">
                                    إدارة الأنواع والحالات النفسية والأقسام ({sections.length})
                                </h2>
                                <p className="text-xs text-gray-500 mt-0.5">
                                    أضف أو عدّل أو احذف أي حالة نفسية (تظهر فوراً في التقييم وفي قوائم إضافة الأسئلة)
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={openNewSection}
                                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-sakina-700 text-white text-xs font-bold hover:bg-sakina-600 shadow-sm"
                            >
                                <Plus className="w-4 h-4" />
                                <span>إضافة نوع / حالة جديدة</span>
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {sections.map((sec) => {
                                const Icon = getSectionIcon(sec.icon);
                                const qCount = sectionCounts[sec.key] || 0;
                                const isCore = sec.key === 'general' || sec.key === 'treatment_plan';
                                return (
                                    <div key={sec.id} className="p-5 rounded-2xl border border-cream-200 bg-cream-50/50 flex flex-col justify-between gap-4">
                                        <div>
                                            <div className="flex items-center justify-between gap-2 mb-3">
                                                <div className="w-10 h-10 rounded-xl bg-sakina-100 text-sakina-700 flex items-center justify-center">
                                                    <Icon className="w-5 h-5" />
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <span className="px-2.5 py-0.5 rounded-full bg-white border border-sakina-200 text-[11px] font-bold text-sakina-800">
                                                        {qCount} سؤالاً
                                                    </span>
                                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${sec.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-200 text-gray-600'}`}>
                                                        {sec.is_active ? 'مفعّل' : 'معطل'}
                                                    </span>
                                                </div>
                                            </div>
                                            <h3 className="font-extrabold text-sakina-900">{sec.label}</h3>
                                            <p className="text-[11px] text-sakina-600 font-semibold mt-0.5">
                                                {sec.type === 'general' ? 'قسم عام' : sec.type === 'treatment_plan' ? 'قسم الخطة العلاجية' : 'حالة تشخيصية'} • {sec.key}
                                            </p>
                                            {sec.goal && <p className="text-xs text-gray-600 mt-2 leading-relaxed">{sec.goal}</p>}
                                        </div>
                                        <div className="flex flex-wrap gap-2 pt-3 border-t border-cream-200">
                                            <button type="button" onClick={() => openEditSection(sec)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-sakina-50 text-sakina-800 text-xs font-bold hover:bg-sakina-100">
                                                <PenLine className="w-3.5 h-3.5" /> تعديل
                                            </button>
                                            <button type="button" onClick={() => router.patch(route('admin.sections.toggle', sec.id))} className="px-3 py-1.5 rounded-full bg-white border border-cream-300 text-xs font-bold text-gray-700 hover:bg-cream-100">
                                                {sec.is_active ? 'تعطيل' : 'تفعيل'}
                                            </button>
                                            {!isCore && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        if (confirm(`هل أنت متأكد من حذف «${sec.label}» وجميع الأسئلة المرتبطة به (${qCount} سؤالاً)؟`)) {
                                                            router.delete(route('admin.sections.destroy', sec.id));
                                                        }
                                                    }}
                                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-rose-50 text-rose-700 text-xs font-bold hover:bg-rose-100"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" /> حذف
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* TAB 2: DYNAMIC QUESTIONS WITH FLOATING MODAL */}
                {tab === 'questions' && (
                    <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-lg font-extrabold text-sakina-900">
                                    إدارة أسئلة المقاييس النفسية ({questions.length} سؤالاً)
                                </h2>
                                <p className="text-xs text-gray-500 mt-0.5">
                                    أنشئ أسئلة مع تحكم كامل في نوع السؤال، عدد الخيارات، نصوصها، وقيمها الرقمية
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={openNewQuestion}
                                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-sakina-700 text-white text-xs sm:text-sm font-bold hover:bg-sakina-600 shadow-md"
                            >
                                <Plus className="w-4 h-4" />
                                <span>إنشاء سؤال جديد</span>
                            </button>
                        </div>

                        {/* Search + Dynamic Section Filter Pills */}
                        <div className="space-y-3">
                            <div className="relative max-w-md">
                                <Search className="w-4 h-4 text-sakina-600 absolute right-3.5 top-3" />
                                <input
                                    type="text"
                                    value={questionSearch}
                                    onChange={(e) => setQuestionSearch(e.target.value)}
                                    placeholder="ابحث داخل نصوص الأسئلة..."
                                    className="w-full rounded-full border-cream-300 text-sm py-2 pr-10 pl-4"
                                />
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    onClick={() => setQuestionSectionFilter('all')}
                                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                                        questionSectionFilter === 'all' ? 'bg-sakina-700 text-white shadow-xs' : 'bg-cream-100 text-gray-600 hover:bg-sakina-50'
                                    }`}
                                >
                                    الكل ({sectionCounts.all || 0})
                                </button>
                                {sections.map((sec) => (
                                    <button
                                        key={sec.key}
                                        type="button"
                                        onClick={() => setQuestionSectionFilter(sec.key)}
                                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                                            questionSectionFilter === sec.key ? 'bg-sakina-700 text-white shadow-xs' : 'bg-cream-100 text-gray-600 hover:bg-sakina-50'
                                        }`}
                                    >
                                        {sec.label} ({sectionCounts[sec.key] || 0})
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-2.5">
                            {filteredQuestions.map((q) => (
                                <div key={q.id} className="p-4 rounded-2xl border border-cream-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div className="space-y-1">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            <span className="text-[11px] font-bold text-sakina-800 bg-sakina-50 border border-sakina-200 px-2.5 py-0.5 rounded-full">
                                                {q.category_label}
                                            </span>
                                            <span className="text-[11px] font-bold text-gray-600 bg-cream-100 px-2 py-0.5 rounded-full">
                                                {SCALE_TYPE_LABELS[q.scale_type] || q.scale_type}
                                            </span>
                                            {q.is_safety && <span className="text-[10px] font-bold bg-rose-100 text-rose-800 px-2 py-0.5 rounded-full">سلامة</span>}
                                            {q.counts_in_score && <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">يُحتسب</span>}
                                            {q.counts_in_impact && <span className="text-[10px] font-bold bg-amber-50 text-amber-800 px-2 py-0.5 rounded-full">تأثير</span>}
                                        </div>
                                        <p className="text-sm font-bold text-sakina-900">
                                            {q.order_index}. {q.question_text}
                                        </p>
                                        {Array.isArray(q.options) && q.options.length > 0 && (
                                            <div className="flex flex-wrap gap-1 pt-0.5">
                                                {q.options.map((opt, idx) => (
                                                    <span key={idx} className="text-[10px] px-2 py-0.5 rounded-md bg-cream-50 border border-cream-200 text-gray-600">
                                                        {opt.label} ({opt.value})
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <button type="button" onClick={() => openEditQuestion(q)} className="px-3 py-1.5 rounded-full bg-sakina-50 text-sakina-800 text-xs font-bold hover:bg-sakina-100">
                                            تعديل
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => router.patch(route('admin.questions.toggle', q.id))}
                                            className={`px-3 py-1.5 rounded-full text-xs font-bold ${q.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-cream-100 text-gray-500'}`}
                                        >
                                            {q.is_active ? 'مفعّل' : 'معطل'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (confirm('هل أنت متأكد من حذف هذا السؤال؟')) {
                                                    router.delete(route('admin.questions.destroy', q.id));
                                                }
                                            }}
                                            className="px-3 py-1.5 rounded-full bg-rose-50 text-rose-700 text-xs font-bold hover:bg-rose-100"
                                        >
                                            حذف
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* TAB 3: UNLIMITED DYNAMIC SCORING RULES */}
                {tab === 'rules' && (
                    <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-lg font-extrabold text-sakina-900">
                                    قواعد احتساب الدرجات وتقسيم النتائج ({scoringRules.length} نطاقاً)
                                </h2>
                                <p className="text-xs text-gray-500 mt-0.5">
                                    أضف أي عدد من النتائج (مثلاً لكل درجتين تقييم أو بالنسبة المئوية) وتُطبَّق فعلياً على تقارير المستفيدين
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={openNewRule}
                                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-sakina-700 text-white text-xs sm:text-sm font-bold hover:bg-sakina-600 shadow-md"
                            >
                                <Plus className="w-4 h-4" />
                                <span>إضافة نطاق نتيجة جديد</span>
                            </button>
                        </div>

                        {rulesWarnings.length > 0 && (
                            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold space-y-1">
                                <div className="flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-amber-600" /> تنبيه فحص النطاقات:</div>
                                {rulesWarnings.map((w, i) => <div key={i} className="pr-6">• {w}</div>)}
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {scoringRules.map((rule) => {
                                const st = getSeverityStyle(rule.color, rule.severity_group);
                                const secLabel = rule.section_key
                                    ? (sections.find((s) => s.key === rule.section_key)?.label || rule.section_key)
                                    : 'عامة (كل الحالات)';
                                const unit = rule.score_mode === 'raw' ? 'درجة' : '%';
                                return (
                                    <div key={rule.id} className={`rounded-3xl p-5 border-2 flex flex-col justify-between gap-4 ${st.bg}`}>
                                        <div className="space-y-2">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <span className={`px-3.5 py-1 rounded-full text-xs font-extrabold ${st.badge}`}>
                                                    {rule.label}
                                                </span>
                                                <span className="px-3 py-1 rounded-full bg-white/80 text-gray-800 text-xs font-extrabold">
                                                    من {rule.min_score} إلى {rule.max_score} {unit}
                                                </span>
                                            </div>
                                            <div className="text-[11px] font-bold opacity-80">
                                                النطاق: {secLabel} • نوع القياس: {rule.score_mode === 'raw' ? 'درجة مباشرة' : 'نسبة مئوية'}
                                            </div>
                                            <p className="text-xs sm:text-sm font-semibold leading-relaxed">
                                                {rule.recommendation}
                                            </p>
                                            {Array.isArray(rule.tips) && rule.tips.length > 0 && (
                                                <div className="bg-white/70 rounded-2xl p-3 space-y-1 text-xs">
                                                    <div className="font-extrabold text-sakina-900">{rule.advice_title || 'النصائح المرفقة'}:</div>
                                                    {rule.tips.map((t, i) => <div key={i}>• {t}</div>)}
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex gap-2 pt-2 border-t border-black/10">
                                            <button type="button" onClick={() => openEditRule(rule)} className="px-4 py-1.5 rounded-full bg-white text-sakina-900 text-xs font-bold shadow-xs hover:bg-cream-50">
                                                تعديل
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (confirm(`هل تريد حذف نطاق «${rule.label}»؟`)) {
                                                        router.delete(route('admin.scoring-rules.destroy', rule.id));
                                                    }
                                                }}
                                                className="px-4 py-1.5 rounded-full bg-rose-600/10 text-rose-800 text-xs font-bold hover:bg-rose-600/20"
                                            >
                                                حذف
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* TAB 4: SPECIALISTS (FULL DETAILS, AVATAR, EDIT, REJECT REASON) */}
                {tab === 'specialists' && (
                    <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <h2 className="text-lg font-extrabold text-sakina-900">
                                اعتماد وإدارة المستشارين النفسيين ({specialists.length})
                            </h2>
                            <button
                                type="button"
                                onClick={openNewSpecialist}
                                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-sakina-700 text-white text-xs font-bold hover:bg-sakina-600"
                            >
                                <Plus className="w-4 h-4" />
                                <span>إضافة مستشار جديد</span>
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {specialists.map((sp, idx) => (
                                <div key={sp.id} className="p-5 rounded-2xl border border-cream-200 bg-cream-50/40 flex flex-col justify-between gap-4">
                                    <div className="flex items-start gap-3.5">
                                        <img
                                            src={getSpecialistImage(sp.user?.name, idx, sp.avatar)}
                                            alt={sp.user?.name}
                                            className="w-16 h-16 rounded-full object-cover border-2 border-sakina-200 shrink-0"
                                        />
                                        <div className="min-w-0 flex-1 space-y-1">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <h3 className="font-extrabold text-sakina-900">{sp.user?.name}</h3>
                                                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${sp.is_approved ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-800 border border-amber-200'}`}>
                                                    {sp.is_approved ? 'معتمد' : 'بانتظار الاعتماد'}
                                                </span>
                                            </div>
                                            <p className="text-xs font-semibold text-sakina-700">{sp.title} • {sp.specialty}</p>
                                            <p className="text-xs text-gray-600 line-clamp-2">{sp.bio}</p>
                                            <div className="flex flex-wrap gap-3 text-[11px] text-gray-500 font-semibold pt-1">
                                                <span className="inline-flex items-center gap-1"><Mail className="w-3 h-3" /> {sp.user?.email}</span>
                                                <span className="inline-flex items-center gap-1 text-sakina-700"><Phone className="w-3 h-3" /> {sp.contact_phone}</span>
                                            </div>
                                            {sp.rejection_reason && !sp.is_approved && (
                                                <p className="text-[11px] text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200 mt-1">
                                                    سبب الإيقاف: {sp.rejection_reason}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap gap-2 pt-3 border-t border-cream-200">
                                        <button type="button" onClick={() => setViewSpecialist({ sp, idx })} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-cream-300 text-xs font-bold text-sakina-900 hover:bg-cream-100">
                                            <Eye className="w-3.5 h-3.5" /> التفاصيل الكاملة
                                        </button>
                                        <button type="button" onClick={() => openEditSpecialist(sp)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-sakina-50 text-sakina-800 text-xs font-bold hover:bg-sakina-100">
                                            <PenLine className="w-3.5 h-3.5" /> تعديل
                                        </button>
                                        {!sp.is_approved ? (
                                            <button type="button" onClick={() => router.patch(route('admin.specialists.approve', sp.id))} className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-sakina-700 text-white text-xs font-bold hover:bg-sakina-600">
                                                <Check className="w-3.5 h-3.5" /> اعتماد
                                            </button>
                                        ) : (
                                            <button type="button" onClick={() => { setRejectTarget({ type: 'specialist', item: sp }); setRejectReason(sp.rejection_reason || ''); }} className="px-3.5 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold">
                                                إيقاف بسبب
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (confirm('هل أنت متأكد من حذف هذا المستشار وحسابه؟')) {
                                                    router.delete(route('admin.specialists.destroy', sp.id));
                                                }
                                            }}
                                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold hover:bg-rose-100"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" /> حذف
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* TAB 5: ARTICLES (FULL PREVIEW, COVER, ARABIC STATUS, REJECT REASON, DELETE) */}
                {tab === 'articles' && (
                    <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft space-y-4">
                        <h2 className="text-lg font-extrabold text-sakina-900">
                            مراجعة واعتماد المقالات التوعوية ({articles.length})
                        </h2>
                        <div className="space-y-3">
                            {articles.map((art, idx) => {
                                const st = ARTICLE_STATUS_MAP[art.status] || ARTICLE_STATUS_MAP.pending;
                                return (
                                    <div key={art.id} className="p-4 rounded-2xl border border-cream-200 bg-cream-50/30 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                                        <div className="flex items-start gap-3.5 min-w-0">
                                            <img
                                                src={getArticleImage(art.category, idx, art.cover_image)}
                                                alt={art.title}
                                                className="w-24 h-16 rounded-xl object-cover border border-cream-200 shrink-0"
                                            />
                                            <div className="space-y-1 min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="font-extrabold text-sakina-900">{art.title}</span>
                                                    <span className="px-2.5 py-0.5 rounded-full bg-sakina-50 text-sakina-700 border border-sakina-200 text-[11px] font-bold">
                                                        {art.category}
                                                    </span>
                                                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${st.cls}`}>
                                                        {st.label}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-gray-600 line-clamp-2">{art.summary}</p>
                                                <div className="flex flex-wrap gap-3 text-[11px] text-gray-500">
                                                    <span>بقلم: {art.author?.name}</span>
                                                    <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" /> {art.reading_time} دقائق</span>
                                                    <span className="inline-flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(art.created_at).toLocaleDateString('ar-EG')}</span>
                                                </div>
                                                {art.rejection_reason && art.status === 'rejected' && (
                                                    <p className="text-[11px] text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200 mt-1">
                                                        سبب الرفض: {art.rejection_reason}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex flex-wrap gap-2 shrink-0">
                                            <button type="button" onClick={() => setViewArticle({ art, idx })} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-cream-300 text-xs font-bold text-sakina-900 hover:bg-cream-100">
                                                <Eye className="w-3.5 h-3.5" /> معاينة كاملة
                                            </button>
                                            {art.status !== 'approved' && (
                                                <button type="button" onClick={() => router.patch(route('admin.articles.approve', art.id))} className="px-3.5 py-1.5 rounded-full bg-sakina-700 text-white text-xs font-bold">
                                                    اعتماد ونشر
                                                </button>
                                            )}
                                            {art.status !== 'rejected' && (
                                                <button type="button" onClick={() => { setRejectTarget({ type: 'article', item: art }); setRejectReason(art.rejection_reason || ''); }} className="px-3.5 py-1.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold">
                                                    رفض بسبب
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (confirm('هل تريد حذف هذا المقال نهائياً؟')) {
                                                        router.delete(route('admin.articles.destroy', art.id));
                                                    }
                                                }}
                                                className="px-3 py-1.5 rounded-full bg-rose-50 text-rose-700 text-xs font-bold hover:bg-rose-100"
                                            >
                                                حذف
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* TAB 6: USERS & MODERATORS (Super Admin = Admin + add regular Admins) */}
                {tab === 'users' && (
                    <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <h2 className="text-lg font-extrabold text-sakina-900">
                                قائمة الحسابات والمشرفين ({filteredUsers.length} / {users.length})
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

                        {/* Search + Role Filters */}
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="relative flex-1 min-w-[220px] max-w-sm">
                                <Search className="w-4 h-4 text-sakina-600 absolute right-3.5 top-3" />
                                <input
                                    type="text"
                                    value={userSearch}
                                    onChange={(e) => setUserSearch(e.target.value)}
                                    placeholder="بحث بالاسم أو البريد..."
                                    className="w-full rounded-full border-cream-300 text-sm py-2 pr-10 pl-4"
                                />
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                {[
                                    { k: 'all', l: 'الكل' },
                                    { k: 'beneficiary', l: 'المستفيدون' },
                                    { k: 'specialist', l: 'المستشارون' },
                                    { k: 'admin', l: 'المشرفون' },
                                    { k: 'super_admin', l: 'Super Admin' },
                                ].map((f) => (
                                    <button
                                        key={f.k}
                                        type="button"
                                        onClick={() => setUserRoleFilter(f.k)}
                                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${userRoleFilter === f.k ? 'bg-sakina-700 text-white' : 'bg-cream-100 text-gray-600 hover:bg-sakina-50'}`}
                                    >
                                        {f.l}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {isSuperAdmin && showAddAdmin && (
                            <form onSubmit={addAdmin} className="p-5 rounded-2xl bg-sakina-50 border border-sakina-200 space-y-4">
                                <h3 className="text-sm font-extrabold text-sakina-900">
                                    إضافة مشرف جديد (نفس صلاحيات الإدارة باستثناء إضافة/إدارة المشرفين)
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                    <div>
                                        <label className="block text-[11px] font-bold text-gray-600 mb-1">اسم المشرف</label>
                                        <input type="text" value={adminForm.data.name} onChange={(e) => adminForm.setData('name', e.target.value)} className="w-full rounded-xl border-cream-300 text-sm" required />
                                        {adminForm.errors.name && <p className="text-[11px] text-rose-600 mt-1">{adminForm.errors.name}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-bold text-gray-600 mb-1">البريد الإلكتروني</label>
                                        <input type="email" value={adminForm.data.email} onChange={(e) => adminForm.setData('email', e.target.value)} className="w-full rounded-xl border-cream-300 text-sm" required />
                                        {adminForm.errors.email && <p className="text-[11px] text-rose-600 mt-1">{adminForm.errors.email}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-bold text-gray-600 mb-1">رقم الجوال (اختياري)</label>
                                        <input type="text" value={adminForm.data.phone} onChange={(e) => adminForm.setData('phone', e.target.value)} className="w-full rounded-xl border-cream-300 text-sm" />
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-bold text-gray-600 mb-1">كلمة المرور</label>
                                        <input type="password" value={adminForm.data.password} onChange={(e) => adminForm.setData('password', e.target.value)} className="w-full rounded-xl border-cream-300 text-sm" required />
                                        {adminForm.errors.password && <p className="text-[11px] text-rose-600 mt-1">{adminForm.errors.password}</p>}
                                    </div>
                                </div>
                                <div className="flex justify-end gap-2">
                                    <button type="button" onClick={() => setShowAddAdmin(false)} className="px-4 py-2 rounded-full bg-white border border-cream-300 text-xs font-bold text-gray-700">إلغاء</button>
                                    <button type="submit" disabled={adminForm.processing} className="px-6 py-2 rounded-full bg-sakina-700 text-white text-xs font-bold hover:bg-sakina-600 transition">
                                        {adminForm.processing ? 'جاري الإضافة...' : 'حفظ وإضافة المشرف'}
                                    </button>
                                </div>
                            </form>
                        )}

                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-right">
                                <thead className="bg-cream-100 text-sakina-900 text-xs">
                                    <tr>
                                        <th className="p-3 rounded-r-xl">المستخدم</th>
                                        <th className="p-3">البريد</th>
                                        <th className="p-3">الدور</th>
                                        <th className="p-3">النشاط</th>
                                        <th className="p-3">الحالة</th>
                                        <th className="p-3 rounded-l-xl">إجراء</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-cream-100">
                                    {filteredUsers.map((u) => {
                                        const canManage = u.role !== 'super_admin' && (u.role !== 'admin' || isSuperAdmin);
                                        const rb = ROLE_LABELS[u.role] || ROLE_LABELS.beneficiary;
                                        return (
                                            <tr key={u.id}>
                                                <td className="p-3">
                                                    <div className="flex items-center gap-2.5">
                                                        {u.avatar ? (
                                                            <img src={u.avatar} alt={u.name} className="w-8 h-8 rounded-full object-cover border border-sakina-200" />
                                                        ) : (
                                                            <span className="w-8 h-8 rounded-full bg-sakina-100 text-sakina-800 text-[10px] font-extrabold flex items-center justify-center">
                                                                {getInitials(u.name)}
                                                            </span>
                                                        )}
                                                        <span className="font-bold text-sakina-900">{u.name}</span>
                                                    </div>
                                                </td>
                                                <td className="p-3 text-gray-500 text-xs">{u.email}</td>
                                                <td className="p-3">
                                                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${rb.cls}`}>{rb.label}</span>
                                                </td>
                                                <td className="p-3 text-xs text-gray-500">
                                                    {u.role === 'specialist' ? `${u.articles_count || 0} مقال` : u.role === 'beneficiary' ? `${u.assessments_count || 0} تقييم` : '—'}
                                                </td>
                                                <td className="p-3">
                                                    <span className={`text-xs font-bold ${u.is_active ? 'text-emerald-600' : 'text-rose-600'}`}>
                                                        {u.is_active ? 'نشط' : 'معطل'}
                                                    </span>
                                                </td>
                                                <td className="p-3 flex gap-2">
                                                    {canManage && (
                                                        <>
                                                            <button type="button" onClick={() => router.patch(route('admin.users.toggle', u.id))} className="px-3 py-1 rounded-full border border-cream-300 text-xs font-bold hover:bg-cream-100">
                                                                {u.is_active ? 'تعطيل' : 'تفعيل'}
                                                            </button>
                                                            <button
                                                                type="button"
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

            {/* MODAL 1: CREATE / EDIT QUESTION WITH DYNAMIC OPTIONS BUILDER + LIVE PREVIEW */}
            <ResponsiveModal
                open={questionModalOpen}
                onClose={() => setQuestionModalOpen(false)}
                title={editingQuestion ? `تعديل السؤال #${editingQuestion.order_index}` : 'إنشاء سؤال تقييمي جديد'}
                subtitle="تحكم كامل في القسم، نوع السؤال، عدد الخيارات، نصوصها، قيمتها الرقمية، ومعاينة فورية"
            >
                <form onSubmit={submitQuestion} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">القسم / الحالة النفسية</label>
                            <select
                                value={questionForm.data.category}
                                onChange={(e) => questionForm.setData('category', e.target.value)}
                                className="w-full rounded-xl border-cream-300 text-sm"
                                required
                            >
                                {sections.map((s) => (
                                    <option key={s.key} value={s.key}>{s.label}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">نوع المقياس / الإجابة</label>
                            <select
                                value={questionForm.data.scale_type}
                                onChange={(e) => {
                                    const t = e.target.value;
                                    let nextOpts = questionForm.data.options;
                                    if (t === 'frequency_0_3') nextOpts = [...PRESET_OPTIONS.freq];
                                    if (t === 'impact_0_3') nextOpts = [...PRESET_OPTIONS.impact];
                                    if (t === 'yes_no_unsure' || t === 'yes_no_with_note') nextOpts = [...PRESET_OPTIONS.yesno];
                                    if (t === 'safety') nextOpts = [...PRESET_OPTIONS.safety];
                                    questionForm.setData({
                                        ...questionForm.data,
                                        scale_type: t,
                                        options: nextOpts,
                                        is_safety: t === 'safety',
                                        counts_in_impact: t === 'impact_0_3',
                                    });
                                }}
                                className="w-full rounded-xl border-cream-300 text-sm"
                            >
                                {Object.entries(SCALE_TYPE_LABELS).map(([k, v]) => (
                                    <option key={k} value={k}>{v}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                            <label className="block text-xs font-bold text-gray-700 mb-1">القسم الفرعي</label>
                            <input type="text" value={questionForm.data.sub_section} onChange={(e) => questionForm.setData('sub_section', e.target.value)} placeholder="مثال: الأعراض الأساسية" className="w-full rounded-xl border-cream-300 text-sm" />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">الترتيب</label>
                            <input type="number" min="1" value={questionForm.data.order_index} onChange={(e) => questionForm.setData('order_index', Number(e.target.value))} className="w-full rounded-xl border-cream-300 text-sm" />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">نص السؤال</label>
                        <textarea rows="2" value={questionForm.data.question_text} onChange={(e) => questionForm.setData('question_text', e.target.value)} placeholder="اكتب نص السؤال بوضوح..." className="w-full rounded-xl border-cream-300 text-sm" required />
                    </div>

                    {/* Scoring Flags */}
                    <div className="flex flex-wrap gap-3 p-3 rounded-2xl bg-cream-50 border border-cream-200 text-xs font-bold">
                        <label className="inline-flex items-center gap-1.5 cursor-pointer">
                            <input type="checkbox" checked={questionForm.data.counts_in_score} onChange={(e) => questionForm.setData('counts_in_score', e.target.checked)} className="rounded text-sakina-700" />
                            <span>يُحتسب في نتيجة الأعراض</span>
                        </label>
                        <label className="inline-flex items-center gap-1.5 cursor-pointer">
                            <input type="checkbox" checked={questionForm.data.counts_in_impact} onChange={(e) => questionForm.setData('counts_in_impact', e.target.checked)} className="rounded text-amber-600" />
                            <span>يُحتسب في التأثير اليومي</span>
                        </label>
                        <label className="inline-flex items-center gap-1.5 cursor-pointer">
                            <input type="checkbox" checked={questionForm.data.is_safety} onChange={(e) => questionForm.setData('is_safety', e.target.checked)} className="rounded text-rose-600" />
                            <span>سؤال سلامة عاجل</span>
                        </label>
                        <label className="inline-flex items-center gap-1.5 cursor-pointer">
                            <input type="checkbox" checked={questionForm.data.is_active} onChange={(e) => questionForm.setData('is_active', e.target.checked)} className="rounded text-emerald-600" />
                            <span>مفعّل</span>
                        </label>
                    </div>

                    {/* Dynamic Options Editor */}
                    {!['number', 'text'].includes(questionForm.data.scale_type) && (
                        <div className="space-y-2.5 p-4 rounded-2xl bg-sakina-50/60 border border-sakina-200">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-extrabold text-sakina-900">
                                    خيارات الإجابة ({questionForm.data.options.length})
                                </span>
                                <div className="flex flex-wrap gap-1.5">
                                    <button type="button" onClick={() => questionForm.setData('options', [...PRESET_OPTIONS.freq])} className="px-2.5 py-1 rounded-full bg-white border border-cream-300 text-[10px] font-bold">قالب 0–3</button>
                                    <button type="button" onClick={() => questionForm.setData('options', [...PRESET_OPTIONS.yesno])} className="px-2.5 py-1 rounded-full bg-white border border-cream-300 text-[10px] font-bold">قالب نعم/لا</button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            questionForm.setData('options', [
                                                ...questionForm.data.options,
                                                { value: questionForm.data.options.length, label: '', sub: String(questionForm.data.options.length) },
                                            ])
                                        }
                                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-sakina-700 text-white text-[11px] font-bold"
                                    >
                                        <Plus className="w-3 h-3" /> إضافة خيار
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-2">
                                {questionForm.data.options.map((opt, idx) => (
                                    <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                                        <input
                                            type="text"
                                            value={opt.label}
                                            onChange={(e) => {
                                                const next = [...questionForm.data.options];
                                                next[idx] = { ...next[idx], label: e.target.value };
                                                questionForm.setData('options', next);
                                            }}
                                            placeholder={`نص الخيار ${idx + 1}`}
                                            className="col-span-6 rounded-xl border-cream-300 text-xs py-2"
                                            required
                                        />
                                        <input
                                            type="text"
                                            value={opt.value}
                                            onChange={(e) => {
                                                const next = [...questionForm.data.options];
                                                next[idx] = { ...next[idx], value: e.target.value };
                                                questionForm.setData('options', next);
                                            }}
                                            placeholder="القيمة/الدرجة"
                                            className="col-span-3 rounded-xl border-cream-300 text-xs py-2"
                                            required
                                        />
                                        <input
                                            type="text"
                                            value={opt.sub ?? ''}
                                            onChange={(e) => {
                                                const next = [...questionForm.data.options];
                                                next[idx] = { ...next[idx], sub: e.target.value };
                                                questionForm.setData('options', next);
                                            }}
                                            placeholder="شارة"
                                            className="col-span-2 rounded-xl border-cream-300 text-xs py-2"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => questionForm.setData('options', questionForm.data.options.filter((_, i) => i !== idx))}
                                            className="col-span-1 p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 flex items-center justify-center"
                                            title="حذف الخيار"
                                        >
                                            <X className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Live Preview */}
                    <div className="p-4 rounded-2xl border border-dashed border-sakina-300 bg-white space-y-2">
                        <div className="text-[11px] font-bold text-sakina-700">معاينة فورية كما سيظهر للمستفيد:</div>
                        <p className="text-sm font-bold text-sakina-900">{questionForm.data.question_text || 'نص السؤال يظهر هنا...'}</p>
                        <QuestionInput
                            question={{ scale_type: questionForm.data.scale_type, options: questionForm.data.options }}
                            value={previewVal}
                            onChange={setPreviewVal}
                        />
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={() => setQuestionModalOpen(false)} className="px-5 py-2.5 rounded-full bg-cream-100 text-gray-700 text-xs font-bold">إلغاء</button>
                        <button type="submit" className="px-7 py-2.5 rounded-full bg-sakina-700 text-white text-xs font-extrabold hover:bg-sakina-600">
                            {editingQuestion ? 'حفظ تعديلات السؤال' : 'إضافة السؤال'}
                        </button>
                    </div>
                </form>
            </ResponsiveModal>

            {/* MODAL 2: CREATE / EDIT SECTION (CONDITION) */}
            <ResponsiveModal
                open={sectionModalOpen}
                onClose={() => setSectionModalOpen(false)}
                title={editingSection ? `تعديل النوع: ${editingSection.label}` : 'إضافة نوع / حالة نفسية جديدة'}
            >
                <form onSubmit={submitSection} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">الاسم العربي</label>
                            <input type="text" value={sectionForm.data.label} onChange={(e) => sectionForm.setData('label', e.target.value)} placeholder="مثال: الرهاب الاجتماعي" className="w-full rounded-xl border-cream-300 text-sm" required />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">الاسم الإنجليزي (اختياري)</label>
                            <input type="text" value={sectionForm.data.english_label} onChange={(e) => sectionForm.setData('english_label', e.target.value)} placeholder="Social Anxiety" className="w-full rounded-xl border-cream-300 text-sm" />
                        </div>
                    </div>
                    {!editingSection && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1">نوع القسم</label>
                                <select value={sectionForm.data.type} onChange={(e) => sectionForm.setData('type', e.target.value)} className="w-full rounded-xl border-cream-300 text-sm">
                                    <option value="condition">حالة تشخيصية (تظهر في المرحلة 2)</option>
                                    <option value="general">قسم أسئلة عامة</option>
                                    <option value="treatment_plan">قسم خطة علاجية</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1">المعرّف البرمجي (اختياري - حروف إنجليزية)</label>
                                <input type="text" value={sectionForm.data.key} onChange={(e) => sectionForm.setData('key', e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))} placeholder="social_anxiety" className="w-full rounded-xl border-cream-300 text-sm" />
                            </div>
                        </div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">الأيقونة</label>
                            <select value={sectionForm.data.icon} onChange={(e) => sectionForm.setData('icon', e.target.value)} className="w-full rounded-xl border-cream-300 text-sm">
                                {SECTION_ICON_OPTIONS.map((ic) => <option key={ic.key} value={ic.key}>{ic.label}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">الترتيب</label>
                            <input type="number" min="0" value={sectionForm.data.order_index} onChange={(e) => sectionForm.setData('order_index', Number(e.target.value))} className="w-full rounded-xl border-cream-300 text-sm" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">وصف / هدف القسم</label>
                        <textarea rows="2" value={sectionForm.data.goal} onChange={(e) => sectionForm.setData('goal', e.target.value)} placeholder="اشرح باختصار ما الذي يقيّمه هذا القسم..." className="w-full rounded-xl border-cream-300 text-sm" />
                    </div>
                    <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setSectionModalOpen(false)} className="px-5 py-2.5 rounded-full bg-cream-100 text-gray-700 text-xs font-bold">إلغاء</button>
                        <button type="submit" disabled={sectionForm.processing} className="px-7 py-2.5 rounded-full bg-sakina-700 text-white text-xs font-extrabold">
                            {editingSection ? 'حفظ التعديلات' : 'إضافة النوع'}
                        </button>
                    </div>
                </form>
            </ResponsiveModal>

            {/* MODAL 3: CREATE / EDIT UNLIMITED SCORING RULE */}
            <ResponsiveModal
                open={ruleModalOpen}
                onClose={() => setRuleModalOpen(false)}
                title={editingRule ? `تعديل نطاق النتيجة: ${editingRule.label}` : 'إضافة نطاق نتيجة جديد'}
                subtitle="يمكنك إنشاء أي عدد من النتائج (مثلاً 0–2، 3–4، 5–6...) سواء بنسبة مئوية أو بدرجة مباشرة"
            >
                <form onSubmit={submitRule} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">اسم النتيجة / التشخيص</label>
                            <input type="text" value={ruleForm.data.label} onChange={(e) => ruleForm.setData('label', e.target.value)} placeholder="مثال: خفيف جداً / مستقر / خطير" className="w-full rounded-xl border-cream-300 text-sm" required />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">الحالة المطبَّق عليها</label>
                            <select value={ruleForm.data.section_key} onChange={(e) => ruleForm.setData('section_key', e.target.value)} className="w-full rounded-xl border-cream-300 text-sm">
                                <option value="">عامة (تنطبق على كل الحالات)</option>
                                {conditionSections.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">طريقة الحساب</label>
                            <select value={ruleForm.data.score_mode} onChange={(e) => ruleForm.setData('score_mode', e.target.value)} className="w-full rounded-xl border-cream-300 text-sm">
                                <option value="percent">نسبة مئوية (%)</option>
                                <option value="raw">درجة مباشرة</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">من</label>
                            <input type="number" min="0" value={ruleForm.data.min_score} onChange={(e) => ruleForm.setData('min_score', Number(e.target.value))} className="w-full rounded-xl border-cream-300 text-sm" required />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">إلى</label>
                            <input type="number" min="0" value={ruleForm.data.max_score} onChange={(e) => ruleForm.setData('max_score', Number(e.target.value))} className="w-full rounded-xl border-cream-300 text-sm" required />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">مجموعة الخطورة</label>
                            <select value={ruleForm.data.severity_group} onChange={(e) => ruleForm.setData('severity_group', e.target.value)} className="w-full rounded-xl border-cream-300 text-sm">
                                <option value="low">طبيعي / منخفض</option>
                                <option value="moderate">متوسط</option>
                                <option value="high">خطير / مرتفع</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1.5">لون الشارة والمؤشر</label>
                        <div className="flex flex-wrap gap-2">
                            {Object.entries(COLOR_PALETTES).map(([key, pal]) => (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => ruleForm.setData('color', key)}
                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                                        ruleForm.data.color === key ? 'border-sakina-900 ring-2 ring-sakina-200 bg-white' : 'border-cream-200 bg-cream-50'
                                    }`}
                                >
                                    <span className={`w-3 h-3 rounded-full ${pal.swatch}`} />
                                    <span>{pal.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">التوضيح التشخيصي والتوصية</label>
                        <textarea rows="3" value={ruleForm.data.recommendation} onChange={(e) => ruleForm.setData('recommendation', e.target.value)} placeholder="اشرح معنى هذه النتيجة للمستفيد..." className="w-full rounded-xl border-cream-300 text-sm" required />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">عنوان النصيحة العلاجية</label>
                        <input type="text" value={ruleForm.data.advice_title} onChange={(e) => ruleForm.setData('advice_title', e.target.value)} placeholder="مثال: النصيحة العلاجية للحالة الخفيفة" className="w-full rounded-xl border-cream-300 text-sm" />
                    </div>

                    <div className="space-y-2 p-3 rounded-2xl bg-sakina-50/50 border border-sakina-200">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold text-sakina-900">النصائح العملية المرقّمة</span>
                            <button type="button" onClick={() => ruleForm.setData('tips', [...ruleForm.data.tips, ''])} className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-sakina-700 text-white text-[11px] font-bold">
                                <Plus className="w-3 h-3" /> إضافة نصيحة
                            </button>
                        </div>
                        {ruleForm.data.tips.map((tip, idx) => (
                            <div key={idx} className="flex gap-2">
                                <input
                                    type="text"
                                    value={tip}
                                    onChange={(e) => {
                                        const next = [...ruleForm.data.tips];
                                        next[idx] = e.target.value;
                                        ruleForm.setData('tips', next);
                                    }}
                                    placeholder={`نصيحة ${idx + 1}...`}
                                    className="flex-1 rounded-xl border-cream-300 text-xs py-2"
                                />
                                <button type="button" onClick={() => ruleForm.setData('tips', ruleForm.data.tips.filter((_, i) => i !== idx))} className="p-2 rounded-xl bg-rose-50 text-rose-600">
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        ))}
                    </div>

                    <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setRuleModalOpen(false)} className="px-5 py-2.5 rounded-full bg-cream-100 text-gray-700 text-xs font-bold">إلغاء</button>
                        <button type="submit" disabled={ruleForm.processing} className="px-7 py-2.5 rounded-full bg-sakina-700 text-white text-xs font-extrabold">
                            {editingRule ? 'حفظ تعديلات النطاق' : 'إضافة النطاق'}
                        </button>
                    </div>
                </form>
            </ResponsiveModal>

            {/* MODAL 4: ADD / EDIT SPECIALIST */}
            <ResponsiveModal
                open={specialistModalOpen}
                onClose={() => setSpecialistModalOpen(false)}
                title={editingSpecialist ? `تعديل المستشار: ${editingSpecialist.user?.name}` : 'إضافة مستشار نفسي جديد'}
            >
                <form onSubmit={submitSpecialist} className="space-y-4">
                    <ImagePicker
                        label="الصورة الشخصية للمستشار"
                        value={specialistForm.data.avatar}
                        onChange={(val) => specialistForm.setData('avatar', val)}
                        shape="avatar"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input type="text" placeholder="الاسم الكامل" value={specialistForm.data.name} onChange={(e) => specialistForm.setData('name', e.target.value)} className="rounded-xl border-cream-300 text-sm" required />
                        {!editingSpecialist && (
                            <input type="email" placeholder="البريد الإلكتروني" value={specialistForm.data.email} onChange={(e) => specialistForm.setData('email', e.target.value)} className="rounded-xl border-cream-300 text-sm" required />
                        )}
                        <input type="text" placeholder="اللقب العلمي" value={specialistForm.data.title} onChange={(e) => specialistForm.setData('title', e.target.value)} className="rounded-xl border-cream-300 text-sm" required />
                        <input type="text" placeholder="التخصص" value={specialistForm.data.specialty} onChange={(e) => specialistForm.setData('specialty', e.target.value)} className="rounded-xl border-cream-300 text-sm" required />
                        <input type="number" min="0" placeholder="سنوات الخبرة" value={specialistForm.data.experience_years} onChange={(e) => specialistForm.setData('experience_years', Number(e.target.value))} className="rounded-xl border-cream-300 text-sm" required />
                        <input type="text" placeholder="رقم التواصل" value={specialistForm.data.contact_phone} onChange={(e) => specialistForm.setData('contact_phone', e.target.value)} className="rounded-xl border-cream-300 text-sm" required />
                        {!editingSpecialist && (
                            <input type="password" placeholder="كلمة المرور (اختياري: password)" value={specialistForm.data.password} onChange={(e) => specialistForm.setData('password', e.target.value)} className="rounded-xl border-cream-300 text-sm" />
                        )}
                    </div>
                    <input type="text" placeholder="الشهادات والاعتمادات" value={specialistForm.data.certificates} onChange={(e) => specialistForm.setData('certificates', e.target.value)} className="w-full rounded-xl border-cream-300 text-sm" />
                    <textarea rows="3" placeholder="السيرة الذاتية والنبذة..." value={specialistForm.data.bio} onChange={(e) => specialistForm.setData('bio', e.target.value)} className="w-full rounded-xl border-cream-300 text-sm" required />
                    <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setSpecialistModalOpen(false)} className="px-5 py-2.5 rounded-full bg-cream-100 text-gray-700 text-xs font-bold">إلغاء</button>
                        <button type="submit" disabled={specialistForm.processing} className="px-7 py-2.5 rounded-full bg-sakina-700 text-white text-xs font-extrabold">
                            {editingSpecialist ? 'حفظ التعديلات' : 'حفظ واعتماد المستشار'}
                        </button>
                    </div>
                </form>
            </ResponsiveModal>

            {/* MODAL 5: VIEW FULL SPECIALIST DETAILS */}
            <ResponsiveModal
                open={Boolean(viewSpecialist)}
                onClose={() => setViewSpecialist(null)}
                title={viewSpecialist?.sp.user?.name}
                subtitle={viewSpecialist ? `${viewSpecialist.sp.title} • ${viewSpecialist.sp.specialty}` : ''}
            >
                {viewSpecialist && (
                    <div className="space-y-4">
                        <div className="flex flex-col sm:flex-row items-center gap-4">
                            <img src={getSpecialistImage(viewSpecialist.sp.user?.name, viewSpecialist.idx, viewSpecialist.sp.avatar)} alt={viewSpecialist.sp.user?.name} className="w-24 h-24 rounded-full object-cover border-4 border-sakina-100" />
                            <div className="space-y-1 text-center sm:text-right text-xs sm:text-sm">
                                <div className="font-bold text-sakina-900 inline-flex items-center gap-1.5"><Mail className="w-4 h-4 text-sakina-600" /> {viewSpecialist.sp.user?.email}</div>
                                <div className="font-bold text-sakina-700 flex items-center justify-center sm:justify-start gap-1.5"><Phone className="w-4 h-4" /> {viewSpecialist.sp.contact_phone}</div>
                                <div className="text-gray-500">سنوات الخبرة: <strong>{viewSpecialist.sp.experience_years}</strong> • عدد المقالات: <strong>{viewSpecialist.sp.user?.articles_count || 0}</strong></div>
                                <div className="text-gray-400">تاريخ التسجيل: {new Date(viewSpecialist.sp.created_at).toLocaleDateString('ar-EG')}</div>
                            </div>
                        </div>
                        <div className="p-4 rounded-2xl bg-cream-50 border border-cream-200 text-sm text-gray-700 leading-relaxed">
                            <div className="font-extrabold text-sakina-900 mb-1">السيرة الذاتية:</div>
                            {viewSpecialist.sp.bio}
                        </div>
                        {viewSpecialist.sp.certificates && (
                            <div className="p-4 rounded-2xl bg-sakina-50 border border-sakina-200 text-sm text-sakina-900 flex items-start gap-2">
                                <Award className="w-5 h-5 text-sakina-700 shrink-0 mt-0.5" />
                                <div>
                                    <div className="font-extrabold mb-0.5">الشهادات والاعتمادات:</div>
                                    {viewSpecialist.sp.certificates}
                                </div>
                            </div>
                        )}
                        <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-cream-200">
                            {!viewSpecialist.sp.is_approved ? (
                                <button type="button" onClick={() => router.patch(route('admin.specialists.approve', viewSpecialist.sp.id), {}, { onSuccess: () => setViewSpecialist(null) })} className="px-5 py-2 rounded-full bg-sakina-700 text-white text-xs font-bold">اعتماد الآن</button>
                            ) : (
                                <button type="button" onClick={() => { setRejectTarget({ type: 'specialist', item: viewSpecialist.sp }); setRejectReason(viewSpecialist.sp.rejection_reason || ''); }} className="px-5 py-2 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold">إيقاف الظهور بسبب</button>
                            )}
                            <button type="button" onClick={() => { setViewSpecialist(null); openEditSpecialist(viewSpecialist.sp); }} className="px-5 py-2 rounded-full bg-sakina-50 text-sakina-800 text-xs font-bold">تعديل البيانات</button>
                        </div>
                    </div>
                )}
            </ResponsiveModal>

            {/* MODAL 6: VIEW FULL ARTICLE BEFORE APPROVAL */}
            <ResponsiveModal
                open={Boolean(viewArticle)}
                onClose={() => setViewArticle(null)}
                title={viewArticle?.art.title}
                subtitle={viewArticle ? `بقلم: ${viewArticle.art.author?.name} • ${viewArticle.art.category} • ${viewArticle.art.reading_time} دقائق` : ''}
            >
                {viewArticle && (
                    <div className="space-y-4">
                        <img src={getArticleImage(viewArticle.art.category, viewArticle.idx, viewArticle.art.cover_image)} alt={viewArticle.art.title} className="w-full h-52 object-cover rounded-2xl border border-cream-200" />
                        <div className="p-3.5 rounded-2xl bg-sakina-50 border border-sakina-200 text-xs sm:text-sm font-bold text-sakina-900">
                            الملخص: {viewArticle.art.summary}
                        </div>
                        <div className="text-sm text-gray-700 leading-loose whitespace-pre-line border-t border-cream-200 pt-4">
                            {viewArticle.art.content}
                        </div>
                        <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-cream-200">
                            {viewArticle.art.status !== 'approved' && (
                                <button type="button" onClick={() => router.patch(route('admin.articles.approve', viewArticle.art.id), {}, { onSuccess: () => setViewArticle(null) })} className="px-5 py-2 rounded-full bg-sakina-700 text-white text-xs font-bold">اعتماد ونشر المقال</button>
                            )}
                            {viewArticle.art.status !== 'rejected' && (
                                <button type="button" onClick={() => { setRejectTarget({ type: 'article', item: viewArticle.art }); setRejectReason(viewArticle.art.rejection_reason || ''); }} className="px-5 py-2 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold">رفض مع ذكر السبب</button>
                            )}
                        </div>
                    </div>
                )}
            </ResponsiveModal>

            {/* MODAL 7: REJECT REASON */}
            <ResponsiveModal
                open={Boolean(rejectTarget)}
                onClose={() => setRejectTarget(null)}
                title={rejectTarget?.type === 'article' ? 'رفض المقال مع توضيح السبب' : 'إيقاف ظهور المستشار مع ملاحظة'}
            >
                <form onSubmit={submitReject} className="space-y-4">
                    <textarea
                        rows="3"
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="اكتب السبب أو الملاحظات المطلوبة ليطّلع عليها المختص..."
                        className="w-full rounded-xl border-cream-300 text-sm"
                    />
                    <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setRejectTarget(null)} className="px-5 py-2 rounded-full bg-cream-100 text-gray-700 text-xs font-bold">إلغاء</button>
                        <button type="submit" className="px-6 py-2 rounded-full bg-rose-600 text-white text-xs font-bold hover:bg-rose-700">تأكيد الرفض / الإيقاف</button>
                    </div>
                </form>
            </ResponsiveModal>
        </AdminLayout>
    );
}
