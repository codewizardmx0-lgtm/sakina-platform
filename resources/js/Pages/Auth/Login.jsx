import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Lock, Mail, Settings, ShieldCheck, Sparkles, Stethoscope, User } from 'lucide-react';
import SakinaLayout from '@/Layouts/SakinaLayout';
import SakinaLogo from '@/Components/SakinaLogo';

export default function Login({ status, canResetPassword }) {
    const [showPass, setShowPass] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    const fillDemo = (email) => {
        setData({
            ...data,
            email,
            password: 'password',
        });
    };

    return (
        <SakinaLayout>
            <Head title="تسجيل الدخول - منصة سكينة" />

            <div className="relative min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-8 sm:py-12 overflow-hidden">
                <img
                    src="/images/bg-watercolor.jpg"
                    alt="خلفية سكينة الهادئة"
                    className="absolute inset-0 w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-br from-cream-50/50 via-transparent to-sakina-50/40" />

                <div className="relative z-10 max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    {/* Form Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="lg:col-span-6 w-full max-w-lg mx-auto glass-panel rounded-3xl shadow-glass p-6 sm:p-8"
                    >
                        {/* Mobile-only top image */}
                        <div className="lg:hidden rounded-2xl overflow-hidden border border-cream-200 mb-6 bg-cream-50">
                            <img
                                src="/images/hero-couple.jpg"
                                alt="هنا يمكنك أن تكون على طبيعتك"
                                className="w-full aspect-[16/9] object-contain"
                            />
                        </div>

                        <div className="hidden lg:flex justify-center mb-4">
                            <SakinaLogo variant="full" className="h-20 w-auto" />
                        </div>

                        {/* Tabs */}
                        <div className="flex gap-2 p-1.5 bg-cream-100/90 rounded-2xl mb-6 border border-cream-200">
                            <span className="flex-1 py-2.5 text-center rounded-xl bg-gradient-to-r from-sakina-700 to-sakina-600 text-white font-bold text-sm shadow-xs">
                                تسجيل دخول
                            </span>
                            <Link
                                href={route('register')}
                                className="flex-1 py-2.5 text-center rounded-xl text-gray-600 font-bold text-sm hover:text-sakina-800 transition"
                            >
                                حساب جديد
                            </Link>
                        </div>

                        <div className="mb-6">
                            <h1 className="text-2xl font-extrabold text-sakina-900">
                                أهلاً بعودتك إلى سكينة
                            </h1>
                            <p className="text-sm text-gray-500 mt-1">
                                سجل دخولك لمتابعة تقييماتك النفسية أو لوحتك الخاصة
                            </p>
                        </div>

                        {status && (
                            <div className="mb-4 p-3 rounded-xl bg-emerald-50 text-emerald-700 text-sm font-semibold">
                                {status}
                            </div>
                        )}

                        <form onSubmit={submit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                                    البريد الإلكتروني
                                </label>
                                <div className="relative">
                                    <Mail className="w-4 h-4 text-sakina-600 absolute right-3.5 top-3.5" />
                                    <input
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        placeholder="example@email.com"
                                        className="w-full rounded-xl border-cream-300 bg-white/80 focus:border-sakina-500 focus:ring-sakina-500 text-sm py-3 pr-10"
                                        required
                                    />
                                </div>
                                {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                                    كلمة المرور
                                </label>
                                <div className="relative">
                                    <Lock className="w-4 h-4 text-sakina-600 absolute right-3.5 top-3.5" />
                                    <input
                                        type={showPass ? 'text' : 'password'}
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        placeholder="••••••••"
                                        className="w-full rounded-xl border-cream-300 bg-white/80 focus:border-sakina-500 focus:ring-sakina-500 text-sm py-3 pr-10 pl-10"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPass(!showPass)}
                                        className="absolute left-3 top-3 text-gray-400 hover:text-sakina-700"
                                        aria-label="إظهار كلمة المرور"
                                    >
                                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                                {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password}</p>}
                            </div>

                            <div className="flex items-center justify-between text-xs sm:text-sm">
                                <label className="flex items-center gap-2 text-gray-600 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={data.remember}
                                        onChange={(e) => setData('remember', e.target.checked)}
                                        className="rounded border-gray-300 text-sakina-600 focus:ring-sakina-500"
                                    />
                                    <span>تذكرني</span>
                                </label>
                                {canResetPassword && (
                                    <Link
                                        href={route('password.request')}
                                        className="text-sakina-700 font-semibold hover:underline"
                                    >
                                        نسيت كلمة المرور؟
                                    </Link>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full py-3.5 rounded-full bg-gradient-to-r from-sakina-700 to-sakina-600 text-white font-bold text-sm hover:opacity-95 transition shadow-md disabled:opacity-50 active:scale-[0.98]"
                            >
                                {processing ? 'جاري الدخول...' : 'دخول آمن'}
                            </button>
                        </form>

                        {/* Quick Demo Accounts */}
                        <div className="mt-6 pt-5 border-t border-cream-200">
                            <p className="text-xs font-bold text-gray-500 mb-2.5 flex items-center gap-1.5">
                                <Sparkles className="w-3.5 h-3.5 text-sakina-600" />
                                <span>حسابات تجريبية سريعة (للعرض والاختبار):</span>
                            </p>
                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    onClick={() => fillDemo('user@sakina.com')}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sakina-50 text-sakina-800 border border-sakina-200 text-xs font-bold hover:bg-sakina-100"
                                >
                                    <User className="w-3.5 h-3.5" /> مستفيد
                                </button>
                                <button
                                    type="button"
                                    onClick={() => fillDemo('ahmad@sakina.com')}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sakina-50 text-sakina-800 border border-sakina-200 text-xs font-bold hover:bg-sakina-100"
                                >
                                    <Stethoscope className="w-3.5 h-3.5" /> مستشار نفسي
                                </button>
                                <button
                                    type="button"
                                    onClick={() => fillDemo('admin@sakina.com')}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sakina-700 text-white text-xs font-bold hover:bg-sakina-600"
                                >
                                    <ShieldCheck className="w-3.5 h-3.5" /> Super Admin
                                </button>
                                <button
                                    type="button"
                                    onClick={() => fillDemo('moderator@sakina.com')}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cream-100 text-sakina-900 border border-cream-300 text-xs font-bold hover:bg-cream-200"
                                >
                                    <Settings className="w-3.5 h-3.5" /> مشرف (Admin)
                                </button>
                            </div>
                        </div>

                        <div className="mt-5 p-3 rounded-2xl bg-gradient-to-r from-sakina-50 to-emerald-50 border border-sakina-100 flex items-center gap-2.5 text-xs text-sakina-900 font-semibold">
                            <ShieldCheck className="w-4 h-4 text-sakina-700 shrink-0" />
                            <span>بياناتك مشفرة ولا تظهر للمختصين إلا بإذنك</span>
                        </div>
                    </motion.div>

                    {/* Desktop Side Showcase */}
                    <motion.div
                        initial={{ opacity: 0, x: -16 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="hidden lg:flex lg:col-span-6 flex-col items-center text-center space-y-5"
                    >
                        <div className="w-full rounded-3xl overflow-hidden shadow-glass border-2 border-white bg-cream-50">
                            <img
                                src="/images/hero-couple.jpg"
                                alt="هنا يمكنك أن تكون على طبيعتك"
                                className="w-full aspect-[16/9] object-contain"
                            />
                        </div>
                        <div className="space-y-2 glass-panel px-8 py-5 rounded-3xl shadow-soft">
                            <h2 className="text-2xl font-extrabold text-sakina-900">
                                &ldquo;هنا... يمكنك أن تكون على طبيعتك&rdquo;
                            </h2>
                            <p className="text-sm text-gray-700 font-medium">
                                سجل دخولك للبدء في رحلتك نحو راحة البال بسرية وخصوصية تامة
                            </p>
                        </div>
                    </motion.div>
                </div>
            </div>
        </SakinaLayout>
    );
}
