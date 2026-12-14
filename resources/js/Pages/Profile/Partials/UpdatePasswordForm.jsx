import { Transition } from '@headlessui/react';
import { useForm } from '@inertiajs/react';
import { Check, Lock } from 'lucide-react';
import { useRef } from 'react';

export default function UpdatePasswordForm({ className = '' }) {
    const passwordInput = useRef();
    const currentPasswordInput = useRef();

    const { data, setData, errors, put, reset, processing, recentlySuccessful } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const updatePassword = (e) => {
        e.preventDefault();

        put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => reset(),
            onError: (err) => {
                if (err.password) {
                    reset('password', 'password_confirmation');
                    passwordInput.current?.focus();
                }
                if (err.current_password) {
                    reset('current_password');
                    currentPasswordInput.current?.focus();
                }
            },
        });
    };

    return (
        <section className={className}>
            <header className="mb-5">
                <h2 className="text-lg font-extrabold text-sakina-900 flex items-center gap-2">
                    <Lock className="w-5 h-5 text-lavender-600" />
                    <span>تحديث كلمة المرور</span>
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-gray-500">
                    استخدم كلمة مرور قوية وطويلة للحفاظ على أمان وخصوصية حسابك.
                </p>
            </header>

            <form onSubmit={updatePassword} className="space-y-4">
                <div>
                    <label htmlFor="current_password" className="block text-xs font-bold text-gray-700 mb-1.5">
                        كلمة المرور الحالية
                    </label>
                    <input
                        id="current_password"
                        ref={currentPasswordInput}
                        value={data.current_password}
                        onChange={(e) => setData('current_password', e.target.value)}
                        type="password"
                        placeholder="••••••••"
                        className="w-full rounded-xl border-cream-300 text-sm focus:border-lavender-500 focus:ring-lavender-500"
                        autoComplete="current-password"
                    />
                    {errors.current_password && <p className="text-xs text-rose-600 mt-1">{errors.current_password}</p>}
                </div>

                <div>
                    <label htmlFor="password" className="block text-xs font-bold text-gray-700 mb-1.5">
                        كلمة المرور الجديدة
                    </label>
                    <input
                        id="password"
                        ref={passwordInput}
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        type="password"
                        placeholder="••••••••"
                        className="w-full rounded-xl border-cream-300 text-sm focus:border-lavender-500 focus:ring-lavender-500"
                        autoComplete="new-password"
                    />
                    {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password}</p>}
                </div>

                <div>
                    <label htmlFor="password_confirmation" className="block text-xs font-bold text-gray-700 mb-1.5">
                        تأكيد كلمة المرور الجديدة
                    </label>
                    <input
                        id="password_confirmation"
                        value={data.password_confirmation}
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        type="password"
                        placeholder="أعد كتابة كلمة المرور الجديدة"
                        className="w-full rounded-xl border-cream-300 text-sm focus:border-lavender-500 focus:ring-lavender-500"
                        autoComplete="new-password"
                    />
                    {errors.password_confirmation && (
                        <p className="text-xs text-rose-600 mt-1">{errors.password_confirmation}</p>
                    )}
                </div>

                <div className="flex items-center gap-3 pt-2">
                    <button
                        type="submit"
                        disabled={processing}
                        className="px-6 py-2.5 rounded-full bg-gradient-to-r from-sakina-700 to-lavender-700 text-white text-xs sm:text-sm font-bold hover:opacity-95 transition shadow-sm disabled:opacity-50"
                    >
                        تحديث كلمة المرور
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
                            <span>تم التحديث بنجاح</span>
                        </p>
                    </Transition>
                </div>
            </form>
        </section>
    );
}
