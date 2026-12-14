import { Transition } from '@headlessui/react';
import { Link, useForm, usePage } from '@inertiajs/react';
import { Check, User } from 'lucide-react';

export default function UpdateProfileInformation({ mustVerifyEmail, status, className = '' }) {
    const user = usePage().props.auth.user;

    const { data, setData, patch, errors, processing, recentlySuccessful } = useForm({
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        birth_date: user.birth_date ? user.birth_date.split('T')[0] : '',
    });

    const submit = (e) => {
        e.preventDefault();
        patch(route('profile.update'));
    };

    return (
        <section className={className}>
            <header className="mb-5">
                <h2 className="text-lg font-extrabold text-sakina-900 flex items-center gap-2">
                    <User className="w-5 h-5 text-lavender-600" />
                    <span>المعلومات الشخصية</span>
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-gray-500">
                    قم بتحديث اسمك، بريدك الإلكتروني، ورقم التواصل الخاص بك.
                </p>
            </header>

            <form onSubmit={submit} className="space-y-4">
                <div>
                    <label htmlFor="name" className="block text-xs font-bold text-gray-700 mb-1.5">
                        الاسم الكامل
                    </label>
                    <input
                        id="name"
                        type="text"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        className="w-full rounded-xl border-cream-300 text-sm focus:border-lavender-500 focus:ring-lavender-500"
                        required
                    />
                    {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name}</p>}
                </div>

                <div>
                    <label htmlFor="email" className="block text-xs font-bold text-gray-700 mb-1.5">
                        البريد الإلكتروني
                    </label>
                    <input
                        id="email"
                        type="email"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        className="w-full rounded-xl border-cream-300 text-sm focus:border-lavender-500 focus:ring-lavender-500"
                        required
                    />
                    {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email}</p>}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="phone" className="block text-xs font-bold text-gray-700 mb-1.5">
                            رقم الجوال
                        </label>
                        <input
                            id="phone"
                            type="text"
                            value={data.phone}
                            onChange={(e) => setData('phone', e.target.value)}
                            placeholder="77xxxxxxx"
                            className="w-full rounded-xl border-cream-300 text-sm focus:border-lavender-500 focus:ring-lavender-500"
                        />
                        {errors.phone && <p className="text-xs text-rose-600 mt-1">{errors.phone}</p>}
                    </div>

                    <div>
                        <label htmlFor="birth_date" className="block text-xs font-bold text-gray-700 mb-1.5">
                            تاريخ الميلاد
                        </label>
                        <input
                            id="birth_date"
                            type="date"
                            value={data.birth_date}
                            onChange={(e) => setData('birth_date', e.target.value)}
                            className="w-full rounded-xl border-cream-300 text-sm focus:border-lavender-500 focus:ring-lavender-500"
                        />
                        {errors.birth_date && <p className="text-xs text-rose-600 mt-1">{errors.birth_date}</p>}
                    </div>
                </div>

                {mustVerifyEmail && user.email_verified_at === null && (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                        <p>
                            لم يتم تأكيد بريدك الإلكتروني بعد.{' '}
                            <Link
                                href={route('verification.send')}
                                method="post"
                                as="button"
                                className="font-bold underline hover:text-sakina-800"
                            >
                                اضغط هنا لإعادة إرسال رابط التفعيل
                            </Link>
                        </p>
                        {status === 'verification-link-sent' && (
                            <p className="mt-1 font-bold text-emerald-700">
                                تم إرسال رابط تفعيل جديد إلى بريدك الإلكتروني.
                            </p>
                        )}
                    </div>
                )}

                <div className="flex items-center gap-3 pt-2">
                    <button
                        type="submit"
                        disabled={processing}
                        className="px-6 py-2.5 rounded-full bg-gradient-to-r from-sakina-700 to-lavender-700 text-white text-xs sm:text-sm font-bold hover:opacity-95 transition shadow-sm disabled:opacity-50"
                    >
                        حفظ البيانات
                    </button>

                    <Transition
                        show={recentlySuccessful}
                        enter="transition ease-in-out"
                        enterFrom="opacity-0"
                        leave="transition ease-in-out"
                        leaveTo="opacity-0"
                    >
                        <p className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                            <Check className="w-4 h-4" />
                            <span>تم الحفظ بنجاح</span>
                        </p>
                    </Transition>
                </div>
            </form>
        </section>
    );
}
