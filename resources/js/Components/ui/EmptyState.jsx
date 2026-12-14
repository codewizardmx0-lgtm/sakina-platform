import { Sparkles } from 'lucide-react';
import { Link } from '@inertiajs/react';

export default function EmptyState({
    icon: Icon = Sparkles,
    title,
    description,
    actionLabel,
    actionHref,
    onAction,
}) {
    return (
        <div className="bg-white/90 rounded-3xl border border-cream-200 p-10 text-center shadow-soft space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-sakina-100 to-lavender-100 text-sakina-700 flex items-center justify-center mx-auto shadow-sm">
                <Icon className="w-7 h-7" strokeWidth={1.65} />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
                <h3 className="text-base sm:text-lg font-bold text-sakina-900">{title}</h3>
                {description && <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">{description}</p>}
            </div>
            {(actionLabel && (actionHref || onAction)) && (
                <div className="pt-1">
                    {actionHref ? (
                        <Link
                            href={actionHref}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-sakina-700 text-white text-xs sm:text-sm font-bold hover:bg-sakina-600 transition shadow-sm"
                        >
                            {actionLabel}
                        </Link>
                    ) : (
                        <button
                            type="button"
                            onClick={onAction}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-sakina-700 text-white text-xs sm:text-sm font-bold hover:bg-sakina-600 transition shadow-sm"
                        >
                            {actionLabel}
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
