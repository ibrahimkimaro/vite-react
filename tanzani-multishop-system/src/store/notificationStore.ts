import { create } from 'zustand';

export type ToastType = 'success' | 'info' | 'warning' | 'error';

interface ToastData {
    id: string;
    message: string;
    type: ToastType;
}

interface NotificationStore {
    toasts: ToastData[];
    showToast: (message: string, type: 'success' | 'info' | 'warning' | 'error') => void;
    removeToast: (id: string) => void;
}

export const useNotificationStore = create<NotificationStore>((set) => ({
    toasts: [],
    showToast: (message, type) => {
        const id = Math.random().toString(36).substring(7);
        set((state) => ({
            toasts: [...state.toasts, { id, message, type }],
        }));

        // Auto remove after 5 seconds
        setTimeout(() => {
            set((state) => ({
                toasts: state.toasts.filter((t) => t.id !== id),
            }));
        }, 20000);
    },
    removeToast: (id) => {
        set((state) => ({
            toasts: state.toasts.filter((t) => t.id !== id),
        }));
    },
}));
