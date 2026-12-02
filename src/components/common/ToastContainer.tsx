import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useFinance();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const styles = {
          success: {
            icon: <CheckCircle2 className="w-4 h-4 text-[#16A36A] shrink-0 mt-0.5" />,
            border: 'border-emerald-200 dark:border-emerald-800/70',
          },
          warning: {
            icon: <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />,
            border: 'border-amber-200 dark:border-amber-800/70',
          },
          error: {
            icon: <AlertCircle className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" />,
            border: 'border-red-200 dark:border-red-800/70',
          },
          info: {
            icon: <Info className="w-4 h-4 text-[#14213D] dark:text-sky-400 shrink-0 mt-0.5" />,
            border: 'border-[#E2E8F0] dark:border-slate-700',
          },
        }[toast.variant];

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl bg-white dark:bg-[#162033] border ${styles.border} px-4 py-3 shadow-lg transition-all duration-150`}
          >
            {styles.icon}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#1E293B] dark:text-slate-100 leading-snug">
                {toast.title}
              </p>
              {toast.message && (
                <p className="text-xs text-[#64748B] dark:text-slate-300 mt-0.5 leading-relaxed">
                  {toast.message}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-[#64748B] hover:text-[#1E293B] dark:text-slate-400 dark:hover:text-slate-100 p-0.5 rounded transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
