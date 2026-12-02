import React, { useEffect, useMemo, useState } from 'react';
import { Budget } from '../../types';
import { useFinance } from '../../context/FinanceContext';
import { Modal } from '../common/Modal';
import { CURRENCIES } from '../../utils/currency';
import { getMonthName } from '../../utils/dateUtils';

interface BudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingBudget?: Budget | null;
  defaultMonth: number;
  defaultYear: number;
}

export const BudgetModal: React.FC<BudgetModalProps> = ({
  isOpen,
  onClose,
  editingBudget = null,
  defaultMonth,
  defaultYear,
}) => {
  const { categories, settings, addBudget, updateBudget } = useFinance();

  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type === 'expense'),
    [categories]
  );

  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [amount, setAmount] = useState('');
  const [month, setMonth] = useState(defaultMonth);
  const [year, setYear] = useState(defaultYear);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingBudget) {
      setName(editingBudget.name);
      setCategoryId(editingBudget.categoryId);
      setAmount(String(editingBudget.amount));
      setMonth(editingBudget.month);
      setYear(editingBudget.year);
      setError('');
    } else {
      const firstCat = expenseCategories[0];
      setName(firstCat ? `${firstCat.name} Budget` : '');
      setCategoryId(firstCat?.id || '');
      setAmount('');
      setMonth(defaultMonth);
      setYear(defaultYear);
      setError('');
    }
  }, [isOpen, editingBudget, defaultMonth, defaultYear, expenseCategories]);

  const handleCategoryChange = (nextCatId: string) => {
    const prevCat = expenseCategories.find((c) => c.id === categoryId);
    const nextCat = expenseCategories.find((c) => c.id === nextCatId);
    setCategoryId(nextCatId);
    if (!editingBudget && nextCat && (!name.trim() || name === `${prevCat?.name} Budget`)) {
      setName(`${nextCat.name} Budget`);
    }
    if (error) setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a budget name.');
      return;
    }
    if (!categoryId) {
      setError('Please choose an expense category.');
      return;
    }
    const numAmt = Number(amount);
    if (!amount.trim() || Number.isNaN(numAmt) || numAmt <= 0) {
      setError('Monthly budget amount must be greater than zero.');
      return;
    }

    const payload = {
      name: name.trim(),
      categoryId,
      amount: numAmt,
      month,
      year,
    };

    const result = editingBudget
      ? updateBudget(editingBudget.id, payload)
      : addBudget(payload);

    if (!result.success) {
      setError(result.error || 'Could not save budget.');
      return;
    }

    onClose();
  };

  const currencySymbol = CURRENCIES[settings.currency]?.symbol ?? '₹';
  const currentYear = new Date().getFullYear();
  const years = [currentYear - 1, currentYear, currentYear + 1, currentYear + 2];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingBudget ? 'Edit Monthly Budget' : 'Create Monthly Budget'}
      subtitle="Spending is automatically tracked from expense transactions in the matching category and month."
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
            htmlFor="bgt-category"
            className="block text-xs font-semibold text-[#1E293B] dark:text-slate-200 mb-1.5"
          >
            Expense Category <span className="text-[#EF4444]">*</span>
          </label>
          <select
            id="bgt-category"
            value={categoryId}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#1E293B] dark:text-slate-100 focus:outline-none focus:border-[#16A36A] focus:ring-2 focus:ring-[#16A36A]/30"
          >
            {expenseCategories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="bgt-name"
            className="block text-xs font-semibold text-[#1E293B] dark:text-slate-200 mb-1.5"
          >
            Budget Name <span className="text-[#EF4444]">*</span>
          </label>
          <input
            id="bgt-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError('');
            }}
            placeholder="e.g. Monthly Groceries & Dining"
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#1E293B] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#16A36A] focus:ring-2 focus:ring-[#16A36A]/30"
          />
        </div>

        <div>
          <label
            htmlFor="bgt-amount"
            className="block text-xs font-semibold text-[#1E293B] dark:text-slate-200 mb-1.5"
          >
            Monthly Limit ({currencySymbol}) <span className="text-[#EF4444]">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#64748B] dark:text-slate-400">
              {currencySymbol}
            </span>
            <input
              id="bgt-amount"
              type="number"
              step="0.01"
              min="1"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                if (error) setError('');
              }}
              placeholder="5000"
              className="w-full pl-8 pr-3.5 py-2.5 text-sm tabular-nums rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#1E293B] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#16A36A] focus:ring-2 focus:ring-[#16A36A]/30"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="bgt-month"
              className="block text-xs font-semibold text-[#1E293B] dark:text-slate-200 mb-1.5"
            >
              Month
            </label>
            <select
              id="bgt-month"
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#1E293B] dark:text-slate-100 focus:outline-none focus:border-[#16A36A] focus:ring-2 focus:ring-[#16A36A]/30"
            >
              {Array.from({ length: 12 }, (_, idx) => idx + 1).map((m) => (
                <option key={m} value={m}>
                  {getMonthName(m)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="bgt-year"
              className="block text-xs font-semibold text-[#1E293B] dark:text-slate-200 mb-1.5"
            >
              Year
            </label>
            <select
              id="bgt-year"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 text-sm tabular-nums rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#1E293B] dark:text-slate-100 focus:outline-none focus:border-[#16A36A] focus:ring-2 focus:ring-[#16A36A]/30"
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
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
            {editingBudget ? 'Save Budget' : 'Create Budget'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
