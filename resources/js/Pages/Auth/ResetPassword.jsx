import { Head, useForm } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { KeyRound, Lock, Mail } from 'lucide-react';
import SakinaLayout from '@/Layouts/SakinaLayout';

export default function ResetPassword({ token, email }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        token: token,
        email: email,
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('password.store'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <SakinaLayout>
            <Head title="إعادة تعيين كلمة المرور - منصة سكينة" />

            <div className="relative min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-12 overflow-hidden">
                <img
                    src="/images/bg-watercolor.jpg"
                    alt="خلفية سكينة الهادئة"
                    className="absolute inset-0 w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-cream-50/45" />

                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative z-10 max-w-md w-full glass-panel rounded-3xl p-8 shadow-glass space-y-5"
                >
                    <div className="text-center">
                        <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-sakina-100 to-lavender-100 text-lavender-700 flex items-center justify-center mb-3">
                            <KeyRound className="w-7 h-7" strokeWidth={1.65} />
                        </div>
                        <h1 className="text-xl font-extrabold text-sakina-900">
                            تعيين كلمة مرور جديدة
                        </h1>
                        <p className="text-xs text-gray-600 mt-1">
                            أدخل كلمة المرور الجديدة لحسابك في منصة سكينة
                        </p>
                    </div>

                    <form onSubmit={submit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1.5">البريد الإلكتروني</label>
                            <div className="relative">
                                <Mail className="w-4 h-4 text-lavender-600 absolute right-3.5 top-3.5" />
                                <input
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    className="w-full rounded-xl border-cream-300 bg-white/85 focus:border-lavender-500 focus:ring-lavender-500 text-sm py-3 pr-10"
                                    required
                                />
                            </div>
                            {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1.5">كلمة المرور الجديدة</label>
                            <div className="relative">
                                <Lock className="w-4 h-4 text-lavender-600 absolute right-3.5 top-3.5" />
                                <input
                                    type="password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full rounded-xl border-cream-300 bg-white/85 focus:border-lavender-500 focus:ring-lavender-500 text-sm py-3 pr-10"
                                    required
                                />
                            </div>
                            {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1.5">تأكيد كلمة المرور</label>
                            <div className="relative">
                                <Lock className="w-4 h-4 text-lavender-600 absolute right-3.5 top-3.5" />
                                <input
                                    type="password"
                                    value={data.password_confirmation}
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    placeholder="أعد كتابة كلمة المرور"
                                    className="w-full rounded-xl border-cream-300 bg-white/85 focus:border-lavender-500 focus:ring-lavender-500 text-sm py-3 pr-10"
                                    required
                                />
                            </div>
                            {errors.password_confirmation && (
                                <p className="text-xs text-rose-600 mt-1">{errors.password_confirmation}</p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full py-3.5 rounded-full bg-gradient-to-r from-sakina-700 to-lavender-700 text-white font-bold text-sm hover:opacity-95 transition shadow-md disabled:opacity-50"
                        >
                            {processing ? 'جاري التحديث...' : 'حفظ كلمة المرور الجديدة'}
                        </button>
                    </form>
                </motion.div>
            </div>
        </SakinaLayout>
    );
}
