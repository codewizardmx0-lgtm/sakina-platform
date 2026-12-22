import { Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { toast } from 'sonner';
import {
    BookOpen,
    ClipboardCheck,
    Home as HomeIcon,
    LogOut,
    Menu,
    Settings,
    ShieldCheck,
    Stethoscope,
    User,
    X,
} from 'lucide-react';
import SakinaLogo from '@/Components/SakinaLogo';

export default function SakinaLayout({ children }) {
    const { auth, flash } = usePage().props;
    const user = auth?.user;
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        if (flash?.success) toast.success(flash.success);
        if (flash?.error) toast.error(flash.error);
    }, [flash?.success, flash?.error]);

    const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';

    const dashboardRoute = isAdmin
        ? route('admin.dashboard')
        : user?.role === 'specialist'
        ? route('specialist.dashboard')
        : route('user.profile');

    const dashboardLabel =
        user?.role === 'super_admin'
            ? 'لوحة Super Admin'
            : user?.role === 'admin'
            ? 'لوحة الإدارة'
            : user?.role === 'specialist'
            ? 'لوحة المستشار'
            : 'ملفي الشخصي';

    const DashIcon = isAdmin ? Settings : user?.role === 'specialist' ? Stethoscope : User;

    const isStaff = isAdmin || user?.role === 'specialist';

    const navItems = [
        { href: route('home'), label: 'الرئيسية', icon: HomeIcon, active: route().current('home') },
        { href: route('assessment.index'), label: 'التقييم النفسي', icon: ClipboardCheck, active: route().current('assessment.*') },
        { href: route('specialists.directory'), label: 'دليل المستشارين', icon: Stethoscope, active: route().current('specialists.*') },
        { href: route('articles.index'), label: 'المقالات التوعوية', icon: BookOpen, active: route().current('articles.*') },
    ];

    return (
        <div className="min-h-screen flex flex-col bg-sakina-mesh text-gray-800 overflow-x-hidden" dir="rtl">
            {/* Glassmorphic Header */}
            <header className="sticky top-0 z-40 bg-cream-50/85 backdrop-blur-md border-b border-cream-200/80 print:hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
                    <Link href={isStaff ? dashboardRoute : route('home')} className="hover:opacity-90 transition shrink-0 whitespace-nowrap">
                        <SakinaLogo />
                    </Link>

                    {/* Desktop Nav */}
                    {!isStaff ? (
                        <nav className="hidden lg:flex items-center gap-1 text-sm font-bold text-gray-700 shrink-0">
                            {navItems.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <Link
                                        key={item.label}
                                        href={item.href}
                                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full whitespace-nowrap transition ${
                                            item.active
                                                ? 'bg-gradient-to-r from-sakina-50 to-emerald-50 text-sakina-800 border border-sakina-200/80 shadow-xs'
                                                : 'hover:text-sakina-700 hover:bg-white/70'
                                        }`}
                                    >
                                        <Icon className="w-4 h-4 text-sakina-600 shrink-0" strokeWidth={1.75} />
                                        <span>{item.label}</span>
                                    </Link>
                                );
                            })}
                        </nav>
                    ) : (
                        <div className="hidden lg:inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sakina-50 border border-sakina-200 text-xs font-bold text-sakina-800 whitespace-nowrap shrink-0">
                            <ShieldCheck className="w-4 h-4 text-sakina-700 shrink-0" />
                            <span>
                                {user?.role === 'super_admin'
                                    ? 'وضع المشرف العام (Super Admin)'
                                    : user?.role === 'admin'
                                    ? 'وضع الإدارة المركزية'
                                    : 'بوابة المستشار النفسي'}
                            </span>
                        </div>
                    )}

                    {/* Auth Actions */}
                    <div className="hidden lg:flex items-center gap-2 shrink-0">
                        {user ? (
                            <>
                                <Link
                                    href={dashboardRoute}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sakina-50 text-sakina-800 border border-sakina-200 text-xs font-bold hover:bg-sakina-100 transition active:scale-[0.98] whitespace-nowrap"
                                >
                                    <DashIcon className="w-3.5 h-3.5 text-sakina-600 shrink-0" />
                                    <span>{dashboardLabel}</span>
                                </Link>
                                <Link
                                    href={route('logout')}
                                    method="post"
                                    as="button"
                                    className="inline-flex items-center gap-1 px-3 py-2 rounded-full text-xs font-bold text-gray-500 hover:text-rose-600 hover:bg-rose-50 transition whitespace-nowrap"
                                >
                                    <LogOut className="w-3.5 h-3.5 shrink-0" />
                                    <span>خروج</span>
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link
                                    href={route('login')}
                                    className="px-4 py-2 rounded-full text-xs font-bold text-sakina-800 hover:bg-white/80 transition whitespace-nowrap"
                                >
                                    تسجيل الدخول
                                </Link>
                                <Link
                                    href={route('register')}
                                    className="px-5 py-2 rounded-full bg-gradient-to-r from-sakina-700 to-sakina-600 text-white text-xs font-bold hover:opacity-95 shadow-sm transition active:scale-[0.98] whitespace-nowrap"
                                >
                                    حساب جديد
                                </Link>
                            </>
                        )}
                    </div>

                    {/* Mobile / Tablet Menu Toggle */}
                    <button
                        type="button"
                        onClick={() => setMobileOpen(!mobileOpen)}
                        className="lg:hidden p-2 rounded-xl bg-white/80 border border-cream-200 text-sakina-800 shrink-0"
                        aria-label="القائمة"
                    >
                        {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </button>
                </div>

                {/* Animated Mobile Menu */}
                <AnimatePresence>
                    {mobileOpen && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="lg:hidden overflow-hidden bg-white/95 backdrop-blur-md border-b border-cream-200"
                        >
                            <div className="px-4 py-4 space-y-1.5">
                                {!isStaff &&
                                    navItems.map((item) => {
                                        const Icon = item.icon;
                                        return (
                                            <Link
                                                key={item.label}
                                                href={item.href}
                                                onClick={() => setMobileOpen(false)}
                                                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-bold text-sm text-gray-700 hover:bg-sakina-50 hover:text-sakina-800"
                                            >
                                                <Icon className="w-4 h-4 text-sakina-600" />
                                                <span>{item.label}</span>
                                            </Link>
                                        );
                                    })}
                                <div className="pt-3 mt-2 border-t border-cream-200 flex gap-2">
                                    {user ? (
                                        <>
                                            <Link
                                                href={dashboardRoute}
                                                className="flex-1 text-center py-2.5 rounded-full bg-sakina-700 text-white text-xs font-bold"
                                            >
                                                {dashboardLabel}
                                            </Link>
                                            <Link
                                                href={route('logout')}
                                                method="post"
                                                as="button"
                                                className="px-4 py-2.5 rounded-full bg-rose-50 text-rose-600 text-xs font-bold"
                                            >
                                                خروج
                                            </Link>
                                        </>
                                    ) : (
                                        <>
                                            <Link
                                                href={route('login')}
                                                className="flex-1 text-center py-2.5 rounded-full border border-sakina-600 text-sakina-700 text-xs font-bold"
                                            >
                                                تسجيل الدخول
                                            </Link>
                                            <Link
                                                href={route('register')}
                                                className="flex-1 text-center py-2.5 rounded-full bg-gradient-to-r from-sakina-700 to-sakina-600 text-white text-xs font-bold"
                                            >
                                                حساب جديد
                                            </Link>
                                        </>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </header>

            {/* Main Content */}
            <main className="flex-1">{children}</main>

            {/* Footer */}
            <footer className="bg-gradient-to-b from-sakina-800 to-sakina-900 text-sakina-100 mt-16 print:hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                        <SakinaLogo light />
                        <div className="flex flex-wrap justify-center gap-5 text-xs sm:text-sm text-sakina-200">
                            <Link href={route('home')} className="hover:text-white transition">
                                الرئيسية
                            </Link>
                            <Link href={route('assessment.index')} className="hover:text-white transition">
                                مقياس التقييم الأولي
                            </Link>
                            <Link href={route('specialists.directory')} className="hover:text-white transition">
                                دليل المستشارين
                            </Link>
                            <Link href={route('articles.index')} className="hover:text-white transition">
                                المقالات التوعوية
                            </Link>
                            <Link href={route('specialist.login')} className="hover:text-white transition text-sakina-200">
                                بوابة المختصين
                            </Link>
                            <Link href={route('admin.login')} className="hover:text-white transition text-sakina-200">
                                بوابة الإدارة
                            </Link>
                        </div>
                        <div className="text-xs bg-white/10 px-4 py-2 rounded-full border border-white/15 inline-flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4 text-sakina-200" />
                            <span>تقييم أولي غير تشخيصي • سرية تامة 100%</span>
                        </div>
                    </div>
                    <div className="border-t border-white/10 mt-8 pt-6 text-center text-xs text-sakina-300">
                        جميع الحقوق محفوظة © منصة سكينة للدعم والاستشارات النفسية 2026
                    </div>
                </div>
            </footer>
        </div>
    );
}
