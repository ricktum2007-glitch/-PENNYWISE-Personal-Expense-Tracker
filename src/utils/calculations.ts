import {
  Budget,
  BudgetStatusLevel,
  BudgetWithMetrics,
  Category,
  SavingsGoal,
  SavingsGoalMetrics,
  SortDirection,
  SortField,
  Transaction,
  TransactionFilters,
} from '../types';
import { roundMoney } from './currency';
import {
  getDaysInMonth,
  getDaysUntil,
  getLocalDateString,
  getShortMonthName,
  getWeekRange,
  getYearMonthFromDateStr,
  shiftDateByDays,
  shiftMonth,
} from './dateUtils';

export function safePercentage(numerator: number, denominator: number): number {
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator <= 0) {
    return 0;
  }
  return roundMoney((numerator / denominator) * 100);
}

export function calculateFinancialSummary(
  transactions: Transaction[],
  goals: SavingsGoal[]
): {
  totalIncome: number;
  totalExpenses: number;
  totalBalance: number;
  totalSavings: number;
} {
  let income = 0;
  let expenses = 0;

  for (const t of transactions) {
    const amt = Math.max(0, Number(t.amount) || 0);
    if (t.type === 'income') {
      income += amt;
    } else if (t.type === 'expense') {
      expenses += amt;
    }
  }

  const totalIncome = roundMoney(income);
  const totalExpenses = roundMoney(expenses);
  const totalBalance = roundMoney(totalIncome - totalExpenses);

  const totalSavings = roundMoney(
    goals.reduce((sum, g) => sum + Math.max(0, Number(g.currentAmount) || 0), 0)
  );

  return {
    totalIncome,
    totalExpenses,
    totalBalance,
    totalSavings,
  };
}

export function filterTransactionsByMonth(
  transactions: Transaction[],
  month: number,
  year: number
): Transaction[] {
  return transactions.filter((t) => {
    const ym = getYearMonthFromDateStr(t.date);
    return ym.month === month && ym.year === year;
  });
}

export function getBudgetStatus(percentage: number): {
  status: BudgetStatusLevel;
  warningMessage: string | null;
} {
  if (percentage >= 100) {
    return {
      status: 'exceeded',
      warningMessage: "Budget exceeded! You've spent more than your allocated budget.",
    };
  }
  if (percentage >= 90) {
    return {
      status: 'critical',
      warningMessage: "Warning! You've used 90% of your budget.",
    };
  }
  if (percentage >= 70) {
    return {
      status: 'warning',
      warningMessage: "You're approaching your monthly budget.",
    };
  }
  return {
    status: 'safe',
    warningMessage: null,
  };
}

/**
 * Budget calculations strictly include only EXPENSE transactions matching
 * the budget's categoryId, month, and year.
 */
export function calculateBudgetsWithMetrics(
  budgets: Budget[],
  transactions: Transaction[],
  categories: Category[],
  month?: number,
  year?: number
): BudgetWithMetrics[] {
  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  const relevantBudgets =
    month !== undefined && year !== undefined
      ? budgets.filter((b) => b.month === month && b.year === year)
      : budgets;

  return relevantBudgets.map((budget) => {
    const spent = roundMoney(
      transactions.reduce((sum, t) => {
        if (t.type !== 'expense') return sum;
        if (t.categoryId !== budget.categoryId) return sum;
        const ym = getYearMonthFromDateStr(t.date);
        if (ym.month === budget.month && ym.year === budget.year) {
          return sum + Math.max(0, Number(t.amount) || 0);
        }
        return sum;
      }, 0)
    );

    const remaining = roundMoney(budget.amount - spent);
    const percentage = safePercentage(spent, budget.amount);
    const { status, warningMessage } = getBudgetStatus(percentage);

    return {
      budget,
      category: categoryMap.get(budget.categoryId),
      spent,
      remaining,
      percentage,
      status,
      warningMessage,
    };
  });
}

export function calculateSavingsGoalMetrics(goals: SavingsGoal[]): SavingsGoalMetrics[] {
  return goals.map((goal) => {
    const safeTarget = Math.max(0, Number(goal.targetAmount) || 0);
    const safeCurrent = Math.max(0, Number(goal.currentAmount) || 0);
    const percentage = safePercentage(safeCurrent, safeTarget);
    const remaining = roundMoney(Math.max(0, safeTarget - safeCurrent));
    const isCompleted = safeTarget > 0 && safeCurrent >= safeTarget;
    const daysRemaining = goal.targetDate ? getDaysUntil(goal.targetDate) : null;

    return {
      goal,
      percentage,
      remaining,
      isCompleted,
      daysRemaining,
    };
  });
}

export function filterAndSortTransactions(
  transactions: Transaction[],
  filters: TransactionFilters,
  sortField: SortField,
  sortDirection: SortDirection
): Transaction[] {
  const query = filters.search.trim().toLowerCase();
  const minAmt = filters.minAmount.trim() !== '' ? Number(filters.minAmount) : null;
  const maxAmt = filters.maxAmount.trim() !== '' ? Number(filters.maxAmount) : null;

  const filtered = transactions.filter((t) => {
    if (filters.type !== 'all' && t.type !== filters.type) return false;
    if (filters.categoryId !== 'all' && t.categoryId !== filters.categoryId) return false;
    if (filters.startDate && t.date < filters.startDate) return false;
    if (filters.endDate && t.date > filters.endDate) return false;
    if (minAmt !== null && !Number.isNaN(minAmt) && t.amount < minAmt) return false;
    if (maxAmt !== null && !Number.isNaN(maxAmt) && t.amount > maxAmt) return false;

    if (query) {
      const titleMatch = t.title.toLowerCase().includes(query);
      const descMatch = (t.description || '').toLowerCase().includes(query);
      if (!titleMatch && !descMatch) return false;
    }

    return true;
  });

  return filtered.sort((a, b) => {
    let comparison = 0;
    if (sortField === 'date') {
      comparison = a.date.localeCompare(b.date);
      if (comparison === 0) {
        comparison = a.createdAt.localeCompare(b.createdAt);
      }
    } else {
      comparison = a.amount - b.amount;
    }
    return sortDirection === 'asc' ? comparison : -comparison;
  });
}

export interface ExpenseCategoryDistribution {
  categoryId: string;
  name: string;
  color: string;
  icon: string;
  amount: number;
  percentage: number;
  count: number;
}

export function calculateCategoryDistribution(
  transactions: Transaction[],
  categories: Category[]
): ExpenseCategoryDistribution[] {
  const expenses = transactions.filter((t) => t.type === 'expense');
  const totalExpense = roundMoney(expenses.reduce((s, t) => s + t.amount, 0));
  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  const totals = new Map<string, { amount: number; count: number }>();
  for (const t of expenses) {
    const existing = totals.get(t.categoryId) || { amount: 0, count: 0 };
    existing.amount = roundMoney(existing.amount + t.amount);
    existing.count += 1;
    totals.set(t.categoryId, existing);
  }

  const result: ExpenseCategoryDistribution[] = [];
  for (const [catId, data] of totals.entries()) {
    const cat = categoryMap.get(catId);
    result.push({
      categoryId: catId,
      name: cat?.name ?? 'Other',
      color: cat?.color ?? '#64748B',
      icon: cat?.icon ?? 'Tag',
      amount: data.amount,
      percentage: safePercentage(data.amount, totalExpense),
      count: data.count,
    });
  }

  return result.sort((a, b) => b.amount - a.amount);
}

/**
 * Expense Overview Series for Dashboard (Daily = last 14 days, Weekly = last 8 weeks, Monthly = last 6 months).
 * Strictly excludes income transactions.
 */
export function buildExpenseTrendSeries(
  transactions: Transaction[],
  mode: 'daily' | 'weekly' | 'monthly'
): { label: string; amount: number; fullLabel: string }[] {
  const expenses = transactions.filter((t) => t.type === 'expense');
  const todayStr = getLocalDateString();

  if (mode === 'daily') {
    const series: { label: string; amount: number; fullLabel: string }[] = [];
    for (let i = 13; i >= 0; i--) {
      const dateStr = shiftDateByDays(todayStr, -i);
      const { month, day } = getYearMonthFromDateStr(dateStr);
      const amount = roundMoney(
        expenses.filter((t) => t.date === dateStr).reduce((sum, t) => sum + t.amount, 0)
      );
      series.push({
        label: `${day} ${getShortMonthName(month)}`,
        fullLabel: dateStr,
        amount,
      });
    }
    return series;
  }

  if (mode === 'weekly') {
    const series: { label: string; amount: number; fullLabel: string }[] = [];
    for (let i = 7; i >= 0; i--) {
      const anchor = shiftDateByDays(todayStr, -i * 7);
      const { startDate, endDate } = getWeekRange(anchor);
      const startParts = getYearMonthFromDateStr(startDate);
      const endParts = getYearMonthFromDateStr(endDate);
      const amount = roundMoney(
        expenses
          .filter((t) => t.date >= startDate && t.date <= endDate)
          .reduce((sum, t) => sum + t.amount, 0)
      );
      series.push({
        label: `${startParts.day} ${getShortMonthName(startParts.month)}`,
        fullLabel: `${startParts.day} ${getShortMonthName(startParts.month)} – ${endParts.day} ${getShortMonthName(endParts.month)}`,
        amount,
      });
    }
    return series;
  }

  // monthly (last 6 months)
  const now = new Date();
  const curMonth = now.getMonth() + 1;
  const curYear = now.getFullYear();
  const series: { label: string; amount: number; fullLabel: string }[] = [];

  for (let i = 5; i >= 0; i--) {
    const { month, year } = shiftMonth(curMonth, curYear, -i);
    const amount = roundMoney(
      expenses
        .filter((t) => {
          const ym = getYearMonthFromDateStr(t.date);
          return ym.month === month && ym.year === year;
        })
        .reduce((sum, t) => sum + t.amount, 0)
    );
    series.push({
      label: `${getShortMonthName(month)}`,
      fullLabel: `${getShortMonthName(month)} ${year}`,
      amount,
    });
  }
  return series;
}

export function buildDailyExpensesForMonth(
  transactions: Transaction[],
  month: number,
  year: number
): { day: number; label: string; date: string; amount: number }[] {
  const daysCount = getDaysInMonth(month, year);
  const monthExpenses = filterTransactionsByMonth(transactions, month, year).filter(
    (t) => t.type === 'expense'
  );

  const byDay = new Map<number, number>();
  for (const t of monthExpenses) {
    const { day } = getYearMonthFromDateStr(t.date);
    byDay.set(day, roundMoney((byDay.get(day) || 0) + t.amount));
  }

  const mStr = String(month).padStart(2, '0');
  const result: { day: number; label: string; date: string; amount: number }[] = [];
  for (let d = 1; d <= daysCount; d++) {
    result.push({
      day: d,
      label: `${d}`,
      date: `${year}-${mStr}-${String(d).padStart(2, '0')}`,
      amount: byDay.get(d) || 0,
    });
  }
  return result;
}

export type TrendRangeOption = 'current_month' | 'previous_month' | 'last_3_months' | 'last_6_months';

export function buildAnalyticsTrendSeries(
  transactions: Transaction[],
  range: TrendRangeOption
): { label: string; amount: number; fullLabel: string }[] {
  const now = new Date();
  const curMonth = now.getMonth() + 1;
  const curYear = now.getFullYear();
  const expenses = transactions.filter((t) => t.type === 'expense');

  if (range === 'current_month' || range === 'previous_month') {
    const target =
      range === 'current_month'
        ? { month: curMonth, year: curYear }
        : shiftMonth(curMonth, curYear, -1);
    const daily = buildDailyExpensesForMonth(expenses, target.month, target.year);
    return daily.map((d) => ({
      label: `${d.day} ${getShortMonthName(target.month)}`,
      fullLabel: `${d.day} ${getShortMonthName(target.month)} ${target.year}`,
      amount: d.amount,
    }));
  }

  const monthsCount = range === 'last_3_months' ? 3 : 6;
  const series: { label: string; amount: number; fullLabel: string }[] = [];
  for (let i = monthsCount - 1; i >= 0; i--) {
    const { month, year } = shiftMonth(curMonth, curYear, -i);
    const amount = roundMoney(
      expenses
        .filter((t) => {
          const ym = getYearMonthFromDateStr(t.date);
          return ym.month === month && ym.year === year;
        })
        .reduce((sum, t) => sum + t.amount, 0)
    );
    series.push({
      label: `${getShortMonthName(month)} ${String(year).slice(-2)}`,
      fullLabel: `${getShortMonthName(month)} ${year}`,
      amount,
    });
  }
  return series;
}

export interface MonthlySpendingStats {
  totalExpenses: number;
  averageDailySpending: number;
  highestExpense: Transaction | null;
  mostExpensiveCategory: ExpenseCategoryDistribution | null;
  transactionCount: number;
  previousMonthExpenses: number;
  monthlyChangePercent: number | null; // null if previous month had 0 spending
}

export function calculateMonthlySpendingStats(
  transactions: Transaction[],
  categories: Category[],
  month: number,
  year: number
): MonthlySpendingStats {
  const monthExpenses = filterTransactionsByMonth(transactions, month, year).filter(
    (t) => t.type === 'expense'
  );
  const totalExpenses = roundMoney(monthExpenses.reduce((sum, t) => sum + t.amount, 0));

  const now = new Date();
  const isCurrentMonth = now.getMonth() + 1 === month && now.getFullYear() === year;
  const daysElapsed = isCurrentMonth ? Math.max(1, now.getDate()) : getDaysInMonth(month, year);
  const averageDailySpending = roundMoney(totalExpenses / daysElapsed);

  let highestExpense: Transaction | null = null;
  for (const t of monthExpenses) {
    if (!highestExpense || t.amount > highestExpense.amount) {
      highestExpense = t;
    }
  }

  const dist = calculateCategoryDistribution(monthExpenses, categories);
  const mostExpensiveCategory = dist.length > 0 ? dist[0] : null;

  const prev = shiftMonth(month, year, -1);
  const prevExpenses = filterTransactionsByMonth(transactions, prev.month, prev.year).filter(
    (t) => t.type === 'expense'
  );
  const previousMonthExpenses = roundMoney(prevExpenses.reduce((sum, t) => sum + t.amount, 0));

  let monthlyChangePercent: number | null = null;
  if (previousMonthExpenses > 0) {
    monthlyChangePercent = roundMoney(
      ((totalExpenses - previousMonthExpenses) / previousMonthExpenses) * 100
    );
  }

  return {
    totalExpenses,
    averageDailySpending,
    highestExpense,
    mostExpensiveCategory,
    transactionCount: monthExpenses.length,
    previousMonthExpenses,
    monthlyChangePercent,
  };
}
