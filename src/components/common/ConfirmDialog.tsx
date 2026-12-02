import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'primary';
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
}) => {
  const confirmButtonStyles =
    variant === 'danger'
      ? 'bg-[#EF4444] hover:bg-red-600 text-white'
      : variant === 'warning'
        ? 'bg-[#F59E0B] hover:bg-amber-600 text-white'
        : 'bg-[#14213D] hover:bg-[#1e3159] dark:bg-[#16A36A] dark:hover:bg-emerald-600 text-white';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidthClass="max-w-md">
      <div className="flex items-start gap-3.5">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
            variant === 'danger'
              ? 'bg-red-50 text-[#EF4444] dark:bg-red-500/15 dark:text-red-400'
              : variant === 'warning'
                ? 'bg-amber-50 text-[#F59E0B] dark:bg-amber-500/15 dark:text-amber-400'
                : 'bg-[#E8F7EF] text-[#16A36A] dark:bg-emerald-500/15 dark:text-emerald-400'
          }`}
        >
          <AlertTriangle className="w-5 h-5" />
        </div>
        <p className="text-sm leading-relaxed text-[#64748B] dark:text-slate-300 pt-1">
          {message}
        </p>
      </div>

      <div className="mt-6 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-sm font-medium rounded-lg border border-[#E2E8F0] dark:border-slate-700 text-[#1E293B] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${confirmButtonStyles}`}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
};
