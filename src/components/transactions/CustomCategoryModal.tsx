import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { Modal } from '../common/Modal';
import {
  CategoryIcon,
  CUSTOM_COLOR_OPTIONS,
  CUSTOM_ICON_OPTIONS,
} from '../../utils/categoryIcons';

interface CustomCategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated?: (categoryId: string) => void;
}

export const CustomCategoryModal: React.FC<CustomCategoryModalProps> = ({
  isOpen,
  onClose,
  onCreated,
}) => {
  const { addCustomCategory } = useFinance();
  const [name, setName] = useState('');
  const [color, setColor] = useState(CUSTOM_COLOR_OPTIONS[0]);
  const [icon, setIcon] = useState(CUSTOM_ICON_OPTIONS[0]);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = addCustomCategory({ name, color, icon });
    if (!result.success) {
      setError(result.error || 'Could not create category.');
      return;
    }
    setName('');
    setError('');
    if (result.category && onCreated) {
      onCreated(result.category.id);
    }
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Custom Expense Category"
      subtitle="Custom categories are saved locally and can be used across transactions, budgets, and charts."
      maxWidthClass="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="cat-name"
            className="block text-xs font-semibold text-[#1E293B] dark:text-slate-200 mb-1.5"
          >
            Category Name <span className="text-[#EF4444]">*</span>
          </label>
          <input
            id="cat-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError('');
            }}
            placeholder="e.g. Subscriptions, Gym, Hostel Rent"
            className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white dark:bg-slate-900 text-[#1E293B] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#16A36A]/30 ${
              error
                ? 'border-[#EF4444]'
                : 'border-[#E2E8F0] dark:border-slate-700 focus:border-[#16A36A]'
            }`}
            autoFocus
          />
          {error && <p className="mt-1 text-xs text-[#EF4444] dark:text-red-400">{error}</p>}
        </div>

        <div>
          <span className="block text-xs font-semibold text-[#1E293B] dark:text-slate-200 mb-2">
            Category Color
          </span>
          <div className="flex flex-wrap gap-2">
            {CUSTOM_COLOR_OPTIONS.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => setColor(hex)}
                aria-label={`Select color ${hex}`}
                className={`h-7 w-7 rounded-full transition-transform ${
                  color === hex ? 'ring-2 ring-offset-2 ring-[#14213D] dark:ring-white dark:ring-offset-slate-900 scale-110' : 'hover:scale-105'
                }`}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold text-[#1E293B] dark:text-slate-200 mb-2">
            Category Icon
          </span>
          <div className="grid grid-cols-8 gap-2">
            {CUSTOM_ICON_OPTIONS.map((iconName) => (
              <button
                key={iconName}
                type="button"
                onClick={() => setIcon(iconName)}
                aria-label={`Select ${iconName} icon`}
                className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                  icon === iconName
                    ? 'border-[#16A36A] bg-[#E8F7EF] dark:bg-emerald-500/20'
                    : 'border-[#E2E8F0] dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <CategoryIcon name={iconName} className="w-4 h-4" color={color} />
              </button>
            ))}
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
            className="px-4 py-2 text-sm font-semibold rounded-lg text-white bg-[#16A36A] hover:bg-emerald-700 transition-colors"
          >
            Create Category
          </button>
        </div>
      </form>
    </Modal>
  );
};
