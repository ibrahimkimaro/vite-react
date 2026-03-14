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
                        initial={{ opacity: 0, y: -20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95, transition: { duration: 0.15 } }}
                        layout
                        className={`pointer-events-auto flex items-start gap-2.5 px-4 py-2.5 rounded-xl shadow-lg backdrop-blur-md border ${toast.type === 'success'
                            ? 'bg-emerald-500/95 border-emerald-400/60 text-white shadow-emerald-500/25'
                            : toast.type === 'warning'
                                ? 'bg-amber-500/95 border-amber-400/60 text-white shadow-amber-500/25'
                                : toast.type === 'error'
                                    ? 'bg-rose-500/95 border-rose-400/60 text-white shadow-rose-500/25'
                                    : 'bg-indigo-500/95 border-indigo-400/60 text-white shadow-indigo-500/25'
                            }`}
                    >
                        <div className="shrink-0 mt-0.5">
                            {toast.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-white" /> :
                                toast.type === 'warning' ? <AlertCircle className="w-4 h-4 text-white" /> :
                                    toast.type === 'error' ? <AlertCircle className="w-4 h-4 text-white" /> :
                                        <Info className="w-4 h-4 text-white" />}
                        </div>

                        <p className="text-xs font-semibold leading-relaxed text-white/95 whitespace-nowrap">
                            {toast.message}
                        </p>

                        <button
                            onClick={() => removeToast(toast.id)}
                            className="p-0.5 rounded-md hover:bg-white/15 transition-all active:scale-90 shrink-0 ml-2"
                            aria-label="Close notification"
                        >
                            <X className="w-3.5 h-3.5 text-white/80" />
                        </button>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
};

export default NotificationToast;
