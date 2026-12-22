import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, LayoutDashboard } from 'lucide-react';
import SakinaLayout from '@/Layouts/SakinaLayout';

export default function Dashboard() {
    const { auth } = usePage().props;
    const role = auth?.user?.role;
    const targetRoute =
        role === 'admin' || role === 'super_admin'
            ? route('admin.dashboard')
            : role === 'specialist'
              ? route('specialist.dashboard')
              : route('user.profile');

    return (
        <SakinaLayout>
            <Head title="لوحة التحكم - منصة سكينة" />

            <div className="max-w-3xl mx-auto px-4 py-12" dir="rtl">
                <div className="bg-white rounded-3xl border border-cream-200 shadow-soft p-8 text-center space-y-4">
                    <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-sakina-100 to-sakina-50 text-sakina-700 flex items-center justify-center">
                        <LayoutDashboard className="w-7 h-7" />
                    </div>
                    <h1 className="text-2xl font-extrabold text-sakina-900">
                        تم تسجيل دخولك بنجاح
                    </h1>
                    <p className="text-sm text-gray-600">
                        مرحباً بك في منصة سكينة، يمكنك الانتقال إلى مساحتك الخاصة لمتابعة التقييمات والمحتوى الإرشادي.
                    </p>
                    <div className="pt-2">
                        <Link
                            href={targetRoute}
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-sakina-700 to-sakina-600 text-white font-bold text-sm hover:opacity-95 transition"
                        >
                            <span>الانتقال إلى لوحتي</span>
                            <ArrowLeft className="w-4 h-4" />
                        </Link>
                    </div>
                </div>
            </div>
        </SakinaLayout>
    );
}
