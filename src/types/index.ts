export type TransactionType = 'income' | 'expense';

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP';

export type ThemeMode = 'light' | 'dark';

export type NavSection =
  | 'dashboard'
  | 'transactions'
  | 'budgets'
  | 'savings'
  | 'analytics'
  | 'settings';

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  date: string; // YYYY-MM-DD in local timezone
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface Budget {
  id: string;
  name: string;
  categoryId: string;
  amount: number;
  month: number; // 1-12
  year: number;
  createdAt: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string; // YYYY-MM-DD
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  color: string;
  icon: string;
  isCustom: boolean;
}

export interface AppSettings {
  currency: CurrencyCode;
  theme: ThemeMode;
  isSampleDataActive?: boolean;
}

export type BudgetStatusLevel = 'safe' | 'warning' | 'critical' | 'exceeded';

export interface BudgetWithMetrics {
  budget: Budget;
  category: Category | undefined;
  spent: number;
  remaining: number;
  percentage: number;
  status: BudgetStatusLevel;
  warningMessage: string | null;
}

export interface SavingsGoalMetrics {
  goal: SavingsGoal;
  percentage: number;
  remaining: number;
  isCompleted: boolean;
  daysRemaining: number | null;
}

export interface TransactionFilters {
  search: string;
  type: 'all' | TransactionType;
  categoryId: string; // 'all' or categoryId
  startDate: string;
  endDate: string;
  minAmount: string;
  maxAmount: string;
}

export type SortField = 'date' | 'amount';
export type SortDirection = 'asc' | 'desc';

export type ToastVariant = 'success' | 'warning' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  title: string;
  message?: string;
  variant: ToastVariant;
}

export interface ExportBackupData {
  app: 'PENNYWISE';
  version: number;
  exportedAt: string;
  data: {
    transactions: Transaction[];
    budgets: Budget[];
    goals: SavingsGoal[];
    categories: Category[];
    settings: AppSettings;
  };
}
