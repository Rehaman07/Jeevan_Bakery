import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { getFriendlyErrorMessage } from '../api/client';
import { ToastContext } from './toast';

const icons = {
  error: AlertCircle,
  success: CheckCircle2,
  info: Info,
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(({ title, message, type = 'info', duration = 4500 }) => {
    const id = crypto.randomUUID?.() || `${Date.now()}-${Math.random()}`;
    const toast = { id, title, message, type };

    setToasts((current) => [...current.slice(-3), toast]);

    if (duration > 0) {
      window.setTimeout(() => dismissToast(id), duration);
    }

    return id;
  }, [dismissToast]);

  const value = useMemo(() => ({
    showToast,
    showError: (message, title = 'Something went wrong') =>
      showToast({ title, message, type: 'error', duration: 6500 }),
    showSuccess: (message, title = 'Success') =>
      showToast({ title, message, type: 'success' }),
    showInfo: (message, title = 'Heads up') =>
      showToast({ title, message, type: 'info' }),
    dismissToast,
  }), [dismissToast, showToast]);

  useEffect(() => {
    const handleUnhandledRejection = (event) => {
      showToast({
        title: 'Something went wrong',
        message: getFriendlyErrorMessage(event.reason),
        type: 'error',
        duration: 6500,
      });
    };

    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    return () => {
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed right-4 top-24 z-[80] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-3 sm:right-6">
        <AnimatePresence initial={false}>
          {toasts.map((toast) => {
            const Icon = icons[toast.type] || Info;

            return (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, x: 24, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 24, scale: 0.96 }}
                className={`rounded-2xl border bg-white px-4 py-3 shadow-xl shadow-primary/10 ${
                  toast.type === 'error'
                    ? 'border-secondary/20'
                    : toast.type === 'success'
                      ? 'border-emerald-500/20'
                      : 'border-primary/15'
                }`}
                role="status"
              >
                <div className="flex gap-3">
                  <Icon
                    size={20}
                    className={
                      toast.type === 'error'
                        ? 'mt-0.5 flex-shrink-0 text-secondary'
                        : toast.type === 'success'
                          ? 'mt-0.5 flex-shrink-0 text-emerald-600'
                          : 'mt-0.5 flex-shrink-0 text-primary'
                    }
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-dark">{toast.title}</p>
                    {toast.message && (
                      <p className="mt-0.5 text-sm leading-5 text-dark-light/70">
                        {toast.message}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => dismissToast(toast.id)}
                    className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg text-dark-light/45 hover:bg-cream hover:text-dark"
                    aria-label="Dismiss notification"
                  >
                    <X size={15} />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};
