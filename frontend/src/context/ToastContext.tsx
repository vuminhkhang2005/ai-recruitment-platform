import React, { createContext, useCallback, useContext, useState } from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

type ToastKind = 'success' | 'error' | 'info';
interface Toast {
  id: number;
  kind: ToastKind;
  message: string;
}

const ToastContext = createContext<((message: string, kind?: ToastKind) => void) | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const show = useCallback((message: string, kind: ToastKind = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, kind, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);

  const styles: Record<ToastKind, { wrap: string; icon: React.ReactNode }> = {
    success: {
      wrap: 'bg-emerald-700 dark:bg-[#1C1B19] text-white dark:text-[#F2EFE9] border border-emerald-600/80 dark:border-emerald-700/70',
      icon: <CheckCircle2 className="w-4 h-4 shrink-0 stroke-[1.75] text-emerald-200 dark:text-emerald-400" />,
    },
    error: {
      wrap: 'bg-rose-700 dark:bg-[#231919] text-white dark:text-rose-100 border border-rose-600/80 dark:border-rose-800/80',
      icon: <AlertCircle className="w-4 h-4 shrink-0 stroke-[1.75] text-rose-200 dark:text-rose-400" />,
    },
    info: {
      wrap: 'bg-[#1C1B19] dark:bg-[#F2EFE9] text-[#F2EFE9] dark:text-[#151513] border border-slate-800 dark:border-slate-300',
      icon: <Info className="w-4 h-4 shrink-0 stroke-[1.75] opacity-80" />,
    },
  };

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="fixed bottom-5 right-5 z-[110] flex flex-col gap-2 pointer-events-none" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`${styles[t.kind].wrap} pointer-events-auto flex items-center gap-2.5 text-sm font-medium px-4 py-3 rounded-xl shadow-soft-xl max-w-sm leading-snug`}
          >
            {styles[t.kind].icon}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
