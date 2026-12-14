import { useForm } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import ResponsiveModal from '@/Components/ui/ResponsiveModal';

export default function DeleteUserForm({ className = '' }) {
    const [confirmingUserDeletion, setConfirmingUserDeletion] = useState(false);
    const passwordInput = useRef();

    const { data, setData, delete: destroy, processing, reset, errors, clearErrors } = useForm({
        password: '',
    });

    const deleteUser = (e) => {
        e.preventDefault();
        destroy(route('profile.destroy'), {
            preserveScroll: true,
            onSuccess: () => closeModal(),
            onError: () => passwordInput.current?.focus(),
            onFinish: () => reset(),
        });
    };

    const closeModal = () => {
        setConfirmingUserDeletion(false);
        clearErrors();
        reset();
    };

    return (
        <section className={`space-y-4 ${className}`}>
            <header>
                <h2 className="text-lg font-extrabold text-rose-800 flex items-center gap-2">
                    <Trash2 className="w-5 h-5" />
                    <span>حذف الحساب نهائياً</span>
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-gray-600 leading-relaxed">
                    عند حذف حسابك، سيتم مسح جميع بياناتك وتقييماتك وسجلاتك بشكل دائم ولا يمكن استرجاعها.
                </p>
            </header>

            <button
                type="button"
                onClick={() => setConfirmingUserDeletion(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-rose-600 text-white text-xs sm:text-sm font-bold hover:bg-rose-700 transition shadow-xs"
            >
                <Trash2 className="w-4 h-4" />
                <span>حذف الحساب</span>
            </button>

            <ResponsiveModal
                open={confirmingUserDeletion}
                onClose={closeModal}
                maxWidth="max-w-md"
                title="هل أنت متأكد من حذف الحساب؟"
                subtitle="سيتم حذف جميع بياناتك وتقييماتك نهائياً. يرجى إدخال كلمة المرور للتأكيد."
            >
                <form onSubmit={deleteUser} className="space-y-4">
                    <div>
                        <label htmlFor="delete_password" className="block text-xs font-bold text-gray-700 mb-1.5">
                            كلمة المرور الحالية
                        </label>
                        <input
                            id="delete_password"
                            type="password"
                            ref={passwordInput}
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            className="w-full rounded-xl border-cream-300 text-sm focus:border-rose-500 focus:ring-rose-500"
                            placeholder="أدخل كلمة المرور للتأكيد..."
                            required
                        />
                        {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password}</p>}
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <button
                            type="button"
                            onClick={closeModal}
                            className="px-4 py-2 rounded-full bg-cream-100 text-gray-700 text-xs font-bold hover:bg-cream-200"
                        >
                            إلغاء
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="px-5 py-2 rounded-full bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 disabled:opacity-50"
                        >
                            تأكيد الحذف النهائي
                        </button>
                    </div>
                </form>
            </ResponsiveModal>
        </section>
    );
}
