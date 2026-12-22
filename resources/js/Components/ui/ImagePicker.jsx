import { useRef, useState } from 'react';
import { ImagePlus, Link2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { compressImageToDataUrl } from '@/Utils/imageUpload';

export default function ImagePicker({
    label = 'الصورة',
    value = '',
    onChange,
    shape = 'avatar', // 'avatar' | 'cover'
    maxWidth = 360,
    maxHeight = 360,
    allowUrl = true,
}) {
    const fileRef = useRef(null);
    const [showUrl, setShowUrl] = useState(false);
    const [urlDraft, setUrlDraft] = useState('');
    const [busy, setBusy] = useState(false);

    const handleFile = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setBusy(true);
        try {
            const dataUrl = await compressImageToDataUrl(file, maxWidth, maxHeight, 0.78);
            onChange(dataUrl);
            toast.success('تم تجهيز الصورة بنجاح (مضغوطة للحفظ الدائم).');
        } catch (err) {
            toast.error(err.message || 'تعذر معالجة الصورة.');
        } finally {
            setBusy(false);
            e.target.value = '';
        }
    };

    const applyUrl = () => {
        const trimmed = urlDraft.trim();
        if (!trimmed) return;
        onChange(trimmed);
        setUrlDraft('');
        setShowUrl(false);
    };

    return (
        <div className="space-y-2">
            {label && <label className="block text-xs font-bold text-gray-700">{label}</label>}
            <div className="flex flex-wrap items-center gap-3">
                {value ? (
                    <img
                        src={value}
                        alt={label}
                        className={
                            shape === 'cover'
                                ? 'w-36 h-20 rounded-2xl object-cover border border-sakina-200 shadow-xs'
                                : 'w-16 h-16 rounded-full object-cover border-2 border-sakina-200 shadow-xs'
                        }
                    />
                ) : (
                    <div
                        className={`${
                            shape === 'cover' ? 'w-36 h-20 rounded-2xl' : 'w-16 h-16 rounded-full'
                        } bg-sakina-50 border border-dashed border-sakina-300 flex items-center justify-center text-sakina-600`}
                    >
                        <ImagePlus className="w-5 h-5" />
                    </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                    <input
                        ref={fileRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFile}
                        className="hidden"
                    />
                    <button
                        type="button"
                        disabled={busy}
                        onClick={() => fileRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-sakina-50 text-sakina-800 border border-sakina-200 text-xs font-bold hover:bg-sakina-100 transition"
                    >
                        <ImagePlus className="w-3.5 h-3.5" />
                        <span>{busy ? 'جاري الضغط...' : value ? 'تغيير الصورة' : 'رفع صورة'}</span>
                    </button>

                    {allowUrl && (
                        <button
                            type="button"
                            onClick={() => setShowUrl(!showUrl)}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-white border border-cream-300 text-gray-700 text-xs font-bold hover:bg-cream-50 transition"
                        >
                            <Link2 className="w-3.5 h-3.5" />
                            <span>رابط</span>
                        </button>
                    )}

                    {value && (
                        <button
                            type="button"
                            onClick={() => onChange('')}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold hover:bg-rose-100 transition"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>إزالة</span>
                        </button>
                    )}
                </div>
            </div>

            {showUrl && (
                <div className="flex gap-2 pt-1">
                    <input
                        type="url"
                        value={urlDraft}
                        onChange={(e) => setUrlDraft(e.target.value)}
                        placeholder="https://example.com/image.jpg"
                        className="flex-1 rounded-xl border-cream-300 text-xs py-2"
                    />
                    <button
                        type="button"
                        onClick={applyUrl}
                        className="px-4 py-2 rounded-xl bg-sakina-700 text-white text-xs font-bold"
                    >
                        تطبيق
                    </button>
                </div>
            )}
            <p className="text-[11px] text-gray-400">
                تُضغط الصورة وتُحفظ مباشرة داخل قاعدة البيانات حتى لا تُفقد عند إعادة تشغيل الخادم.
            </p>
        </div>
    );
}
