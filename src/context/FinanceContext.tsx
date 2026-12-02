import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppSettings,
  Budget,
  BudgetStatusLevel,
  Category,
  CurrencyCode,
  SavingsGoal,
  ThemeMode,
  ToastMessage,
  ToastVariant,
  Transaction,
  TransactionType,
} from '../types';
import {
  buildSampleDataset,
  clearAllStorageData,
  createExportPayload,
  DEFAULT_SETTINGS,
  ensureCleanInitialWorkspace,
  generateId,
  loadBudgets,
  loadCategories,
  loadGoals,
  loadSettings,
  loadTransactions,
  saveBudgets,
  saveCategories,
  saveGoals,
  saveSettings,
  saveTransactions,
  validateImportPayload,
} from '../services/storageService';
import { DEFAULT_CATEGORIES } from '../utils/categoryIcons';
import { calculateBudgetsWithMetrics, getBudgetStatus } from '../utils/calculations';
import { roundMoney } from '../utils/currency';
import { getYearMonthFromDateStr } from '../utils/dateUtils';

interface TransactionInput {
  title: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  date: string;
  description: string;
}

interface BudgetInput {
  name: string;
  categoryId: string;
  amount: number;
  month: number;
  year: number;
}

interface SavingsGoalInput {
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  description: string;
}

interface CustomCategoryInput {
  name: string;
  color: string;
  icon: string;
}

interface FinanceContextValue {
  transactions: Transaction[];
  budgets: Budget[];
  goals: SavingsGoal[];
  categories: Category[];
  settings: AppSettings;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (title: string, message?: string, variant?: ToastVariant) => void;

  // Transactions CRUD
  addTransaction: (input: TransactionInput) => Transaction;
  updateTransaction: (id: string, input: TransactionInput) => void;
  deleteTransaction: (id: string) => void;

  // Categories
  addCustomCategory: (input: CustomCategoryInput) => { success: boolean; error?: string; category?: Category };
  deleteCustomCategory: (id: string) => { success: boolean; error?: string };

  // Budgets CRUD
  addBudget: (input: BudgetInput) => { success: boolean; error?: string };
  updateBudget: (id: string, input: BudgetInput) => { success: boolean; error?: string };
  deleteBudget: (id: string) => void;

  // Savings Goals CRUD & Transfers
  addGoal: (input: SavingsGoalInput) => void;
  updateGoal: (id: string, input: SavingsGoalInput) => void;
  deleteGoal: (id: string) => void;
  depositToGoal: (id: string, amount: number) => { success: boolean; error?: string };
  withdrawFromGoal: (id: string, amount: number) => { success: boolean; error?: string };

  // Settings & Data Management
  isSamplePreview: boolean;
  setCurrency: (currency: CurrencyCode) => void;
  setTheme: (theme: ThemeMode) => void;
  exportAllData: () => void;
  importAllData: (rawJson: unknown) => { success: boolean; error?: string };
  clearAllData: () => void;
  loadSampleData: () => void;
  exitSamplePreview: () => void;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

const STATUS_RANK: Record<BudgetStatusLevel, number> = {
  safe: 0,
  warning: 1,
  critical: 2,
  exceeded: 3,
};

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Ensure fresh initial workspace before loading any collections
  useState(() => {
    ensureCleanInitialWorkspace();
    return true;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => loadTransactions());
  const [budgets, setBudgets] = useState<Budget[]>(() => loadBudgets());
  const [goals, setGoals] = useState<SavingsGoal[]>(() => loadGoals());
  const [categories, setCategories] = useState<Category[]>(() => loadCategories());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [isSamplePreview, setIsSamplePreview] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const toastTimersRef = useRef<Map<string, number>>(new Map());

  // Sync LocalStorage whenever real user state changes (never persist temporary sample preview)
  useEffect(() => {
    if (!isSamplePreview) saveTransactions(transactions);
  }, [transactions, isSamplePreview]);

  useEffect(() => {
    if (!isSamplePreview) saveBudgets(budgets);
  }, [budgets, isSamplePreview]);

  useEffect(() => {
    if (!isSamplePreview) saveGoals(goals);
  }, [goals, isSamplePreview]);

  useEffect(() => {
    if (!isSamplePreview) saveCategories(categories);
  }, [categories, isSamplePreview]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  // Apply light/dark theme class to document root
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      toastTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
      toastTimersRef.current.clear();
    };
  }, []);

  const dismissToast = useCallback((id: string) => {
    const existing = toastTimersRef.current.get(id);
    if (existing) {
      window.clearTimeout(existing);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, message?: string, variant: ToastVariant = 'success') => {
      const id = generateId('toast');
      setToasts((prev) => {
        // Avoid showing repeated identical notifications unnecessarily
        const isDuplicate = prev.some(
          (t) => t.title === title && t.message === message && t.variant === variant
        );
        if (isDuplicate) return prev;
        return [...prev.slice(-3), { id, title, message, variant }];
      });

      const timeout = window.setTimeout(() => {
        dismissToast(id);
      }, variant === 'error' || variant === 'warning' ? 5200 : 3500);
      toastTimersRef.current.set(id, timeout);
    },
    [dismissToast]
  );

  // Helper to check if a transaction change escalated any budget into a warning/critical/exceeded state
  const notifyIfBudgetThresholdCrossed = useCallback(
    (prevTxList: Transaction[], nextTxList: Transaction[], affectedCategoryId: string, dateStr: string) => {
      const { month, year } = getYearMonthFromDateStr(dateStr);
      const matchingBudget = budgets.find(
        (b) => b.categoryId === affectedCategoryId && b.month === month && b.year === year
      );
      if (!matchingBudget) return;

      const prevMetric = calculateBudgetsWithMetrics(
        [matchingBudget],
        prevTxList,
        categories,
        month,
        year
      )[0];
      const nextMetric = calculateBudgetsWithMetrics(
        [matchingBudget],
        nextTxList,
        categories,
        month,
        year
      )[0];

      if (!nextMetric) return;

      const prevRank = prevMetric ? STATUS_RANK[prevMetric.status] : 0;
      const nextRank = STATUS_RANK[nextMetric.status];

      // Trigger alert notification only when threshold is newly crossed or escalated
      if (nextRank > prevRank && nextMetric.warningMessage) {
        const catName = nextMetric.category?.name ?? matchingBudget.name;
        const variant: ToastVariant = nextMetric.status === 'warning' ? 'warning' : 'error';
        pushToast(
          `${catName} (${Math.round(nextMetric.percentage)}% used)`,
          nextMetric.warningMessage,
          variant
        );
      }
    },
    [budgets, categories, pushToast]
  );

  const addTransaction = useCallback(
    (input: TransactionInput): Transaction => {
      const now = new Date().toISOString();
      const created: Transaction = {
        id: generateId('tx'),
        title: input.title.trim(),
        amount: roundMoney(Math.abs(input.amount)),
        type: input.type,
        categoryId: input.categoryId,
        date: input.date,
        description: input.description.trim(),
        createdAt: now,
        updatedAt: now,
      };

      const nextList = [created, ...transactions];
      setTransactions(nextList);

      pushToast(
        created.type === 'income' ? 'Income recorded' : 'Expense recorded',
        `${created.title} has been saved.`,
        'success'
      );

      if (created.type === 'expense') {
        notifyIfBudgetThresholdCrossed(transactions, nextList, created.categoryId, created.date);
      }

      return created;
    },
    [transactions, pushToast, notifyIfBudgetThresholdCrossed]
  );

  const updateTransaction = useCallback(
    (id: string, input: TransactionInput) => {
      const now = new Date().toISOString();
      const nextList = transactions.map((t) =>
        t.id === id
          ? {
              ...t,
              title: input.title.trim(),
              amount: roundMoney(Math.abs(input.amount)),
              type: input.type,
              categoryId: input.categoryId,
              date: input.date,
              description: input.description.trim(),
              updatedAt: now,
            }
          : t
      );

      setTransactions(nextList);
      pushToast('Transaction updated', `${input.title.trim()} changes saved.`, 'success');

      if (input.type === 'expense') {
        notifyIfBudgetThresholdCrossed(transactions, nextList, input.categoryId, input.date);
      }
    },
    [transactions, pushToast, notifyIfBudgetThresholdCrossed]
  );

  const deleteTransaction = useCallback(
    (id: string) => {
      const target = transactions.find((t) => t.id === id);
      setTransactions((prev) => prev.filter((t) => t.id !== id));
      if (target) {
        pushToast('Transaction deleted', `"${target.title}" was removed.`, 'info');
      }
    },
    [transactions, pushToast]
  );

  const addCustomCategory = useCallback(
    (input: CustomCategoryInput): { success: boolean; error?: string; category?: Category } => {
      const trimmed = input.name.trim();
      if (!trimmed) {
        return { success: false, error: 'Category name is required.' };
      }
      const duplicate = categories.some(
        (c) => c.name.trim().toLowerCase() === trimmed.toLowerCase()
      );
      if (duplicate) {
        return { success: false, error: 'A category with this name already exists.' };
      }

      const category: Category = {
        id: generateId('cat'),
        name: trimmed,
        type: 'expense',
        color: input.color,
        icon: input.icon,
        isCustom: true,
      };

      setCategories((prev) => [...prev, category]);
      pushToast('Category created', `"${category.name}" added to expense categories.`, 'success');
      return { success: true, category };
    },
    [categories, pushToast]
  );

  const deleteCustomCategory = useCallback(
    (id: string): { success: boolean; error?: string } => {
      const target = categories.find((c) => c.id === id);
      if (!target || !target.isCustom) {
        return { success: false, error: 'Default categories cannot be deleted.' };
      }

      // Reassign transactions and budgets referencing deleted custom category to 'exp-other'
      const fallbackId = 'exp-other';
      setTransactions((prev) =>
        prev.map((t) => (t.categoryId === id ? { ...t, categoryId: fallbackId } : t))
      );
      setBudgets((prev) => prev.filter((b) => b.categoryId !== id));
      setCategories((prev) => prev.filter((c) => c.id !== id));

      pushToast(
        'Category removed',
        `"${target.name}" was deleted. Existing transactions were moved to Other.`,
        'info'
      );
      return { success: true };
    },
    [categories, pushToast]
  );

  const addBudget = useCallback(
    (input: BudgetInput): { success: boolean; error?: string } => {
      const duplicate = budgets.some(
        (b) =>
          b.categoryId === input.categoryId &&
          b.month === input.month &&
          b.year === input.year
      );
      if (duplicate) {
        return {
          success: false,
          error: 'A budget already exists for this category in the selected month.',
        };
      }

      const created: Budget = {
        id: generateId('bgt'),
        name: input.name.trim(),
        categoryId: input.categoryId,
        amount: roundMoney(Math.abs(input.amount)),
        month: input.month,
        year: input.year,
        createdAt: new Date().toISOString(),
      };

      const nextBudgets = [created, ...budgets];
      setBudgets(nextBudgets);

      const metric = calculateBudgetsWithMetrics(
        [created],
        transactions,
        categories,
        created.month,
        created.year
      )[0];

      pushToast('Budget created', `"${created.name}" is now active.`, 'success');

      if (metric && metric.warningMessage) {
        const { status } = getBudgetStatus(metric.percentage);
        pushToast(
          `${metric.category?.name ?? created.name} (${Math.round(metric.percentage)}% used)`,
          metric.warningMessage,
          status === 'warning' ? 'warning' : 'error'
        );
      }

      return { success: true };
    },
    [budgets, transactions, categories, pushToast]
  );

  const updateBudget = useCallback(
    (id: string, input: BudgetInput): { success: boolean; error?: string } => {
      const duplicate = budgets.some(
        (b) =>
          b.id !== id &&
          b.categoryId === input.categoryId &&
          b.month === input.month &&
          b.year === input.year
      );
      if (duplicate) {
        return {
          success: false,
          error: 'Another budget already exists for this category in the selected month.',
        };
      }

      setBudgets((prev) =>
        prev.map((b) =>
          b.id === id
            ? {
                ...b,
                name: input.name.trim(),
                categoryId: input.categoryId,
                amount: roundMoney(Math.abs(input.amount)),
                month: input.month,
                year: input.year,
              }
            : b
        )
      );

      pushToast('Budget updated', `"${input.name.trim()}" saved.`, 'success');
      return { success: true };
    },
    [budgets, pushToast]
  );

  const deleteBudget = useCallback(
    (id: string) => {
      const target = budgets.find((b) => b.id === id);
      setBudgets((prev) => prev.filter((b) => b.id !== id));
      if (target) {
        pushToast('Budget deleted', `"${target.name}" was removed.`, 'info');
      }
    },
    [budgets, pushToast]
  );

  const addGoal = useCallback(
    (input: SavingsGoalInput) => {
      const now = new Date().toISOString();
      const created: SavingsGoal = {
        id: generateId('goal'),
        name: input.name.trim(),
        targetAmount: roundMoney(Math.abs(input.targetAmount)),
        currentAmount: roundMoney(Math.max(0, input.currentAmount)),
        targetDate: input.targetDate,
        description: input.description.trim(),
        createdAt: now,
        updatedAt: now,
      };
      setGoals((prev) => [created, ...prev]);
      pushToast('Savings goal created', `"${created.name}" added to your goals.`, 'success');
    },
    [pushToast]
  );

  const updateGoal = useCallback(
    (id: string, input: SavingsGoalInput) => {
      const now = new Date().toISOString();
      setGoals((prev) =>
        prev.map((g) =>
          g.id === id
            ? {
                ...g,
                name: input.name.trim(),
                targetAmount: roundMoney(Math.abs(input.targetAmount)),
                currentAmount: roundMoney(Math.max(0, input.currentAmount)),
                targetDate: input.targetDate,
                description: input.description.trim(),
                updatedAt: now,
              }
            : g
        )
      );
      pushToast('Savings goal updated', `"${input.name.trim()}" changes saved.`, 'success');
    },
    [pushToast]
  );

  const deleteGoal = useCallback(
    (id: string) => {
      const target = goals.find((g) => g.id === id);
      setGoals((prev) => prev.filter((g) => g.id !== id));
      if (target) {
        pushToast('Savings goal deleted', `"${target.name}" was removed.`, 'info');
      }
    },
    [goals, pushToast]
  );

  const depositToGoal = useCallback(
    (id: string, amount: number): { success: boolean; error?: string } => {
      if (!Number.isFinite(amount) || amount <= 0) {
        return { success: false, error: 'Please enter a positive deposit amount.' };
      }
      const target = goals.find((g) => g.id === id);
      if (!target) {
        return { success: false, error: 'Savings goal not found.' };
      }

      const nextAmount = roundMoney(target.currentAmount + amount);
      const reachedNow = target.currentAmount < target.targetAmount && nextAmount >= target.targetAmount;

      setGoals((prev) =>
        prev.map((g) =>
          g.id === id
            ? { ...g, currentAmount: nextAmount, updatedAt: new Date().toISOString() }
            : g
        )
      );

      if (reachedNow) {
        pushToast(
          'Goal Achieved!',
          `Congratulations! You've reached 100% of "${target.name}".`,
          'success'
        );
      } else {
        pushToast('Savings added', `Updated progress for "${target.name}".`, 'success');
      }
      return { success: true };
    },
    [goals, pushToast]
  );

  const withdrawFromGoal = useCallback(
    (id: string, amount: number): { success: boolean; error?: string } => {
      if (!Number.isFinite(amount) || amount <= 0) {
        return { success: false, error: 'Please enter a positive withdrawal amount.' };
      }
      const target = goals.find((g) => g.id === id);
      if (!target) {
        return { success: false, error: 'Savings goal not found.' };
      }
      if (amount > target.currentAmount) {
        return {
          success: false,
          error: 'Withdrawal amount cannot exceed your current saved balance for this goal.',
        };
      }

      const nextAmount = roundMoney(Math.max(0, target.currentAmount - amount));
      setGoals((prev) =>
        prev.map((g) =>
          g.id === id
            ? { ...g, currentAmount: nextAmount, updatedAt: new Date().toISOString() }
            : g
        )
      );
      pushToast('Withdrawal recorded', `Updated balance for "${target.name}".`, 'info');
      return { success: true };
    },
    [goals, pushToast]
  );

  const setCurrency = useCallback(
    (currency: CurrencyCode) => {
      setSettings((prev) => ({ ...prev, currency }));
      pushToast('Currency updated', `All amounts are now displayed in ${currency}.`, 'success');
    },
    [pushToast]
  );

  const setTheme = useCallback((theme: ThemeMode) => {
    setSettings((prev) => ({ ...prev, theme }));
  }, []);

  const exportAllData = useCallback(() => {
    const payload = createExportPayload(transactions, budgets, goals, categories, settings);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const datePart = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `pennywise-backup-${datePart}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    pushToast('Data exported', 'Your PENNYWISE JSON backup has been downloaded.', 'success');
  }, [transactions, budgets, goals, categories, settings, pushToast]);

  const importAllData = useCallback(
    (rawJson: unknown): { success: boolean; error?: string } => {
      const validation = validateImportPayload(rawJson);
      if (!validation.valid || !validation.payload) {
        return { success: false, error: validation.error || 'Invalid backup file.' };
      }

      setIsSamplePreview(false);
      setTransactions(validation.payload.transactions);
      setBudgets(validation.payload.budgets);
      setGoals(validation.payload.goals);
      setCategories(validation.payload.categories);
      setSettings(validation.payload.settings);

      pushToast(
        'Backup imported',
        `Restored ${validation.payload.transactions.length} transactions, ${validation.payload.budgets.length} budgets, and ${validation.payload.goals.length} goals.`,
        'success'
      );
      return { success: true };
    },
    [pushToast]
  );

  const clearAllData = useCallback(() => {
    setIsSamplePreview(false);
    clearAllStorageData();
    setTransactions([]);
    setBudgets([]);
    setGoals([]);
    setCategories([...DEFAULT_CATEGORIES]);
    setSettings((prev) => ({
      ...DEFAULT_SETTINGS,
      theme: prev.theme,
      currency: prev.currency,
    }));
    pushToast('All data cleared', 'PENNYWISE has been reset to a clean workspace.', 'info');
  }, [pushToast]);

  const loadSampleData = useCallback(() => {
    const sample = buildSampleDataset();
    setIsSamplePreview(true);
    setTransactions(sample.transactions);
    setBudgets(sample.budgets);
    setGoals(sample.goals);
    pushToast(
      'Sample preview active',
      'This temporary preview is not saved to your browser. Exit anytime or refresh for your clean workspace.',
      'info'
    );
  }, [pushToast]);

  const exitSamplePreview = useCallback(() => {
    setIsSamplePreview(false);
    setTransactions(loadTransactions());
    setBudgets(loadBudgets());
    setGoals(loadGoals());
    setCategories(loadCategories());
    pushToast('Exited sample preview', 'Returned to your personal workspace.', 'info');
  }, [pushToast]);

  const value = useMemo<FinanceContextValue>(
    () => ({
      transactions,
      budgets,
      goals,
      categories,
      settings,
      isSamplePreview,
      toasts,
      dismissToast,
      pushToast,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addCustomCategory,
      deleteCustomCategory,
      addBudget,
      updateBudget,
      deleteBudget,
      addGoal,
      updateGoal,
      deleteGoal,
      depositToGoal,
      withdrawFromGoal,
      setCurrency,
      setTheme,
      exportAllData,
      importAllData,
      clearAllData,
      loadSampleData,
      exitSamplePreview,
    }),
    [
      transactions,
      budgets,
      goals,
      categories,
      settings,
      isSamplePreview,
      toasts,
      dismissToast,
      pushToast,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addCustomCategory,
      deleteCustomCategory,
      addBudget,
      updateBudget,
      deleteBudget,
      addGoal,
      updateGoal,
      deleteGoal,
      depositToGoal,
      withdrawFromGoal,
      setCurrency,
      setTheme,
      exportAllData,
      importAllData,
      clearAllData,
      loadSampleData,
      exitSamplePreview,
    ]
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
};

export function useFinance(): FinanceContextValue {
  const ctx = useContext(FinanceContext);
  if (!ctx) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return ctx;
}
