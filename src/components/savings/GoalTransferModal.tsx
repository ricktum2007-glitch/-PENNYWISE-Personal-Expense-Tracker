import React, { useEffect, useState } from 'react';
import { SavingsGoal } from '../../types';
import { useFinance } from '../../context/FinanceContext';
import { Modal } from '../common/Modal';
import { CURRENCIES, formatCurrency } from '../../utils/currency';

interface GoalTransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  goal: SavingsGoal | null;
  mode: 'deposit' | 'withdraw';
}

export const GoalTransferModal: React.FC<GoalTransferModalProps> = ({
  isOpen,
  onClose,
  goal,
  mode,
}) => {
  const { settings, depositToGoal, withdrawFromGoal } = useFinance();
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setAmount('');
      setError('');
    }
  }, [isOpen, goal, mode]);

  if (!goal) return null;

  const currencySymbol = CURRENCIES[settings.currency]?.symbol ?? '₹';
  const remainingToTarget = Math.max(0, goal.targetAmount - goal.currentAmount);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!amount.trim() || Number.isNaN(numeric) || numeric <= 0) {
      setError('Please enter a valid positive amount.');
      return;
    }

    const res =
      mode === 'deposit'
        ? depositToGoal(goal.id, numeric)
        : withdrawFromGoal(goal.id, numeric);

    if (!res.success) {
      setError(res.error || 'Transaction could not be completed.');
      return;
    }

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'deposit' ? `Add Money to ${goal.name}` : `Withdraw from ${goal.name}`}
      subtitle={`Current saved: ${formatCurrency(goal.currentAmount, settings.currency)} of ${formatCurrency(goal.targetAmount, settings.currency)}`}
      maxWidthClass="max-w-sm"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {error && (
          <div className="rounded-lg border border-red-200 dark:border-red-800/70 bg-red-50 dark:bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-[#EF4444] dark:text-red-300">
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="transfer-amount"
            className="block text-xs font-semibold text-[#1E293B] dark:text-slate-200 mb-1.5"
          >
            {mode === 'deposit' ? 'Amount to Add' : 'Amount to Withdraw'} ({currencySymbol})
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#64748B] dark:text-slate-400">
              {currencySymbol}
            </span>
            <input
              id="transfer-amount"
              type="number"
              step="0.01"
              min="0.01"
              max={mode === 'withdraw' ? goal.currentAmount : undefined}
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                if (error) setError('');
              }}
              placeholder="0.00"
              className="w-full pl-8 pr-3.5 py-2.5 text-sm tabular-nums rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#1E293B] dark:text-slate-100 focus:outline-none focus:border-[#16A36A] focus:ring-2 focus:ring-[#16A36A]/30"
              autoFocus
            />
          </div>

          {mode === 'deposit' && remainingToTarget > 0 && (
            <button
              type="button"
              onClick={() => {
                setAmount(String(remainingToTarget));
                setError('');
              }}
              className="mt-2 text-xs font-medium text-[#16A36A] hover:text-emerald-700 dark:hover:text-emerald-300"
            >
              Fill remaining ({formatCurrency(remainingToTarget, settings.currency)})
            </button>
          )}
          {mode === 'withdraw' && goal.currentAmount > 0 && (
            <button
              type="button"
              onClick={() => {
                setAmount(String(goal.currentAmount));
                setError('');
              }}
              className="mt-2 text-xs font-medium text-[#64748B] hover:text-[#1E293B] dark:text-slate-400 dark:hover:text-slate-200"
            >
              Withdraw full balance ({formatCurrency(goal.currentAmount, settings.currency)})
            </button>
          )}
        </div>

        <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#E2E8F0] dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium rounded-lg border border-[#E2E8F0] dark:border-slate-700 text-[#1E293B] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className={`px-4 py-2 text-sm font-semibold rounded-lg text-white transition-colors ${
              mode === 'deposit'
                ? 'bg-[#16A36A] hover:bg-emerald-700'
                : 'bg-[#14213D] hover:bg-[#1e3159] dark:bg-slate-700 dark:hover:bg-slate-600'
            }`}
          >
            {mode === 'deposit' ? 'Add Money' : 'Withdraw'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
