import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Pause, Play, Wind } from 'lucide-react';
import ResponsiveModal from '@/Components/ui/ResponsiveModal';

const PHASES = [
    { label: 'شهيق عميق عبر الأنف...', seconds: 4, scale: 1.24, ring: 'from-sakina-200/70 to-lavender-200/70' },
    { label: 'احبس أنفاسك بهدوء...', seconds: 7, scale: 1.24, ring: 'from-lavender-300/70 to-sakina-300/70' },
    { label: 'زفير بطيء ومريح...', seconds: 8, scale: 0.94, ring: 'from-sakina-100/70 to-cream-200/70' },
];

export default function BreathingModal({ isOpen, onClose }) {
    const [running, setRunning] = useState(false);
    const [phaseIdx, setPhaseIdx] = useState(0);
    const [secondsLeft, setSecondsLeft] = useState(PHASES[0].seconds);

    useEffect(() => {
        if (!isOpen) {
            setRunning(false);
            setPhaseIdx(0);
            setSecondsLeft(PHASES[0].seconds);
        }
    }, [isOpen]);

    useEffect(() => {
        if (!running) return;
        const timer = setInterval(() => {
            setSecondsLeft((prev) => {
                if (prev > 1) return prev - 1;
                const nextPhase = (phaseIdx + 1) % PHASES.length;
                setPhaseIdx(nextPhase);
                return PHASES[nextPhase].seconds;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [running, phaseIdx]);

    const current = PHASES[phaseIdx];

    return (
        <ResponsiveModal
            open={isOpen}
            onClose={onClose}
            maxWidth="max-w-md"
            badge={
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-lavender-50 text-lavender-700 text-xs font-bold border border-lavender-200">
                    <Wind className="w-3.5 h-3.5" />
                    <span>تمرين التنفس الهادئ (4-7-8)</span>
                </span>
            }
            title="استرخاء لحظي"
            subtitle="خذ دقيقة واحدة لتهدئة نبضات قلبك وتخفيف التوتر"
        >
            <div className="text-center space-y-6 py-2">
                <div className="py-8 flex flex-col items-center justify-center relative">
                    <motion.div
                        animate={{ scale: running ? current.scale : 1 }}
                        transition={{ duration: 1.1, ease: 'easeInOut' }}
                        className={`w-44 h-44 rounded-full bg-gradient-to-br ${
                            running ? current.ring : 'from-sakina-100/80 to-lavender-100/80'
                        } flex items-center justify-center border-4 border-white shadow-glass`}
                    >
                        <div className="w-32 h-32 rounded-full bg-white/85 backdrop-blur-sm flex flex-col items-center justify-center shadow-inner">
                            <div className="text-4xl font-extrabold text-sakina-800">
                                {running ? secondsLeft : '4-7-8'}
                            </div>
                            <div className="text-xs font-bold text-lavender-700 mt-1">
                                {running ? 'ثانية' : 'جاهز للبدء'}
                            </div>
                        </div>
                    </motion.div>

                    <p className="mt-8 text-base font-extrabold text-sakina-900 min-h-[24px]">
                        {running ? current.label : 'اضغط ابدأ واتبع حركة الدائرة'}
                    </p>
                </div>

                <div className="flex justify-center">
                    <button
                        type="button"
                        onClick={() => setRunning(!running)}
                        className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-gradient-to-r from-sakina-700 to-lavender-700 text-white font-bold text-sm hover:opacity-95 transition shadow-md active:scale-[0.98]"
                    >
                        {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                        <span>{running ? 'إيقاف مؤقت' : 'ابدأ التمرين'}</span>
                    </button>
                </div>
            </div>
        </ResponsiveModal>
    );
}
