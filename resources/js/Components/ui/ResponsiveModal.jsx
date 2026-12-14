import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Drawer } from 'vaul';
import { X } from 'lucide-react';

export default function ResponsiveModal({ open, onClose, title, subtitle, badge, children, maxWidth = 'max-w-2xl' }) {
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const mq = window.matchMedia('(max-width: 767px)');
        setIsMobile(mq.matches);
        const handler = (e) => setIsMobile(e.matches);
        mq.addEventListener('change', handler);
        return () => mq.removeEventListener('change', handler);
    }, []);

    if (isMobile) {
        return (
            <Drawer.Root open={open} onOpenChange={(v) => !v && onClose?.()}>
                <Drawer.Portal>
                    <Drawer.Overlay className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm" />
                    <Drawer.Content
                        dir="rtl"
                        className="fixed inset-x-0 bottom-0 z-50 flex flex-col rounded-t-3xl bg-cream-50 max-h-[88vh] border-t border-cream-200 shadow-2xl focus:outline-none"
                    >
                        <div className="mx-auto mt-3 mb-2 h-1.5 w-12 rounded-full bg-cream-300 shrink-0" />
                        <div className="px-5 pb-3 border-b border-cream-200 flex items-start justify-between gap-3">
                            <div>
                                {badge && <div className="mb-1.5">{badge}</div>}
                                {title && <Drawer.Title className="text-lg font-extrabold text-sakina-900">{title}</Drawer.Title>}
                                {subtitle && <Drawer.Description className="text-xs text-gray-500 mt-0.5">{subtitle}</Drawer.Description>}
                            </div>
                            <button
                                type="button"
                                onClick={onClose}
                                className="p-2 rounded-full bg-white border border-cream-200 text-gray-500 hover:bg-cream-100"
                                aria-label="إغلاق"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="p-5 overflow-y-auto flex-1">{children}</div>
                    </Drawer.Content>
                </Drawer.Portal>
            </Drawer.Root>
        );
    }

    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="fixed inset-0 z-50 bg-sakina-900/40 backdrop-blur-sm flex items-center justify-center p-4"
                    onClick={onClose}
                    dir="rtl"
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.96, y: 12 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96, y: 12 }}
                        transition={{ duration: 0.24, ease: 'easeOut' }}
                        className={`bg-white rounded-3xl ${maxWidth} w-full p-6 sm:p-8 max-h-[88vh] overflow-y-auto shadow-glass border border-cream-200`}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {(title || badge) && (
                            <div className="flex items-start justify-between gap-4 mb-4">
                                <div>
                                    {badge && <div className="mb-2">{badge}</div>}
                                    {title && <h3 className="text-xl sm:text-2xl font-extrabold text-sakina-900">{title}</h3>}
                                    {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
                                </div>
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="p-2 rounded-full bg-cream-100 text-gray-500 hover:bg-cream-200 transition"
                                    aria-label="إغلاق"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        )}
                        {children}
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
