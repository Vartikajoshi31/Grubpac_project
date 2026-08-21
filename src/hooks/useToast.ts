import { create } from 'zustand';

export type ToastType = 'info' | 'success' | 'warning' | 'error';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
  duration?: number;
}

interface ToastStore {
  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id'>) => string;
  removeToast: (id: string) => void;
  clearToasts: () => void;
}

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],

  addToast: (toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const duration = toast.duration ?? 4000;

    const newToast: ToastMessage = {
      ...toast,
      id,
      duration,
    };

    set((state) => ({
      toasts: [...state.toasts, newToast],
    }));

    if (duration > 0) {
      setTimeout(() => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }));
      }, duration);
    }

    return id;
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },

  clearToasts: () => {
    set({ toasts: [] });
  },
}));

export const useToast = () => {
  const { addToast, removeToast, clearToasts, toasts } = useToastStore();

  return {
    toasts,
    toast: (message: string, options?: { type?: ToastType; title?: string; duration?: number }) =>
      addToast({
        message,
        type: options?.type || 'info',
        title: options?.title,
        duration: options?.duration,
      }),
    success: (message: string, title?: string) =>
      addToast({ message, title, type: 'success' }),
    error: (message: string, title?: string) =>
      addToast({ message, title, type: 'error' }),
    warning: (message: string, title?: string) =>
      addToast({ message, title, type: 'warning' }),
    info: (message: string, title?: string) =>
      addToast({ message, title, type: 'info' }),
    dismiss: removeToast,
    clear: clearToasts,
  };
};
