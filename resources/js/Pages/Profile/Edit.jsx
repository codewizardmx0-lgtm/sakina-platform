import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Settings } from 'lucide-react';
import SakinaLayout from '@/Layouts/SakinaLayout';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';

export default function Edit({ mustVerifyEmail, status }) {
    return (
        <SakinaLayout>
            <Head title="إعدادات الحساب - منصة سكينة" />

            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-sakina-100 to-lavender-100 text-lavender-700 flex items-center justify-center">
                            <Settings className="w-6 h-6" strokeWidth={1.65} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-extrabold text-sakina-900">إعدادات الحساب والخصوصية</h1>
                            <p className="text-xs sm:text-sm text-gray-500">تحديث بياناتك الشخصية، كلمة المرور، وإدارة حسابك</p>
                        </div>
                    </div>

                    <Link
                        href={route('user.profile')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-cream-200 text-xs font-bold text-sakina-800 hover:bg-lavender-50 transition"
                    >
                        <ArrowRight className="w-3.5 h-3.5" />
                        <span>العودة للملف الشخصي</span>
                    </Link>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-cream-200 shadow-soft">
                        <UpdateProfileInformationForm
                            mustVerifyEmail={mustVerifyEmail}
                            status={status}
                        />
                    </div>

                    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-cream-200 shadow-soft">
                        <UpdatePasswordForm />
                    </div>
                </div>

                <div className="bg-white p-6 sm:p-8 rounded-3xl border border-rose-200 shadow-soft">
                    <DeleteUserForm className="max-w-xl" />
                </div>
            </div>
        </SakinaLayout>
    );
}
