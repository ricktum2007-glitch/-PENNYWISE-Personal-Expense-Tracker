import React, { useEffect, useState } from 'react';
import { SavingsGoal } from '../../types';
import { useFinance } from '../../context/FinanceContext';
import { Modal } from '../common/Modal';
import { CURRENCIES } from '../../utils/currency';
import { getLocalDateString, isValidDateString, shiftDateByDays } from '../../utils/dateUtils';

interface SavingsGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingGoal?: SavingsGoal | null;
}

export const SavingsGoalModal: React.FC<SavingsGoalModalProps> = ({
  isOpen,
  onClose,
  editingGoal = null,
}) => {
  const { settings, addGoal, updateGoal } = useFinance();

  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('0');
  const [targetDate, setTargetDate] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingGoal) {
      setName(editingGoal.name);
      setTargetAmount(String(editingGoal.targetAmount));
      setCurrentAmount(String(editingGoal.currentAmount));
      setTargetDate(editingGoal.targetDate);
      setDescription(editingGoal.description || '');
      setError('');
    } else {
      setName('');
      setTargetAmount('');
      setCurrentAmount('0');
      setTargetDate(shiftDateByDays(getLocalDateString(), 90));
      setDescription('');
      setError('');
    }
  }, [isOpen, editingGoal]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a savings goal name.');
      return;
    }

    const parsedTarget = Number(targetAmount);
    if (!targetAmount.trim() || Number.isNaN(parsedTarget) || parsedTarget <= 0) {
      setError('Target amount must be greater than zero.');
      return;
    }

    const parsedCurrent = currentAmount.trim() === '' ? 0 : Number(currentAmount);
    if (Number.isNaN(parsedCurrent) || parsedCurrent < 0) {
      setError('Current saved amount cannot be negative.');
      return;
    }

    if (!targetDate || !isValidDateString(targetDate)) {
      setError('Please select a valid target date.');
      return;
    }

    const payload = {
      name: name.trim(),
      targetAmount: parsedTarget,
      currentAmount: parsedCurrent,
      targetDate,
      description: description.trim(),
    };

    if (editingGoal) {
      updateGoal(editingGoal.id, payload);
    } else {
      addGoal(payload);
    }
    onClose();
  };

  const currencySymbol = CURRENCIES[settings.currency]?.symbol ?? '₹';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingGoal ? 'Edit Savings Goal' : 'Create Savings Goal'}
      subtitle="Set a clear financial milestone and track your progress over time."
      maxWidthClass="max-w-md"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {error && (
          <div className="rounded-lg border border-red-200 dark:border-red-800/70 bg-red-50 dark:bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-[#EF4444] dark:text-red-300">
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="goal-name"
            className="block text-xs font-semibold text-[#1E293B] dark:text-slate-200 mb-1.5"
          >
            Goal Name <span className="text-[#EF4444]">*</span>
          </label>
          <input
            id="goal-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError('');
            }}
            placeholder="e.g. Buy a Laptop, Emergency Fund, College Expenses"
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#1E293B] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#16A36A] focus:ring-2 focus:ring-[#16A36A]/30"
            autoFocus
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="goal-target"
              className="block text-xs font-semibold text-[#1E293B] dark:text-slate-200 mb-1.5"
            >
              Target Amount ({currencySymbol}) <span className="text-[#EF4444]">*</span>
            </label>
            <input
              id="goal-target"
              type="number"
              step="0.01"
              min="1"
              value={targetAmount}
              onChange={(e) => {
                setTargetAmount(e.target.value);
                if (error) setError('');
              }}
              placeholder="50000"
              className="w-full px-3.5 py-2.5 text-sm tabular-nums rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#1E293B] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#16A36A] focus:ring-2 focus:ring-[#16A36A]/30"
            />
          </div>

          <div>
            <label
              htmlFor="goal-current"
              className="block text-xs font-semibold text-[#1E293B] dark:text-slate-200 mb-1.5"
            >
              Current Saved ({currencySymbol})
            </label>
            <input
              id="goal-current"
              type="number"
              step="0.01"
              min="0"
              value={currentAmount}
              onChange={(e) => {
                setCurrentAmount(e.target.value);
                if (error) setError('');
              }}
              placeholder="0"
              className="w-full px-3.5 py-2.5 text-sm tabular-nums rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#1E293B] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#16A36A] focus:ring-2 focus:ring-[#16A36A]/30"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="goal-date"
            className="block text-xs font-semibold text-[#1E293B] dark:text-slate-200 mb-1.5"
          >
            Target Date <span className="text-[#EF4444]">*</span>
          </label>
          <input
            id="goal-date"
            type="date"
            value={targetDate}
            onChange={(e) => {
              setTargetDate(e.target.value);
              if (error) setError('');
            }}
            className="w-full px-3.5 py-2.5 text-sm tabular-nums rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#1E293B] dark:text-slate-100 focus:outline-none focus:border-[#16A36A] focus:ring-2 focus:ring-[#16A36A]/30"
          />
        </div>

        <div>
          <label
            htmlFor="goal-desc"
            className="block text-xs font-semibold text-[#1E293B] dark:text-slate-200 mb-1.5"
          >
            Description <span className="font-normal text-[#64748B] dark:text-slate-400">(optional)</span>
          </label>
          <textarea
            id="goal-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Why does this goal matter to you?"
            className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#1E293B] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#16A36A] focus:ring-2 focus:ring-[#16A36A]/30 resize-none"
          />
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
            className="px-5 py-2 text-sm font-semibold rounded-lg text-white bg-[#16A36A] hover:bg-emerald-700 transition-colors"
          >
            {editingGoal ? 'Save Goal' : 'Create Goal'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
