export default function SakinaLogo({
    className = 'h-11 w-11',
    showText = true,
    light = false,
    variant = 'header',
}) {
    if (variant === 'full') {
        return (
            <div className="inline-flex items-center justify-center select-none">
                <img
                    src="/images/sakina-logo.png"
                    alt="منصة سكينة للدعم والاستشارات النفسية"
                    className={`${className === 'h-11 w-11' ? 'h-28 w-auto' : className} object-contain drop-shadow-sm`}
                />
            </div>
        );
    }

    return (
        <div className="inline-flex items-center gap-2.5 select-none">
            <div
                className={`${className} rounded-full flex items-center justify-center p-1 shadow-xs transition-transform hover:scale-105 ${
                    light
                        ? 'bg-cream-50/95 border border-white/40'
                        : 'bg-white border border-sakina-200'
                }`}
            >
                <img
                    src="/images/sakina-icon.png"
                    alt="شعار منصة سكينة"
                    className="w-full h-full object-contain"
                />
            </div>
            {showText && (
                <div className="leading-tight">
                    <span
                        className={`block text-lg sm:text-xl font-extrabold tracking-tight ${
                            light ? 'text-white' : 'text-sakina-800'
                        }`}
                    >
                        منصة سكينة
                    </span>
                    <span
                        className={`block text-[10px] font-bold ${
                            light ? 'text-sakina-200' : 'text-sakina-600'
                        }`}
                    >
                        للدعم والاستشارات النفسية
                    </span>
                </div>
            )}
        </div>
    );
}
