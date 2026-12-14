import { Head, Link, useForm } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { LogOut, MailCheck } from 'lucide-react';
import SakinaLayout from '@/Layouts/SakinaLayout';

export default function VerifyEmail({ status }) {
    const { post, processing } = useForm({});

    const submit = (e) => {
        e.preventDefault();
        post(route('verification.send'));
    };

    return (
        <SakinaLayout>
            <Head title="تأكيد البريد الإلكتروني - منصة سكينة" />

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
                    className="relative z-10 max-w-md w-full glass-panel rounded-3xl p-8 shadow-glass space-y-5 text-center"
                >
                    <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-sakina-100 to-lavender-100 text-lavender-700 flex items-center justify-center">
                        <MailCheck className="w-7 h-7" strokeWidth={1.65} />
                    </div>
                    <h1 className="text-xl font-extrabold text-sakina-900">تأكيد البريد الإلكتروني</h1>
                    <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                        شكراً لانضمامك إلى منصة سكينة. يرجى تأكيد بريدك الإلكتروني عبر الرابط المرسل إليك، أو يمكنك طلب إرسال رابط جديد.
                    </p>

                    {status === 'verification-link-sent' && (
                        <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                            تم إرسال رابط تأكيد جديد إلى بريدك الإلكتروني بنجاح.
                        </div>
                    )}

                    <form onSubmit={submit} className="space-y-3 pt-1">
                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full py-3.5 rounded-full bg-gradient-to-r from-sakina-700 to-lavender-700 text-white font-bold text-sm hover:opacity-95 transition shadow-md disabled:opacity-50"
                        >
                            إعادة إرسال رابط التفعيل
                        </button>

                        <Link
                            href={route('logout')}
                            method="post"
                            as="button"
                            className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-gray-500 hover:text-rose-600 pt-2"
                        >
                            <LogOut className="w-3.5 h-3.5" />
                            <span>تسجيل الخروج</span>
                        </Link>
                    </form>
                </motion.div>
            </div>
        </SakinaLayout>
    );
}
