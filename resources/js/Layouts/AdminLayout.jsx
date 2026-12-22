import { Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Globe, LogOut, Menu, Settings, ShieldCheck, X } from 'lucide-react';
import SakinaLogo from '@/Components/SakinaLogo';

export default function AdminLayout({ children, activeTab, setActiveTab, navItems = [] }) {
    const { auth, flash } = usePage().props;
    const user = auth?.user;
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        if (flash?.success) toast.success(flash.success);
        if (flash?.error) toast.error(flash.error);
    }, [flash?.success, flash?.error]);

    const isSuperAdmin = user?.role === 'super_admin';

    return (
        <div className="min-h-screen flex bg-sakina-mesh text-gray-800" dir="rtl">
            {/* Sidebar: Pure Deep Botanical Sage Executive Theme */}
            <aside
                className={`fixed inset-y-0 right-0 z-40 w-68 bg-gradient-to-b from-sakina-800 via-sakina-900 to-sakina-900 text-sakina-50 flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 shadow-xl ${
                    sidebarOpen ? 'translate-x-0' : 'translate-x-full'
                }`}
            >
                <div>
                    <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
                        <div className="flex items-center gap-2.5">
                            <SakinaLogo showText={false} light className="w-9 h-9" />
                            <div>
                                <div className="text-sm font-extrabold text-white">سكينة الإدارة</div>
                                <div className="text-[10px] text-sakina-200 font-bold tracking-wider">
                                    {isSuperAdmin ? 'SUPER ADMIN' : 'ADMIN CONSOLE'}
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={() => setSidebarOpen(false)}
                            className="lg:hidden text-sakina-200 hover:text-white"
                            aria-label="إغلاق"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <nav className="p-4 space-y-1.5">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const active = activeTab === item.id;
                            return (
                                <button
                                    key={item.id}
                                    onClick={() => {
                                        setActiveTab?.(item.id);
                                        setSidebarOpen(false);
                                    }}
                                    className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-bold transition ${
                                        active
                                            ? 'bg-sakina-500 text-white shadow-md'
                                            : 'text-sakina-100 hover:bg-white/10 hover:text-white'
                                    }`}
                                >
                                    <span className="inline-flex items-center gap-2.5">
                                        {Icon && <Icon className="w-4 h-4 shrink-0" />}
                                        <span>{item.label}</span>
                                    </span>
                                    {item.badge > 0 && (
                                        <span className="px-2 py-0.5 rounded-full bg-amber-400 text-sakina-900 text-[10px] font-extrabold">
                                            {item.badge}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </nav>
                </div>

                <div className="p-4 border-t border-white/10 space-y-2">
                    <Link
                        href={route('home')}
                        className="flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-full bg-white/10 text-sakina-50 text-xs font-bold hover:bg-white/20 transition"
                    >
                        <Globe className="w-3.5 h-3.5" />
                        <span>بوابة المستفيدين</span>
                    </Link>
                    <Link
                        href={route('logout')}
                        method="post"
                        as="button"
                        className="flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-full bg-rose-500/20 text-rose-200 text-xs font-bold hover:bg-rose-500/30 transition"
                    >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>تسجيل الخروج</span>
                    </Link>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="h-16 bg-white/85 backdrop-blur-md border-b border-cream-200 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden p-2 rounded-xl bg-sakina-50 text-sakina-800"
                            aria-label="فتح القائمة"
                        >
                            <Menu className="w-5 h-5" />
                        </button>
                        <span className="inline-flex items-center gap-2 text-sm font-bold text-sakina-800">
                            <ShieldCheck className="w-4 h-4 text-sakina-600" />
                            <span>بوابة الإدارة والتحكم المركزي</span>
                        </span>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="text-left hidden sm:block">
                            <div className="text-xs font-extrabold text-sakina-900">
                                {isSuperAdmin ? 'Super Admin' : user?.name}
                            </div>
                            <div className="text-[11px] text-sakina-700 font-bold">
                                {isSuperAdmin ? 'المشرف العام للنظام' : 'مشرف النظام'}
                            </div>
                        </div>
                        <div className="w-9 h-9 rounded-2xl bg-sakina-700 text-white flex items-center justify-center shadow-xs">
                            <Settings className="w-4 h-4" />
                        </div>
                    </div>
                </header>

                <main className="flex-1 p-4 sm:p-8">{children}</main>
            </div>
        </div>
    );
}
