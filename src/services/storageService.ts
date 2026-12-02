import {
  AppSettings,
  Budget,
  Category,
  CurrencyCode,
  ExportBackupData,
  SavingsGoal,
  ThemeMode,
  Transaction,
} from '../types';
import { DEFAULT_CATEGORIES } from '../utils/categoryIcons';
import { getLocalDateString, isValidDateString, shiftDateByDays, shiftMonth } from '../utils/dateUtils';

export const STORAGE_KEYS = {
  WORKSPACE_VERSION: 'pennywise_workspace_version',
  TRANSACTIONS: 'pennywise_transactions',
  BUDGETS: 'pennywise_budgets',
  GOALS: 'pennywise_goals',
  CATEGORIES: 'pennywise_categories',
  SETTINGS: 'pennywise_settings',
} as const;

const CURRENT_WORKSPACE_VERSION = '2';

export const DEFAULT_SETTINGS: AppSettings = {
  currency: 'INR',
  theme: 'light',
};

/**
 * Guarantees every brand-new user (and any browser holding stale/legacy demo data
 * from an unversioned build) starts with a completely clean, empty workspace.
 * Real user data created after initialization persists normally across reloads.
 */
export function ensureCleanInitialWorkspace(): void {
  try {
    const version = localStorage.getItem(STORAGE_KEYS.WORKSPACE_VERSION);
    if (version !== CURRENT_WORKSPACE_VERSION) {
      // Remove all legacy pennywise_* keys (including any stale demo/sample records)
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.toLowerCase().startsWith('pennywise')) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));

      localStorage.setItem(STORAGE_KEYS.WORKSPACE_VERSION, CURRENT_WORKSPACE_VERSION);
      saveCategories(DEFAULT_CATEGORIES);
      saveSettings(DEFAULT_SETTINGS);
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
}

export function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function safeParseJSON<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed as T;
  } catch {
    return fallback;
  }
}

function safeSaveJSON<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadTransactions(): Transaction[] {
  const data = safeParseJSON<unknown>(localStorage.getItem(STORAGE_KEYS.TRANSACTIONS), []);
  if (!Array.isArray(data)) return [];
  return data.filter(isValidTransaction);
}

export function saveTransactions(transactions: Transaction[]): void {
  safeSaveJSON(STORAGE_KEYS.TRANSACTIONS, transactions);
}

export function loadBudgets(): Budget[] {
  const data = safeParseJSON<unknown>(localStorage.getItem(STORAGE_KEYS.BUDGETS), []);
  if (!Array.isArray(data)) return [];
  return data.filter(isValidBudget);
}

export function saveBudgets(budgets: Budget[]): void {
  safeSaveJSON(STORAGE_KEYS.BUDGETS, budgets);
}

export function loadGoals(): SavingsGoal[] {
  const data = safeParseJSON<unknown>(localStorage.getItem(STORAGE_KEYS.GOALS), []);
  if (!Array.isArray(data)) return [];
  return data.filter(isValidGoal);
}

export function saveGoals(goals: SavingsGoal[]): void {
  safeSaveJSON(STORAGE_KEYS.GOALS, goals);
}

export function loadCategories(): Category[] {
  const raw = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
  if (!raw) {
    saveCategories(DEFAULT_CATEGORIES);
    return [...DEFAULT_CATEGORIES];
  }
  const parsed = safeParseJSON<unknown>(raw, null);
  if (!Array.isArray(parsed) || parsed.length === 0) {
    saveCategories(DEFAULT_CATEGORIES);
    return [...DEFAULT_CATEGORIES];
  }
  const valid = parsed.filter(isValidCategory);
  if (valid.length === 0) {
    saveCategories(DEFAULT_CATEGORIES);
    return [...DEFAULT_CATEGORIES];
  }
  // Ensure all default categories exist if missing without overwriting user custom categories
  const existingIds = new Set(valid.map((c) => c.id));
  const merged = [...valid];
  for (const def of DEFAULT_CATEGORIES) {
    if (!existingIds.has(def.id)) {
      merged.push(def);
    }
  }
  return merged;
}

export function saveCategories(categories: Category[]): void {
  safeSaveJSON(STORAGE_KEYS.CATEGORIES, categories);
}

export function loadSettings(): AppSettings {
  const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
  if (!raw) {
    saveSettings(DEFAULT_SETTINGS);
    return { ...DEFAULT_SETTINGS };
  }
  const parsed = safeParseJSON<Partial<AppSettings>>(raw, {});
  const validCurrencies: CurrencyCode[] = ['INR', 'USD', 'EUR', 'GBP'];
  const validThemes: ThemeMode[] = ['light', 'dark'];

  const currency: CurrencyCode = validCurrencies.includes(parsed.currency as CurrencyCode)
    ? (parsed.currency as CurrencyCode)
    : DEFAULT_SETTINGS.currency;

  const theme: ThemeMode = validThemes.includes(parsed.theme as ThemeMode)
    ? (parsed.theme as ThemeMode)
    : DEFAULT_SETTINGS.theme;

  return {
    currency,
    theme,
  };
}

export function saveSettings(settings: AppSettings): void {
  safeSaveJSON(STORAGE_KEYS.SETTINGS, settings);
}

export function clearAllStorageData(): void {
  localStorage.removeItem(STORAGE_KEYS.TRANSACTIONS);
  localStorage.removeItem(STORAGE_KEYS.BUDGETS);
  localStorage.removeItem(STORAGE_KEYS.GOALS);
  localStorage.removeItem(STORAGE_KEYS.CATEGORIES);
  localStorage.removeItem(STORAGE_KEYS.SETTINGS);
  try {
    localStorage.setItem(STORAGE_KEYS.WORKSPACE_VERSION, CURRENT_WORKSPACE_VERSION);
  } catch {
    // ignore
  }
}

// Runtime validators for safe LocalStorage hydration & JSON backup import
export function isValidTransaction(item: unknown): item is Transaction {
  if (!item || typeof item !== 'object') return false;
  const t = item as Record<string, unknown>;
  return (
    typeof t.id === 'string' &&
    t.id.length > 0 &&
    typeof t.title === 'string' &&
    t.title.trim().length > 0 &&
    typeof t.amount === 'number' &&
    Number.isFinite(t.amount) &&
    t.amount > 0 &&
    (t.type === 'income' || t.type === 'expense') &&
    typeof t.categoryId === 'string' &&
    typeof t.date === 'string' &&
    isValidDateString(t.date)
  );
}

export function isValidBudget(item: unknown): item is Budget {
  if (!item || typeof item !== 'object') return false;
  const b = item as Record<string, unknown>;
  return (
    typeof b.id === 'string' &&
    b.id.length > 0 &&
    typeof b.name === 'string' &&
    b.name.trim().length > 0 &&
    typeof b.categoryId === 'string' &&
    typeof b.amount === 'number' &&
    Number.isFinite(b.amount) &&
    b.amount > 0 &&
    typeof b.month === 'number' &&
    b.month >= 1 &&
    b.month <= 12 &&
    typeof b.year === 'number' &&
    b.year >= 2000 &&
    b.year <= 2100
  );
}

export function isValidGoal(item: unknown): item is SavingsGoal {
  if (!item || typeof item !== 'object') return false;
  const g = item as Record<string, unknown>;
  return (
    typeof g.id === 'string' &&
    g.id.length > 0 &&
    typeof g.name === 'string' &&
    g.name.trim().length > 0 &&
    typeof g.targetAmount === 'number' &&
    Number.isFinite(g.targetAmount) &&
    g.targetAmount > 0 &&
    typeof g.currentAmount === 'number' &&
    Number.isFinite(g.currentAmount) &&
    g.currentAmount >= 0 &&
    typeof g.targetDate === 'string'
  );
}

export function isValidCategory(item: unknown): item is Category {
  if (!item || typeof item !== 'object') return false;
  const c = item as Record<string, unknown>;
  return (
    typeof c.id === 'string' &&
    c.id.length > 0 &&
    typeof c.name === 'string' &&
    c.name.trim().length > 0 &&
    (c.type === 'income' || c.type === 'expense') &&
    typeof c.color === 'string' &&
    typeof c.icon === 'string'
  );
}

export function createExportPayload(
  transactions: Transaction[],
  budgets: Budget[],
  goals: SavingsGoal[],
  categories: Category[],
  settings: AppSettings
): ExportBackupData {
  return {
    app: 'PENNYWISE',
    version: 1,
    exportedAt: new Date().toISOString(),
    data: {
      transactions,
      budgets,
      goals,
      categories,
      settings,
    },
  };
}

export function validateImportPayload(raw: unknown): {
  valid: boolean;
  error?: string;
  payload?: ExportBackupData['data'];
} {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'Invalid JSON file format.' };
  }

  const obj = raw as Record<string, unknown>;
  if (obj.app !== 'PENNYWISE' || !obj.data || typeof obj.data !== 'object') {
    return {
      valid: false,
      error: 'This file is not a valid PENNYWISE backup archive.',
    };
  }

  const data = obj.data as Record<string, unknown>;
  if (
    !Array.isArray(data.transactions) ||
    !Array.isArray(data.budgets) ||
    !Array.isArray(data.goals) ||
    !Array.isArray(data.categories)
  ) {
    return {
      valid: false,
      error: 'Backup file is missing required collections (transactions, budgets, goals, categories).',
    };
  }

  const transactions = data.transactions.filter(isValidTransaction);
  const budgets = data.budgets.filter(isValidBudget);
  const goals = data.goals.filter(isValidGoal);
  const categories = data.categories.filter(isValidCategory);

  if (categories.length === 0) {
    return { valid: false, error: 'Backup file contains no valid categories.' };
  }

  const validCurrencies: CurrencyCode[] = ['INR', 'USD', 'EUR', 'GBP'];
  const validThemes: ThemeMode[] = ['light', 'dark'];
  const rawSettings = (data.settings as Partial<AppSettings>) || {};
  const settings: AppSettings = {
    currency: validCurrencies.includes(rawSettings.currency as CurrencyCode)
      ? (rawSettings.currency as CurrencyCode)
      : 'INR',
    theme: validThemes.includes(rawSettings.theme as ThemeMode)
      ? (rawSettings.theme as ThemeMode)
      : 'light',
  };

  return {
    valid: true,
    payload: {
      transactions,
      budgets,
      goals,
      categories,
      settings,
    },
  };
}

/**
 * Generates clearly labeled optional sample data anchored to the user's current local month
 * so users who opt in can immediately explore budgets, warnings, trends, and goals.
 */
export function buildSampleDataset(): {
  transactions: Transaction[];
  budgets: Budget[];
  goals: SavingsGoal[];
} {
  const now = new Date();
  const curMonth = now.getMonth() + 1;
  const curYear = now.getFullYear();
  const today = getLocalDateString(now);
  const isoNow = now.toISOString();

  const makeDateInMonth = (monthOffset: number, day: number): string => {
    const { month, year } = shiftMonth(curMonth, curYear, monthOffset);
    const maxDay = new Date(year, month, 0).getDate();
    const safeDay = Math.min(day, maxDay);
    if (monthOffset === 0) {
      const clamped = Math.min(safeDay, now.getDate());
      return `${year}-${String(month).padStart(2, '0')}-${String(clamped).padStart(2, '0')}`;
    }
    return `${year}-${String(month).padStart(2, '0')}-${String(safeDay).padStart(2, '0')}`;
  };

  const transactions: Transaction[] = [
    // Current month income
    {
      id: generateId('tx'),
      title: 'Monthly Stipend & Salary',
      amount: 32000,
      type: 'income',
      categoryId: 'inc-salary',
      date: makeDateInMonth(0, 1),
      description: 'Monthly internship stipend credited to bank account',
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: generateId('tx'),
      title: 'UI Design Freelance Project',
      amount: 8500,
      type: 'income',
      categoryId: 'inc-freelance',
      date: makeDateInMonth(0, Math.max(1, Math.min(2, now.getDate()))),
      description: 'Landing page wireframe delivery',
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    // Current month expenses (designed to trigger Safe, 70%+ Warning, 90%+ Critical, 100%+ Exceeded budgets!)
    {
      id: generateId('tx'),
      title: 'Weekly Groceries & Fresh Produce',
      amount: 3450,
      type: 'expense',
      categoryId: 'exp-food',
      date: today,
      description: 'Supermarket run for vegetables, fruits, and pantry staples',
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: generateId('tx'),
      title: 'Campus Canteen & Coffee',
      amount: 1150,
      type: 'expense',
      categoryId: 'exp-food',
      date: makeDateInMonth(0, 1),
      description: 'Lunches and espresso during project week',
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: generateId('tx'),
      title: 'Metro Card Recharge & Commute',
      amount: 1900,
      type: 'expense',
      categoryId: 'exp-transport',
      date: today,
      description: 'Monthly metro pass and auto rickshaw rides',
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: generateId('tx'),
      title: 'Algorithms & Finance Textbooks',
      amount: 2400,
      type: 'expense',
      categoryId: 'exp-education',
      date: makeDateInMonth(0, 1),
      description: 'Semester reference books and online course subscription',
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: generateId('tx'),
      title: 'Winter Jacket & Sneakers',
      amount: 5400,
      type: 'expense',
      categoryId: 'exp-shopping',
      date: today,
      description: 'Seasonal wardrobe essentials',
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: generateId('tx'),
      title: 'Electricity & Broadband Fiber',
      amount: 2200,
      type: 'expense',
      categoryId: 'exp-bills',
      date: makeDateInMonth(0, 1),
      description: 'Monthly apartment internet and electricity bill',
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: generateId('tx'),
      title: 'Cinema & Streaming Bundle',
      amount: 1350,
      type: 'expense',
      categoryId: 'exp-entertainment',
      date: today,
      description: 'Weekend movie tickets and music streaming plan',
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    // Previous month (-1)
    {
      id: generateId('tx'),
      title: 'Monthly Stipend & Salary',
      amount: 32000,
      type: 'income',
      categoryId: 'inc-salary',
      date: makeDateInMonth(-1, 1),
      description: 'Monthly stipend',
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: generateId('tx'),
      title: 'Monthly Groceries & Dining',
      amount: 5200,
      type: 'expense',
      categoryId: 'exp-food',
      date: makeDateInMonth(-1, 12),
      description: 'Supermarket & restaurants',
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: generateId('tx'),
      title: 'City Bus & Metro Commute',
      amount: 2100,
      type: 'expense',
      categoryId: 'exp-transport',
      date: makeDateInMonth(-1, 8),
      description: 'Daily commute',
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: generateId('tx'),
      title: 'Electricity & Mobile Postpaid',
      amount: 2450,
      type: 'expense',
      categoryId: 'exp-bills',
      date: makeDateInMonth(-1, 15),
      description: 'Monthly utilities',
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: generateId('tx'),
      title: 'Online Workshop & Certification',
      amount: 3200,
      type: 'expense',
      categoryId: 'exp-education',
      date: makeDateInMonth(-1, 20),
      description: 'Frontend architecture workshop',
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: generateId('tx'),
      title: 'Pharmacy & Dental Checkup',
      amount: 1600,
      type: 'expense',
      categoryId: 'exp-health',
      date: makeDateInMonth(-1, 23),
      description: 'Routine dental checkup',
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    // Two months ago (-2)
    {
      id: generateId('tx'),
      title: 'Monthly Stipend',
      amount: 30000,
      type: 'income',
      categoryId: 'inc-salary',
      date: makeDateInMonth(-2, 1),
      description: 'Monthly stipend',
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: generateId('tx'),
      title: 'Groceries & Mess Fee',
      amount: 4900,
      type: 'expense',
      categoryId: 'exp-food',
      date: makeDateInMonth(-2, 10),
      description: 'Monthly meal plan and snacks',
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: generateId('tx'),
      title: 'Weekend Train Trip',
      amount: 4100,
      type: 'expense',
      categoryId: 'exp-travel',
      date: makeDateInMonth(-2, 18),
      description: 'Round-trip tickets and hostel stay',
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: generateId('tx'),
      title: 'Headphones & Desk Lamp',
      amount: 3600,
      type: 'expense',
      categoryId: 'exp-shopping',
      date: makeDateInMonth(-2, 22),
      description: 'Study desk setup upgrades',
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    // Three months ago (-3)
    {
      id: generateId('tx'),
      title: 'Scholarship Disbursement',
      amount: 25000,
      type: 'income',
      categoryId: 'inc-scholarship',
      date: makeDateInMonth(-3, 5),
      description: 'Merit academic grant',
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: generateId('tx'),
      title: 'Food & Coffee',
      amount: 4400,
      type: 'expense',
      categoryId: 'exp-food',
      date: makeDateInMonth(-3, 14),
      description: 'Monthly food expenses',
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: generateId('tx'),
      title: 'Utilities & Internet',
      amount: 2300,
      type: 'expense',
      categoryId: 'exp-bills',
      date: makeDateInMonth(-3, 19),
      description: 'Broadband and utilities',
      createdAt: isoNow,
      updatedAt: isoNow,
    },
  ];

  // Current month budgets demonstrating all 4 states:
  // Food: 4600 / 6000 = 76.7% (Warning >= 70%)
  // Transport: 1900 / 2000 = 95% (Critical >= 90%)
  // Shopping: 5400 / 5000 = 108% (Exceeded >= 100%)
  // Education: 2400 / 5000 = 48% (Safe < 70%)
  const budgets: Budget[] = [
    {
      id: generateId('bgt'),
      name: 'Monthly Food & Groceries',
      categoryId: 'exp-food',
      amount: 6000,
      month: curMonth,
      year: curYear,
      createdAt: isoNow,
    },
    {
      id: generateId('bgt'),
      name: 'Daily Commute Limit',
      categoryId: 'exp-transport',
      amount: 2000,
      month: curMonth,
      year: curYear,
      createdAt: isoNow,
    },
    {
      id: generateId('bgt'),
      name: 'Apparel & Shopping Cap',
      categoryId: 'exp-shopping',
      amount: 5000,
      month: curMonth,
      year: curYear,
      createdAt: isoNow,
    },
    {
      id: generateId('bgt'),
      name: 'Books & Learning Budget',
      categoryId: 'exp-education',
      amount: 5000,
      month: curMonth,
      year: curYear,
      createdAt: isoNow,
    },
  ];

  const goals: SavingsGoal[] = [
    {
      id: generateId('goal'),
      name: 'Emergency Fund',
      targetAmount: 50000,
      currentAmount: 32500,
      targetDate: shiftDateByDays(today, 120),
      description: 'Three months of essential living expenses in liquid savings',
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: generateId('goal'),
      name: 'Ultrabook Laptop Upgrade',
      targetAmount: 75000,
      currentAmount: 42000,
      targetDate: shiftDateByDays(today, 180),
      description: 'New laptop for coursework and freelance development',
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: generateId('goal'),
      name: 'Semester Certification Fund',
      targetAmount: 12000,
      currentAmount: 12000,
      targetDate: shiftDateByDays(today, 30),
      description: 'Fully funded target for professional certification exams',
      createdAt: isoNow,
      updatedAt: isoNow,
    },
  ];

  return { transactions, budgets, goals };
}
