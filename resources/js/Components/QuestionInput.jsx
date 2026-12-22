import { Check } from 'lucide-react';

const FREQUENCY_OPTIONS = [
    { value: 0, label: 'أبداً', sub: '0' },
    { value: 1, label: 'بعض الأيام', sub: '1' },
    { value: 2, label: 'معظم الأيام', sub: '2' },
    { value: 3, label: 'يومياً تقريباً', sub: '3' },
];

const IMPACT_OPTIONS = [
    { value: 0, label: 'لا يوجد تأثير', sub: '0' },
    { value: 1, label: 'تأثير بسيط', sub: '1' },
    { value: 2, label: 'تأثير متوسط', sub: '2' },
    { value: 3, label: 'تأثير شديد', sub: '3' },
];

const DURATION_OPTIONS = [
    { value: 1, label: 'أقل من أسبوعين' },
    { value: 2, label: 'من أسبوعين إلى أقل من شهر' },
    { value: 3, label: 'من شهر إلى أقل من 6 أشهر' },
    { value: 4, label: '6 أشهر فأكثر' },
    { value: 5, label: 'لا أتذكر / غير متأكد' },
];

const YES_NO_UNSURE_OPTIONS = [
    { value: 0, label: 'لا', sub: '0' },
    { value: 1, label: 'نعم', sub: '1' },
    { value: 2, label: 'غير متأكد / لا أتذكر', sub: '2' },
];

const OCD_TIME_OPTIONS = [
    { value: 0, label: 'أقل من 15 دقيقة', sub: '0' },
    { value: 1, label: 'من 15 إلى 30 دقيقة', sub: '1' },
    { value: 2, label: 'من 31 إلى 60 دقيقة', sub: '2' },
    { value: 3, label: 'أكثر من ساعة إلى 3 ساعات', sub: '3' },
    { value: 4, label: 'أكثر من 3 ساعات', sub: '4' },
];

export default function QuestionInput({ question, value, onChange }) {
    const scale = question.scale_type || 'frequency_0_3';

    if (scale === 'number') {
        return (
            <input
                type="number"
                min="5"
                max="120"
                value={value ?? ''}
                onChange={(e) => onChange(e.target.value)}
                placeholder="أدخل الرقم..."
                className="w-full sm:w-48 rounded-xl border-cream-300 bg-cream-50/70 focus:border-sakina-500 focus:ring-sakina-500 text-sm py-2.5 px-4 font-bold"
            />
        );
    }

    if (scale === 'text') {
        return (
            <input
                type="text"
                value={value ?? ''}
                onChange={(e) => onChange(e.target.value)}
                placeholder="اكتب إجابتك باختصار..."
                className="w-full rounded-xl border-cream-300 bg-cream-50/70 focus:border-sakina-500 focus:ring-sakina-500 text-sm py-2.5 px-4"
            />
        );
    }

    if (scale === 'yes_no_with_note') {
        const currentVal = typeof value === 'object' && value !== null ? value.value : value;
        const currentNote = typeof value === 'object' && value !== null ? value.note || '' : '';

        return (
            <div className="space-y-2.5">
                <div className="grid grid-cols-3 gap-2">
                    {YES_NO_UNSURE_OPTIONS.map((opt) => {
                        const active = currentVal === opt.value;
                        return (
                            <button
                                key={opt.value}
                                type="button"
                                onClick={() => onChange({ value: opt.value, note: currentNote })}
                                className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition active:scale-[0.98] ${
                                    active
                                        ? 'bg-gradient-to-r from-sakina-700 to-sakina-600 text-white border-transparent shadow-sm'
                                        : 'bg-cream-50/70 text-gray-700 border-cream-200 hover:bg-sakina-50'
                                }`}
                            >
                                {opt.label}
                            </button>
                        );
                    })}
                </div>
                {currentVal === 1 && (
                    <input
                        type="text"
                        value={currentNote}
                        onChange={(e) => onChange({ value: 1, note: e.target.value })}
                        placeholder="يرجى التوضيح أو تحديد النوع/الدواء (اختياري)..."
                        className="w-full rounded-xl border-sakina-200 bg-sakina-50/40 focus:border-sakina-500 focus:ring-sakina-500 text-xs py-2 px-3"
                    />
                )}
            </div>
        );
    }

    if (scale === 'multi_choice') {
        const selectedArr = Array.isArray(value) ? value : [];
        const opts = question.options || [];

        const toggle = (val) => {
            if (selectedArr.includes(val)) {
                onChange(selectedArr.filter((v) => v !== val));
            } else {
                onChange([...selectedArr, val]);
            }
        };

        return (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {opts.map((opt) => {
                    const active = selectedArr.includes(opt.value);
                    return (
                        <button
                            key={opt.value}
                            type="button"
                            onClick={() => toggle(opt.value)}
                            className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition inline-flex items-center justify-center gap-1.5 active:scale-[0.98] ${
                                active
                                    ? 'bg-gradient-to-r from-sakina-700 to-sakina-600 text-white border-transparent shadow-sm'
                                    : 'bg-cream-50/70 text-gray-700 border-cream-200 hover:bg-sakina-50'
                            }`}
                        >
                            {active && <Check className="w-3.5 h-3.5" />}
                            <span>{opt.label}</span>
                        </button>
                    );
                })}
            </div>
        );
    }

    const hasCustomOptions = Array.isArray(question.options) && question.options.length > 0;

    let options = FREQUENCY_OPTIONS;
    let colsClass = 'grid-cols-2';

    if (hasCustomOptions) {
        options = question.options;
        colsClass = options.length <= 3 ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-2';
    } else if (scale === 'impact_0_3') {
        options = IMPACT_OPTIONS;
        colsClass = 'grid-cols-2';
    } else if (scale === 'duration_1_5') {
        options = DURATION_OPTIONS;
        colsClass = 'grid-cols-1 sm:grid-cols-2';
    } else if (scale === 'yes_no_unsure') {
        options = YES_NO_UNSURE_OPTIONS;
        colsClass = 'grid-cols-3';
    } else if (scale === 'ocd_time_0_4') {
        options = OCD_TIME_OPTIONS;
        colsClass = 'grid-cols-1 sm:grid-cols-2';
    } else if (scale === 'safety' || scale === 'choice') {
        options = YES_NO_UNSURE_OPTIONS;
        colsClass = 'grid-cols-1 sm:grid-cols-3';
    }

    return (
        <div className={`grid ${colsClass} gap-2`}>
            {options.map((opt) => {
                const active = value === opt.value;
                const isDanger = scale === 'safety' && (opt.value === 'yes_now' || opt.value === 'plan' || opt.value === 'ideation');
                return (
                    <button
                        key={String(opt.value)}
                        type="button"
                        onClick={() => onChange(opt.value)}
                        className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition flex items-center justify-between gap-2 active:scale-[0.98] ${
                            active
                                ? isDanger
                                    ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                                    : 'bg-gradient-to-r from-sakina-700 to-sakina-600 text-white border-transparent shadow-sm'
                                : 'bg-cream-50/70 text-gray-700 border-cream-200 hover:bg-sakina-50 hover:border-sakina-300'
                        }`}
                    >
                        <span>{opt.label}</span>
                        {opt.sub !== undefined && (
                            <span
                                className={`text-[11px] px-1.5 py-0.5 rounded-md ${
                                    active ? 'bg-white/20 text-white' : 'bg-cream-200/70 text-gray-500'
                                }`}
                            >
                                {opt.sub}
                            </span>
                        )}
                    </button>
                );
            })}
        </div>
    );
}
