export const COLOR_PALETTES = {
    emerald: {
        label: 'أخضر زمردي',
        swatch: 'bg-emerald-600',
        bg: 'bg-emerald-50/90 border-emerald-300 text-emerald-950',
        badge: 'bg-emerald-700 text-white',
        pill: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        bar: 'bg-emerald-600',
        text: 'text-emerald-700',
    },
    green: {
        label: 'أخضر فاتح',
        swatch: 'bg-green-600',
        bg: 'bg-green-50/90 border-green-300 text-green-950',
        badge: 'bg-green-700 text-white',
        pill: 'bg-green-50 text-green-800 border-green-200',
        bar: 'bg-green-600',
        text: 'text-green-700',
    },
    teal: {
        label: 'تركوازي هادئ',
        swatch: 'bg-teal-600',
        bg: 'bg-teal-50/90 border-teal-300 text-teal-950',
        badge: 'bg-teal-700 text-white',
        pill: 'bg-teal-50 text-teal-800 border-teal-200',
        bar: 'bg-teal-600',
        text: 'text-teal-700',
    },
    sky: {
        label: 'أزرق سماوي',
        swatch: 'bg-sky-600',
        bg: 'bg-sky-50/90 border-sky-300 text-sky-950',
        badge: 'bg-sky-700 text-white',
        pill: 'bg-sky-50 text-sky-800 border-sky-200',
        bar: 'bg-sky-600',
        text: 'text-sky-700',
    },
    amber: {
        label: 'كهرماني / أصفر',
        swatch: 'bg-amber-500',
        bg: 'bg-amber-50/90 border-amber-300 text-amber-950',
        badge: 'bg-amber-600 text-white',
        pill: 'bg-amber-50 text-amber-800 border-amber-200',
        bar: 'bg-amber-500',
        text: 'text-amber-700',
    },
    orange: {
        label: 'برتقالي تحذيري',
        swatch: 'bg-orange-500',
        bg: 'bg-orange-50/90 border-orange-300 text-orange-950',
        badge: 'bg-orange-600 text-white',
        pill: 'bg-orange-50 text-orange-800 border-orange-200',
        bar: 'bg-orange-500',
        text: 'text-orange-700',
    },
    rose: {
        label: 'وردي / أحمر',
        swatch: 'bg-rose-600',
        bg: 'bg-rose-50/90 border-rose-300 text-rose-950',
        badge: 'bg-rose-600 text-white',
        pill: 'bg-rose-50 text-rose-700 border-rose-200',
        bar: 'bg-rose-500',
        text: 'text-rose-700',
    },
    red: {
        label: 'أحمر عاجل',
        swatch: 'bg-red-700',
        bg: 'bg-red-50/90 border-red-300 text-red-950',
        badge: 'bg-red-700 text-white',
        pill: 'bg-red-50 text-red-800 border-red-200',
        bar: 'bg-red-600',
        text: 'text-red-700',
    },
    slate: {
        label: 'رمادي محايد',
        swatch: 'bg-slate-600',
        bg: 'bg-slate-50/90 border-slate-300 text-slate-900',
        badge: 'bg-slate-700 text-white',
        pill: 'bg-slate-100 text-slate-800 border-slate-200',
        bar: 'bg-slate-600',
        text: 'text-slate-700',
    },
};

export const getSeverityStyle = (color = null, level = 'moderate') => {
    if (color && COLOR_PALETTES[color]) {
        return COLOR_PALETTES[color];
    }
    if (level === 'low') return COLOR_PALETTES.emerald;
    if (level === 'high') return COLOR_PALETTES.rose;
    return COLOR_PALETTES.amber;
};

export const getSeverityLabel = (assessment) => {
    if (assessment?.result_label) return assessment.result_label;
    if (assessment?.severity_level === 'low') return 'طبيعي';
    if (assessment?.severity_level === 'high') return 'خطير';
    return 'متوسط';
};
