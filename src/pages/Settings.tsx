import React, { useRef, useState } from 'react';
import {
  Check,
  Database,
  Download,
  Moon,
  Plus,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { Category, CurrencyCode } from '../types';
import { useFinance } from '../context/FinanceContext';
import { CURRENCIES } from '../utils/currency';
import { CategoryIcon } from '../utils/categoryIcons';
import { validateImportPayload } from '../services/storageService';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { CustomCategoryModal } from '../components/transactions/CustomCategoryModal';

export const Settings: React.FC = () => {
  const {
    transactions,
    budgets,
    goals,
    categories,
    settings,
    setCurrency,
    setTheme,
    exportAllData,
    importAllData,
    clearAllData,
    loadSampleData,
    deleteCustomCategory,
    pushToast,
  } = useFinance();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [showCustomCatModal, setShowCustomCatModal] = useState(false);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [confirmLoadSample, setConfirmLoadSample] = useState(false);

  const [pendingImport, setPendingImport] = useState<{
    rawJson: unknown;
    summary: string;
  } | null>(null);

  const customCategories = categories.filter((c) => c.isCustom);
  const defaultExpenseCategories = categories.filter((c) => !c.isCustom && c.type === 'expense');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const validation = validateImportPayload(parsed);
        if (!validation.valid || !validation.payload) {
          pushToast('Import failed', validation.error || 'Invalid backup file.', 'error');
          return;
        }
        const p = validation.payload;
        setPendingImport({
          rawJson: parsed,
          summary: `${p.transactions.length} transactions, ${p.budgets.length} budgets, ${p.goals.length} savings goals, and ${p.categories.length} categories`,
        });
      } catch {
        pushToast('Import failed', 'Could not parse JSON file. Please select a valid PENNYWISE backup.', 'error');
      }
    };
    reader.readAsText(file);
  };

  const handleRequestSampleData = () => {
    if (transactions.length > 0 || budgets.length > 0 || goals.length > 0) {
      setConfirmLoadSample(true);
    } else {
      loadSampleData();
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      {/* Currency Settings */}
      <section className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5 sm:p-6">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-[#14213D] dark:text-white">
            Currency Preference
          </h2>
          <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
            Select the display currency used across all balances, budgets, goals, and charts.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => {
            const cfg = CURRENCIES[code];
            const isSelected = settings.currency === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => setCurrency(code)}
                className={`flex items-center justify-between gap-3 px-4 py-3 rounded-lg border text-left transition-colors ${
                  isSelected
                    ? 'border-[#16A36A] bg-[#E8F7EF]/70 dark:bg-emerald-500/15 text-[#14213D] dark:text-white'
                    : 'border-[#E2E8F0] dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/70 text-[#1E293B] dark:text-slate-200'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-slate-100 dark:bg-slate-800 text-sm font-bold text-[#14213D] dark:text-white">
                    {cfg.symbol}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{cfg.code}</p>
                    <p className="text-[11px] text-[#64748B] dark:text-slate-400 truncate">
                      {cfg.name}
                    </p>
                  </div>
                </div>
                {isSelected && <Check className="w-4 h-4 text-[#16A36A] shrink-0" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* Appearance Settings */}
      <section className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5 sm:p-6">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-[#14213D] dark:text-white">
            Appearance
          </h2>
          <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
            Choose between a bright workspace and a low-glare dark dashboard. Saved locally.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`flex items-center justify-between gap-3 px-4 py-3 rounded-lg border transition-colors ${
              settings.theme === 'light'
                ? 'border-[#16A36A] bg-[#E8F7EF]/70 text-[#14213D]'
                : 'border-[#E2E8F0] dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-[#1E293B] dark:text-slate-200'
            }`}
          >
            <span className="flex items-center gap-2.5 text-sm font-semibold">
              <Sun className="w-4 h-4 text-[#F59E0B]" />
              <span>Light Mode</span>
            </span>
            {settings.theme === 'light' && <Check className="w-4 h-4 text-[#16A36A]" />}
          </button>

          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`flex items-center justify-between gap-3 px-4 py-3 rounded-lg border transition-colors ${
              settings.theme === 'dark'
                ? 'border-[#16A36A] bg-emerald-500/15 text-white'
                : 'border-[#E2E8F0] dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-[#1E293B] dark:text-slate-200'
            }`}
          >
            <span className="flex items-center gap-2.5 text-sm font-semibold">
              <Moon className="w-4 h-4 text-sky-500" />
              <span>Dark Mode</span>
            </span>
            {settings.theme === 'dark' && <Check className="w-4 h-4 text-[#16A36A]" />}
          </button>
        </div>
      </section>

      {/* Expense Categories Management */}
      <section className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-semibold text-[#14213D] dark:text-white">
              Expense Categories
            </h2>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
              Create custom expense categories alongside PENNYWISE&apos;s built-in categories.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCustomCatModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-[#16A36A] hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Custom Category</span>
          </button>
        </div>

        {customCategories.length > 0 && (
          <div className="mb-5">
            <h3 className="text-xs font-semibold text-[#64748B] dark:text-slate-400 mb-2.5">
              Your Custom Categories ({customCategories.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {customCategories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50"
                >
                  <span className="flex items-center gap-2.5 text-sm font-medium text-[#1E293B] dark:text-slate-100 truncate">
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md"
                      style={{ backgroundColor: `${cat.color}18`, color: cat.color }}
                    >
                      <CategoryIcon name={cat.icon} className="w-3.5 h-3.5" />
                    </span>
                    <span className="truncate">{cat.name}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setDeletingCategory(cat)}
                    aria-label={`Delete ${cat.name} category`}
                    className="p-1.5 rounded-md text-[#64748B] hover:text-[#EF4444] hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div>
          <h3 className="text-xs font-semibold text-[#64748B] dark:text-slate-400 mb-2.5">
            Default Expense Categories ({defaultExpenseCategories.length})
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {defaultExpenseCategories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[#E2E8F0] dark:border-slate-800 text-xs font-medium text-[#1E293B] dark:text-slate-200"
              >
                <span
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md"
                  style={{ backgroundColor: `${cat.color}18`, color: cat.color }}
                >
                  <CategoryIcon name={cat.icon} className="w-3.5 h-3.5" />
                </span>
                <span className="truncate">{cat.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Local Data Management */}
      <section className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5 sm:p-6">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-[#14213D] dark:text-white">
            Data Management &amp; Backups
          </h2>
          <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5 tabular-nums">
            Stored locally in your browser · Currently {transactions.length} transactions,{' '}
            {budgets.length} budgets, {goals.length} savings goals.
          </p>
        </div>

        <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
          {/* Export */}
          <div className="py-4 first:pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-[#1E293B] dark:text-slate-100">
                Export Data (JSON)
              </h3>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                Download a complete backup of your transactions, budgets, goals, categories, and settings.
              </p>
            </div>
            <button
              type="button"
              onClick={exportAllData}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-[#14213D] dark:text-slate-100 bg-white dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Backup</span>
            </button>
          </div>

          {/* Import */}
          <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-[#1E293B] dark:text-slate-100">
                Import Data (JSON)
              </h3>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                Restore a previously exported PENNYWISE backup file. Files are validated before replacing existing records.
              </p>
            </div>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="hidden"
                aria-label="Import PENNYWISE JSON backup"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-[#14213D] dark:text-slate-100 bg-white dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Import Backup</span>
              </button>
            </div>
          </div>

          {/* Sample Data Mode */}
          <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-[#1E293B] dark:text-slate-100">
                Sample Data Mode
              </h3>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                Populate PENNYWISE with realistic sample transactions, monthly budgets (with 70%/90%/100% alerts), and savings goals to preview every feature.
              </p>
            </div>
            <button
              type="button"
              onClick={handleRequestSampleData}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-[#16A36A] border border-[#16A36A]/40 hover:bg-[#E8F7EF] dark:hover:bg-emerald-500/15 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <Database className="w-3.5 h-3.5" />
              <span>Load Sample Data</span>
            </button>
          </div>

          {/* Clear All Data */}
          <div className="py-4 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-[#EF4444] dark:text-red-400">
                Clear All Data
              </h3>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                Permanently erase all locally stored transactions, budgets, savings goals, and custom categories.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setConfirmClearAll(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-[#EF4444] hover:bg-red-600 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear All Data</span>
            </button>
          </div>
        </div>
      </section>

      <CustomCategoryModal
        isOpen={showCustomCatModal}
        onClose={() => setShowCustomCatModal(false)}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingCategory)}
        onClose={() => setDeletingCategory(null)}
        onConfirm={() => {
          if (deletingCategory) deleteCustomCategory(deletingCategory.id);
        }}
        title="Delete Custom Category?"
        message={
          deletingCategory
            ? `Delete "${deletingCategory.name}"? Any transactions assigned to this category will be safely moved to "Other".`
            : ''
        }
        confirmLabel="Delete Category"
        variant="danger"
      />

      <ConfirmDialog
        isOpen={Boolean(pendingImport)}
        onClose={() => setPendingImport(null)}
        onConfirm={() => {
          if (pendingImport) {
            const res = importAllData(pendingImport.rawJson);
            if (!res.success) {
              pushToast('Import failed', res.error || 'Could not restore backup.', 'error');
            }
          }
        }}
        title="Replace Existing Data with Backup?"
        message={
          pendingImport
            ? `This backup contains ${pendingImport.summary}. Importing it will replace all current locally stored data. Continue?`
            : ''
        }
        confirmLabel="Replace & Import"
        variant="warning"
      />

      <ConfirmDialog
        isOpen={confirmLoadSample}
        onClose={() => setConfirmLoadSample(false)}
        onConfirm={loadSampleData}
        title="Replace Current Data with Sample Data?"
        message="You already have saved records. Loading Sample Data will replace your current transactions, budgets, and goals with demo records. Export a backup first if you want to keep your data."
        confirmLabel="Load Sample Data"
        variant="warning"
      />

      <ConfirmDialog
        isOpen={confirmClearAll}
        onClose={() => setConfirmClearAll(false)}
        onConfirm={clearAllData}
        title="Erase All PENNYWISE Data?"
        message="This will permanently delete all transactions, monthly budgets, savings goals, and custom categories from your browser's LocalStorage. This action cannot be undone unless you have exported a JSON backup."
        confirmLabel="Yes, Erase Everything"
        variant="danger"
      />
    </div>
  );
};
