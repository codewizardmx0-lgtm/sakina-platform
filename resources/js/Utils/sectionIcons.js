import {
    Activity,
    Brain,
    ClipboardList,
    CloudRain,
    Flame,
    HeartHandshake,
    Moon,
    RefreshCw,
    ShieldAlert,
    Smile,
    Sparkles,
    Zap,
} from 'lucide-react';

export const SECTION_ICONS = {
    'cloud-rain': CloudRain,
    zap: Zap,
    flame: Flame,
    'refresh-cw': RefreshCw,
    'shield-alert': ShieldAlert,
    moon: Moon,
    brain: Brain,
    smile: Smile,
    activity: Activity,
    'heart-handshake': HeartHandshake,
    clipboard: ClipboardList,
    sparkles: Sparkles,
};

export const SECTION_ICON_OPTIONS = [
    { key: 'sparkles', label: 'عام / نجمة' },
    { key: 'cloud-rain', label: 'اكتئاب / سحابة' },
    { key: 'zap', label: 'قلق / توتر' },
    { key: 'flame', label: 'احتراق / ضغط' },
    { key: 'refresh-cw', label: 'وسواس / تكرار' },
    { key: 'shield-alert', label: 'صدمة / حماية' },
    { key: 'moon', label: 'نوم / هدوء' },
    { key: 'brain', label: 'تركيز / إدراك' },
    { key: 'smile', label: 'مزاج / توازن' },
    { key: 'activity', label: 'مؤشر / نشاط' },
];

export const getSectionIcon = (key) => SECTION_ICONS[key] || Sparkles;
