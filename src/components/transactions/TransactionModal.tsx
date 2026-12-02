import React, { useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { Transaction, TransactionType } from '../../types';
import { useFinance } from '../../context/FinanceContext';
import { Modal } from '../common/Modal';
import { CURRENCIES } from '../../utils/currency';
import { getLocalDateString, isValidDateString } from '../../utils/dateUtils';
import { CategoryIcon } from '../../utils/categoryIcons';
import { CustomCategoryModal } from './CustomCategoryModal';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingTransaction?: Transaction | null;
  defaultType?: TransactionType;
}

interface FormErrors {
  title?: string;
  amount?: string;
  categoryId?: string;
  date?: string;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  editingTransaction = null,
  defaultType = 'expense',
}) => {
  const { categories, settings, addTransaction, updateTransaction } = useFinance();

  const [type, setType] = useState<TransactionType>(defaultType);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState(getLocalDateString());
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [showCustomCategoryModal, setShowCustomCategoryModal] = useState(false);

  const filteredCategories = useMemo(
    () => categories.filter((c) => c.type === type),
    [categories, type]
  );

  useEffect(() => {
    if (!isOpen) return;

    if (editingTransaction) {
      setType(editingTransaction.type);
      setTitle(editingTransaction.title);
      setAmount(String(editingTransaction.amount));
      setCategoryId(editingTransaction.categoryId);
      setDate(editingTransaction.date);
      setDescription(editingTransaction.description || '');
      setErrors({});
    } else {
      const initialType = defaultType;
      const defaultCats = categories.filter((c) => c.type === initialType);
      setType(initialType);
      setTitle('');
      setAmount('');
      setCategoryId(defaultCats[0]?.id || '');
      setDate(getLocalDateString());
      setDescription('');
      setErrors({});
    }
  }, [isOpen, editingTransaction, defaultType, categories]);

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    const matching = categories.filter((c) => c.type === nextType);
    if (!matching.some((c) => c.id === categoryId)) {
      setCategoryId(matching[0]?.id || '');
    }
    setErrors((prev) => ({ ...prev, categoryId: undefined }));
  };

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};

    if (!title.trim()) {
      nextErrors.title = 'Please enter a transaction title.';
    }

    const numericAmount = Number(amount);
    if (!amount.trim() || Number.isNaN(numericAmount) || numericAmount <= 0) {
      nextErrors.amount = 'Enter a valid amount greater than zero.';
    }

    if (!categoryId || !filteredCategories.some((c) => c.id === categoryId)) {
      nextErrors.categoryId = 'Please select a category.';
    }

    if (!date || !isValidDateString(date)) {
      nextErrors.date = 'Please select a valid date.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      title: title.trim(),
      amount: Number(amount),
      type,
      categoryId,
      date,
      description: description.trim(),
    };

    if (editingTransaction) {
      updateTransaction(editingTransaction.id, payload);
    } else {
      addTransaction(payload);
    }
    onClose();
  };

  const currencySymbol = CURRENCIES[settings.currency]?.symbol ?? '₹';

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={editingTransaction ? 'Edit Transaction' : 'Add Transaction'}
        subtitle={
          editingTransaction
            ? 'Changes immediately update balances, charts, and monthly budgets.'
            : 'Record an expense or income entry to keep your finances accurate.'
        }
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Transaction Type Segmented Control */}
          <div>
            <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-200 mb-1.5">
              Transaction Type
            </label>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80">
              <button
                type="button"
                onClick={() => handleTypeChange('expense')}
                className={`py-2 px-3 rounded-md text-sm font-semibold transition-colors whitespace-nowrap ${
                  type === 'expense'
                    ? 'bg-white dark:bg-[#162033] text-[#EF4444] dark:text-red-400 shadow-sm'
                    : 'text-[#64748B] dark:text-slate-400 hover:text-[#1E293B] dark:hover:text-slate-200'
                }`}
              >
                Expense
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('income')}
                className={`py-2 px-3 rounded-md text-sm font-semibold transition-colors whitespace-nowrap ${
                  type === 'income'
                    ? 'bg-white dark:bg-[#162033] text-[#16A36A] dark:text-emerald-400 shadow-sm'
                    : 'text-[#64748B] dark:text-slate-400 hover:text-[#1E293B] dark:hover:text-slate-200'
                }`}
              >
                Income
              </button>
            </div>
          </div>

          {/* Title */}
          <div>
            <label
              htmlFor="tx-title"
              className="block text-xs font-semibold text-[#1E293B] dark:text-slate-200 mb-1.5"
            >
              Transaction Title <span className="text-[#EF4444]">*</span>
            </label>
            <input
              id="tx-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              placeholder={type === 'expense' ? 'e.g. Groceries, Metro Pass, Textbook' : 'e.g. Monthly Stipend, Freelance Payment'}
              className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white dark:bg-slate-900 text-[#1E293B] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#16A36A]/30 ${
                errors.title
                  ? 'border-[#EF4444]'
                  : 'border-[#E2E8F0] dark:border-slate-700 focus:border-[#16A36A]'
              }`}
              autoFocus
            />
            {errors.title && (
              <p className="mt-1 text-xs text-[#EF4444] dark:text-red-400">{errors.title}</p>
            )}
          </div>

          {/* Amount & Date Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="tx-amount"
                className="block text-xs font-semibold text-[#1E293B] dark:text-slate-200 mb-1.5"
              >
                Amount ({currencySymbol}) <span className="text-[#EF4444]">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#64748B] dark:text-slate-400">
                  {currencySymbol}
                </span>
                <input
                  id="tx-amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    if (errors.amount) setErrors((prev) => ({ ...prev, amount: undefined }));
                  }}
                  placeholder="0.00"
                  className={`w-full pl-8 pr-3.5 py-2.5 text-sm tabular-nums rounded-lg border bg-white dark:bg-slate-900 text-[#1E293B] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#16A36A]/30 ${
                    errors.amount
                      ? 'border-[#EF4444]'
                      : 'border-[#E2E8F0] dark:border-slate-700 focus:border-[#16A36A]'
                  }`}
                />
              </div>
              {errors.amount && (
                <p className="mt-1 text-xs text-[#EF4444] dark:text-red-400">{errors.amount}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="tx-date"
                className="block text-xs font-semibold text-[#1E293B] dark:text-slate-200 mb-1.5"
              >
                Date <span className="text-[#EF4444]">*</span>
              </label>
              <input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
                }}
                className={`w-full px-3.5 py-2.5 text-sm tabular-nums rounded-lg border bg-white dark:bg-slate-900 text-[#1E293B] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#16A36A]/30 ${
                  errors.date
                    ? 'border-[#EF4444]'
                    : 'border-[#E2E8F0] dark:border-slate-700 focus:border-[#16A36A]'
                }`}
              />
              {errors.date && (
                <p className="mt-1 text-xs text-[#EF4444] dark:text-red-400">{errors.date}</p>
              )}
            </div>
          </div>

          {/* Category Selector */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="tx-category"
                className="text-xs font-semibold text-[#1E293B] dark:text-slate-200"
              >
                Category <span className="text-[#EF4444]">*</span>
              </label>
              {type === 'expense' && (
                <button
                  type="button"
                  onClick={() => setShowCustomCategoryModal(true)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#16A36A] hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Custom Category</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-44 overflow-y-auto pr-1">
              {filteredCategories.map((cat) => {
                const selected = cat.id === categoryId;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setCategoryId(cat.id);
                      if (errors.categoryId) {
                        setErrors((prev) => ({ ...prev, categoryId: undefined }));
                      }
                    }}
                    className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border text-left text-xs font-medium transition-colors truncate ${
                      selected
                        ? 'border-[#16A36A] bg-[#E8F7EF]/80 dark:bg-emerald-500/15 text-[#14213D] dark:text-white'
                        : 'border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#1E293B] dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md"
                      style={{ backgroundColor: `${cat.color}18`, color: cat.color }}
                    >
                      <CategoryIcon name={cat.icon} className="w-3.5 h-3.5" />
                    </span>
                    <span className="truncate">{cat.name}</span>
                  </button>
                );
              })}
            </div>
            {errors.categoryId && (
              <p className="mt-1 text-xs text-[#EF4444] dark:text-red-400">{errors.categoryId}</p>
            )}
          </div>

          {/* Optional Description */}
          <div>
            <label
              htmlFor="tx-description"
              className="block text-xs font-semibold text-[#1E293B] dark:text-slate-200 mb-1.5"
            >
              Notes <span className="font-normal text-[#64748B] dark:text-slate-400">(optional)</span>
            </label>
            <textarea
              id="tx-description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add any extra details or receipt reference..."
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#1E293B] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#16A36A] focus:ring-2 focus:ring-[#16A36A]/30 resize-none"
            />
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#E2E8F0] dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-[#E2E8F0] dark:border-slate-700 text-[#1E293B] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold rounded-lg text-white bg-[#16A36A] hover:bg-emerald-700 transition-colors shadow-sm whitespace-nowrap"
            >
              {editingTransaction ? 'Save Changes' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </Modal>

      <CustomCategoryModal
        isOpen={showCustomCategoryModal}
        onClose={() => setShowCustomCategoryModal(false)}
        onCreated={(newCatId) => setCategoryId(newCatId)}
      />
    </>
  );
};
