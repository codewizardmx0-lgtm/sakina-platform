import { Head, Link, useForm } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { Lock, Mail, Settings, Sparkles } from 'lucide-react';
import SakinaLogo from '@/Components/SakinaLogo';

export default function AdminLogin() {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('login'));
    };

    return (
        <div className="relative min-h-screen flex flex-col justify-center items-center px-4 overflow-hidden bg-sakina-mesh" dir="rtl">
            <Head title="بوابة الإدارة - منصة سكينة" />
            <img
                src="/images/bg-watercolor.jpg"
                alt="خلفية سكينة"
                className="absolute inset-0 w-full h-full object-cover opacity-65"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-sakina-900/20 via-transparent to-sakina-800/20" />

            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative z-10 w-full max-w-md glass-panel rounded-3xl p-8 shadow-glass space-y-6"
            >
                <div className="text-center space-y-2">
                    <div className="flex justify-center">
                        <SakinaLogo variant="full" className="h-24 w-auto" />
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sakina-50 text-sakina-800 border border-sakina-200 text-xs font-extrabold">
                        <Settings className="w-3.5 h-3.5" />
                        <span>بوابة الإدارة المركزية (/Admin)</span>
                    </span>
                    <h1 className="text-xl font-extrabold text-sakina-900 pt-1">
                        تسجيل دخول الإدارة (Super Admin / Admin)
                    </h1>
                </div>

                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1.5">
                            البريد الإداري
                        </label>
                        <div className="relative">
                            <Mail className="w-4 h-4 text-sakina-600 absolute right-3.5 top-3.5" />
                            <input
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="admin@sakina.com"
                                className="w-full rounded-xl border-cream-300 bg-white/85 text-sm py-3 pr-10 focus:border-sakina-500 focus:ring-sakina-500"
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
                                type="password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                placeholder="••••••••"
                                className="w-full rounded-xl border-cream-300 bg-white/85 text-sm py-3 pr-10 focus:border-sakina-500 focus:ring-sakina-500"
                                required
                            />
                        </div>
                        {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password}</p>}
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full py-3.5 rounded-full bg-gradient-to-r from-sakina-700 to-sakina-600 text-white font-bold text-sm hover:opacity-95 transition shadow-md"
                    >
                        {processing ? 'جاري التحقق...' : 'دخول لوحة الإدارة'}
                    </button>
                </form>

                <div className="pt-4 border-t border-cream-200 space-y-3 text-xs">
                    <div className="flex flex-wrap gap-2 justify-center">
                        <button
                            type="button"
                            onClick={() => setData({ ...data, email: 'admin@sakina.com', password: 'password' })}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-sakina-700 text-white font-bold hover:bg-sakina-600 transition"
                        >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>دخول سريع: Super Admin</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setData({ ...data, email: 'moderator@sakina.com', password: 'password' })}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-sakina-50 text-sakina-800 border border-sakina-200 font-bold hover:bg-sakina-100 transition"
                        >
                            <Settings className="w-3.5 h-3.5" />
                            <span>دخول سريع: مشرف (Admin)</span>
                        </button>
                    </div>
                    <div className="text-center">
                        <Link href={route('home')} className="text-gray-500 hover:text-sakina-900 font-bold">
                            العودة للمنصة ←
                        </Link>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
