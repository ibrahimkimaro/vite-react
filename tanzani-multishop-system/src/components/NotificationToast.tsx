import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, X, Info } from 'lucide-react';
import { useNotificationStore } from '../store/notificationStore';

const NotificationToast: React.FC = () => {
    const { toasts, removeToast } = useNotificationStore();

    return (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-2 pointer-events-none">
            <AnimatePresence>
                {toasts.map((toast) => (
                    <motion.div
                        key={toast.id}
                        initial={{ opacity: 0, y: -50, scale: 0.8 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
                        layout
                        className={`pointer-events-auto flex items-center gap-4 px-6 py-4 rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.12)] backdrop-blur-xl border min-w-[320px] ${toast.type === 'success' ? 'bg-emerald-500/90 border-emerald-400/50 text-white shadow-emerald-500/20' :
                            toast.type === 'warning' ? 'bg-amber-500/90 border-amber-400/50 text-white shadow-amber-500/20' :
                                toast.type === 'error' ? 'bg-rose-500/90 border-rose-400/50 text-white shadow-rose-500/20' :
                                    'bg-indigo-500/90 border-indigo-400/50 text-white shadow-indigo-500/20'
                            }`}
                    >
                        <div className="shrink-0 p-1.5 bg-white/20 rounded-full">
                            {toast.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-white" /> :
                                toast.type === 'warning' ? <AlertCircle className="w-5 h-5 text-white" /> :
                                    toast.type === 'error' ? <X className="w-5 h-5 text-white" /> :
                                        <Info className="w-5 h-5 text-white" />}
                        </div>

                        <p className="flex-1 text-sm font-bold tracking-wide drop-shadow-sm">{toast.message}</p>

                        <button
                            onClick={() => removeToast(toast.id)}
                            className="p-1 rounded-full hover:bg-white/20 transition-all active:scale-90"
                        >
                            <X className="w-4 h-4 text-white/90" />
                        </button>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
};

export default NotificationToast;
