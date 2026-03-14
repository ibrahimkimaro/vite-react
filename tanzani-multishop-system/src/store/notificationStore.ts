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

export const useNotificationStore = create<NotificationStore>((set, get) => ({
    toasts: [],
    showToast: (message, type) => {
        // Check for duplicate messages (same message and type shown recently)
        const existingToast = get().toasts.find(
            (t) => t.message === message && t.type === type
        );

        // If duplicate exists, don't add another one
        if (existingToast) {
            console.log('⚠️ Duplicate toast prevented:', message);
            return;
        }

        const id = Math.random().toString(36).substring(7);
        set((state) => ({
            toasts: [...state.toasts, { id, message, type }],
        }));

        // Auto remove after 5 seconds
        setTimeout(() => {
            set((state) => ({
                toasts: state.toasts.filter((t) => t.id !== id),
            }));
        }, 5000);
    },
    removeToast: (id) => {
        set((state) => ({
            toasts: state.toasts.filter((t) => t.id !== id),
        }));
    },
}));

