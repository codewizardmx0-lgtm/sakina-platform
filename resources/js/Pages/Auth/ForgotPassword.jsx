import { Head, Link, useForm } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { ArrowRight, KeyRound, Mail } from 'lucide-react';
import SakinaLayout from '@/Layouts/SakinaLayout';

export default function ForgotPassword({ status }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('password.email'));
    };

    return (
        <SakinaLayout>
            <Head title="استعادة كلمة المرور - منصة سكينة" />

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
                        <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-sakina-100 to-lavender-100 text-lavender-700 flex items-center justify-center mb-3 shadow-xs">
                            <KeyRound className="w-7 h-7" strokeWidth={1.65} />
                        </div>
                        <h1 className="text-xl font-extrabold text-sakina-900">
                            استعادة كلمة المرور
                        </h1>
                        <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                            أدخل بريدك الإلكتروني المسجل وسنرسل لك رابطاً لإعادة تعيين كلمة المرور بأمان.
                        </p>
                    </div>

                    {status && (
                        <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
                            {status}
                        </div>
                    )}

                    <form onSubmit={submit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1.5">
                                البريد الإلكتروني
                            </label>
                            <div className="relative">
                                <Mail className="w-4 h-4 text-lavender-600 absolute right-3.5 top-3.5" />
                                <input
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="example@email.com"
                                    className="w-full rounded-xl border-cream-300 bg-white/85 focus:border-lavender-500 focus:ring-lavender-500 text-sm py-3 pr-10"
                                    required
                                />
                            </div>
                            {errors.email && (
                                <p className="text-xs text-rose-600 mt-1">{errors.email}</p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full py-3.5 rounded-full bg-gradient-to-r from-sakina-700 to-lavender-700 text-white font-bold text-sm hover:opacity-95 transition shadow-md disabled:opacity-50"
                        >
                            {processing ? 'جاري الإرسال...' : 'إرسال رابط الاستعادة'}
                        </button>
                    </form>

                    <div className="text-center pt-2">
                        <Link
                            href={route('login')}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-lavender-700 hover:underline"
                        >
                            <ArrowRight className="w-3.5 h-3.5" />
                            <span>العودة لتسجيل الدخول</span>
                        </Link>
                    </div>
                </motion.div>
            </div>
        </SakinaLayout>
    );
}
