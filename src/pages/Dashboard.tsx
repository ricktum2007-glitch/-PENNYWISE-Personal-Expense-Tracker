import React, { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  PieChart,
  PiggyBank,
  Plus,
  RotateCcw,
  Target,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { CurrencyCode, NavSection, TransactionType } from '../types';
import { useFinance } from '../context/FinanceContext';
import {
  calculateBudgetsWithMetrics,
  calculateFinancialSummary,
  calculateSavingsGoalMetrics,
  filterTransactionsByMonth,
} from '../utils/calculations';
import { CURRENCIES, formatCurrency } from '../utils/currency';
import {
  formatDisplayDate,
  getCurrentMonthYear,
  getMonthYearLabel,
  shiftMonth,
} from '../utils/dateUtils';
import { CategoryIcon } from '../utils/categoryIcons';
import { ExpenseOverviewChart } from '../components/charts/ExpenseOverviewChart';
import { BudgetAlertBanner } from '../components/budgets/BudgetAlertBanner';

interface DashboardProps {
  onNavigate: (section: NavSection) => void;
  onOpenAddTransaction: (defaultType?: TransactionType) => void;
}

type DashboardPeriod = 'current_month' | 'previous_month' | 'all_time';

export const Dashboard: React.FC<DashboardProps> = ({
  onNavigate,
  onOpenAddTransaction,
}) => {
  const {
    transactions,
    budgets,
    goals,
    categories,
    settings,
    isSamplePreview,
    setCurrency,
    exitSamplePreview,
  } = useFinance();

  const [period, setPeriod] = useState<DashboardPeriod>('current_month');

  const currentMY = getCurrentMonthYear();
  const prevMY = shiftMonth(currentMY.month, currentMY.year, -1);

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  const periodTransactions = useMemo(() => {
    if (period === 'current_month') {
      return filterTransactionsByMonth(transactions, currentMY.month, currentMY.year);
    }
    if (period === 'previous_month') {
      return filterTransactionsByMonth(transactions, prevMY.month, prevMY.year);
    }
    return transactions;
  }, [transactions, period, currentMY.month, currentMY.year, prevMY.month, prevMY.year]);

  const summary = useMemo(
    () => calculateFinancialSummary(periodTransactions, goals),
    [periodTransactions, goals]
  );

  const activeBudgets = useMemo(
    () =>
      calculateBudgetsWithMetrics(
        budgets,
        transactions,
        categories,
        currentMY.month,
        currentMY.year
      ),
    [budgets, transactions, categories, currentMY.month, currentMY.year]
  );

  const budgetAlerts = useMemo(
    () => activeBudgets.filter((b) => b.status !== 'safe'),
    [activeBudgets]
  );

  const recentTransactions = useMemo(() => {
    return [...transactions]
      .sort((a, b) => {
        const cmp = b.date.localeCompare(a.date);
        return cmp !== 0 ? cmp : b.createdAt.localeCompare(a.createdAt);
      })
      .slice(0, 5);
  }, [transactions]);

  const goalMetrics = useMemo(() => calculateSavingsGoalMetrics(goals), [goals]);

  const isBrandNewEmpty =
    transactions.length === 0 && budgets.length === 0 && goals.length === 0;

  if (isBrandNewEmpty) {
    return (
      <div className="space-y-6">
        <section className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-6 sm:p-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#16A36A] tracking-wide">
              Fresh Start · PENNYWISE
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#14213D] dark:text-white mt-2">
              Your personal finance workspace is ready.
            </h2>
            <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-400 mt-3 leading-relaxed">
              You are starting with a completely clean slate. Everything you record stays privately
              in your browser&apos;s local storage—choose your preferred currency below and add your
              first transaction to begin.
            </p>

            {/* Quick Currency Setup */}
            <div className="mt-6">
              <span className="block text-xs font-semibold text-[#64748B] dark:text-slate-400 mb-2">
                Preferred Currency
              </span>
              <div className="inline-flex flex-wrap items-center gap-2">
                {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => {
                  const cfg = CURRENCIES[code];
                  const active = settings.currency === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setCurrency(code)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                        active
                          ? 'border-[#16A36A] bg-[#E8F7EF] dark:bg-emerald-500/15 text-[#14213D] dark:text-emerald-300'
                          : 'border-[#E2E8F0] dark:border-slate-700 text-[#64748B] dark:text-slate-400 hover:text-[#14213D] dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {cfg.symbol} {cfg.code}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenAddTransaction('expense')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-[#16A36A] hover:bg-emerald-700 transition-colors shadow-sm whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Add First Expense</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenAddTransaction('income')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-[#14213D] dark:text-slate-100 bg-white dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
              >
                <TrendingUp className="w-4 h-4 text-[#16A36A]" />
                <span>Record Income</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('budgets')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-[#64748B] dark:text-slate-300 hover:text-[#14213D] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <PieChart className="w-4 h-4" />
                <span>Set a Budget</span>
              </button>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-[#E2E8F0] dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <h3 className="text-sm font-semibold text-[#14213D] dark:text-slate-100">
                01. Track Every Expense
              </h3>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 leading-relaxed">
                Log expenses and income with 16 built-in categories or add your own custom categories.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#14213D] dark:text-slate-100">
                02. Smart Budget Warnings
              </h3>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 leading-relaxed">
                Receive automatic visual warnings when monthly category spending reaches 70%, 90%, or 100%.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#14213D] dark:text-slate-100">
                03. Reach Savings Goals
              </h3>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 leading-relaxed">
                Set target amounts and deadlines for an emergency fund, laptop, or tuition and track deposits.
              </p>
            </div>
          </div>
        </section>

        {/* Zeroed Summary Preview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[
            { label: 'Total Balance', value: 0, note: 'Income minus expenses' },
            { label: 'Total Income', value: 0, note: 'Record income to track inflows' },
            { label: 'Total Expenses', value: 0, note: 'No expenses logged yet' },
            { label: 'Total Savings', value: 0, note: 'Allocated across savings goals' },
          ].map((card) => (
            <div
              key={card.label}
              className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5"
            >
              <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">{card.label}</p>
              <p className="text-2xl font-bold text-[#14213D] dark:text-white tabular-nums mt-2">
                {formatCurrency(card.value, settings.currency)}
              </p>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1.5">{card.note}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Temporary Sample Preview Banner (only when user explicitly activates preview in Settings) */}
      {isSamplePreview && (
        <div className="rounded-xl bg-[#E8F7EF]/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-[#14213D] dark:text-emerald-100">
            <span className="font-semibold">Temporary Sample Preview</span>
            <span className="text-[#64748B] dark:text-emerald-200/80">
              {' '}
              — Viewing demo data in memory only. Your real workspace is untouched and nothing here is saved.
            </span>
          </div>
          <button
            type="button"
            onClick={exitSamplePreview}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#14213D] dark:text-white bg-white dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Exit Preview</span>
          </button>
        </div>
      )}

      {/* Period Filter Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-sm text-[#64748B] dark:text-slate-400">
          Showing summary for{' '}
          <span className="font-semibold text-[#14213D] dark:text-slate-100">
            {period === 'current_month'
              ? getMonthYearLabel(currentMY.month, currentMY.year)
              : period === 'previous_month'
                ? getMonthYearLabel(prevMY.month, prevMY.year)
                : 'All Recorded Time'}
          </span>
        </div>
        <div className="inline-flex items-center p-1 rounded-lg bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 self-start sm:self-auto">
          {[
            { id: 'current_month', label: 'This Month' },
            { id: 'previous_month', label: 'Last Month' },
            { id: 'all_time', label: 'All Time' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPeriod(opt.id as DashboardPeriod)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                period === opt.id
                  ? 'bg-[#14213D] dark:bg-[#16A36A] text-white'
                  : 'text-[#64748B] dark:text-slate-400 hover:text-[#1E293B] dark:hover:text-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Intelligent Budget Warning System Alerts */}
      {budgetAlerts.length > 0 && (
        <BudgetAlertBanner
          alerts={budgetAlerts}
          currency={settings.currency}
          onManageBudgets={() => onNavigate('budgets')}
          title={`Monthly Budget Alerts · ${getMonthYearLabel(currentMY.month, currentMY.year)}`}
        />
      )}

      {/* 4 Financial Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4" aria-label="Financial summary">
        {/* Total Balance */}
        <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5 hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#64748B] dark:text-slate-400">
              Total Balance
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#14213D]/8 dark:bg-slate-800 text-[#14213D] dark:text-slate-200">
              <Wallet className="w-4 h-4" />
            </span>
          </div>
          <p
            className={`text-2xl font-bold tabular-nums mt-3 ${
              summary.totalBalance < 0
                ? 'text-[#EF4444] dark:text-red-400'
                : 'text-[#14213D] dark:text-white'
            }`}
          >
            {formatCurrency(summary.totalBalance, settings.currency)}
          </p>
          <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1.5">
            Income minus expenses
          </p>
        </div>

        {/* Total Income */}
        <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5 hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#64748B] dark:text-slate-400">
              Total Income
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E8F7EF] dark:bg-emerald-500/15 text-[#16A36A] dark:text-emerald-400">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-bold text-[#16A36A] dark:text-emerald-400 tabular-nums mt-3">
            {formatCurrency(summary.totalIncome, settings.currency)}
          </p>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <span className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
              {periodTransactions.filter((t) => t.type === 'income').length} inflows
            </span>
            <button
              type="button"
              onClick={() => onOpenAddTransaction('income')}
              className="text-xs font-semibold text-[#16A36A] hover:text-emerald-700 dark:hover:text-emerald-300 whitespace-nowrap"
            >
              + Add Income
            </button>
          </div>
        </div>

        {/* Total Expenses */}
        <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5 hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#64748B] dark:text-slate-400">
              Total Expenses
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 dark:bg-red-500/15 text-[#EF4444] dark:text-red-400">
              <TrendingDown className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-bold text-[#14213D] dark:text-white tabular-nums mt-3">
            {formatCurrency(summary.totalExpenses, settings.currency)}
          </p>
          <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1.5 tabular-nums">
            {periodTransactions.filter((t) => t.type === 'expense').length} expense entries
          </p>
        </div>

        {/* Total Savings */}
        <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5 hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#64748B] dark:text-slate-400">
              Total Savings
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E8F7EF] dark:bg-emerald-500/15 text-[#16A36A] dark:text-emerald-400">
              <PiggyBank className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-bold text-[#16A36A] dark:text-emerald-400 tabular-nums mt-3">
            {formatCurrency(summary.totalSavings, settings.currency)}
          </p>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <span className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
              Across {goals.length} {goals.length === 1 ? 'goal' : 'goals'}
            </span>
            <button
              type="button"
              onClick={() => onNavigate('savings')}
              className="text-xs font-semibold text-[#16A36A] hover:text-emerald-700 dark:hover:text-emerald-300 whitespace-nowrap"
            >
              Manage
            </button>
          </div>
        </div>
      </section>

      {/* Main Chart + Recent Transactions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ExpenseOverviewChart />
        </div>

        {/* Recent Transactions */}
        <section className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="text-base font-semibold text-[#14213D] dark:text-white">
              Recent Transactions
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('transactions')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A36A] hover:text-emerald-700 dark:hover:text-emerald-300 whitespace-nowrap shrink-0"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-10">
              <p className="text-sm text-[#64748B] dark:text-slate-400">
                No transactions recorded yet.
              </p>
              <button
                type="button"
                onClick={() => onOpenAddTransaction('expense')}
                className="mt-3 text-xs font-semibold text-[#16A36A] hover:underline"
              >
                Add your first transaction
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800 -mx-1">
              {recentTransactions.map((tx) => {
                const cat = categoryMap.get(tx.categoryId);
                const isIncome = tx.type === 'income';
                return (
                  <div
                    key={tx.id}
                    className="py-3 px-1 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                        style={{
                          backgroundColor: `${cat?.color || '#64748B'}18`,
                          color: cat?.color || '#64748B',
                        }}
                      >
                        <CategoryIcon name={cat?.icon || 'Tag'} className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#1E293B] dark:text-slate-100 truncate">
                          {tx.title}
                        </p>
                        <p className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                          {cat?.name || 'Other'} · {formatDisplayDate(tx.date)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div
                        className={`inline-flex items-center gap-0.5 text-sm font-semibold tabular-nums ${
                          isIncome
                            ? 'text-[#16A36A] dark:text-emerald-400'
                            : 'text-[#1E293B] dark:text-slate-100'
                        }`}
                      >
                        {isIncome ? (
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <ArrowDownRight className="w-3.5 h-3.5 shrink-0 text-[#EF4444]" />
                        )}
                        <span>{formatCurrency(tx.amount, settings.currency)}</span>
                      </div>
                      <p className="text-[11px] text-[#64748B] dark:text-slate-400 capitalize">
                        {tx.type}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Budget Overview & Savings Goals Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Budgets Overview */}
        <section className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-semibold text-[#14213D] dark:text-white">
                Budget Overview
              </h2>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                {getMonthYearLabel(currentMY.month, currentMY.year)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('budgets')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A36A] hover:text-emerald-700 dark:hover:text-emerald-300 whitespace-nowrap"
            >
              <span>Manage Budgets</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {activeBudgets.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-[#64748B] dark:text-slate-400">
                No monthly budgets set for {getMonthYearLabel(currentMY.month, currentMY.year)}.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('budgets')}
                className="mt-3 text-xs font-semibold text-[#16A36A] hover:underline"
              >
                Create your first budget
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {activeBudgets.slice(0, 4).map((item) => {
                const barColor =
                  item.status === 'exceeded'
                    ? 'bg-[#EF4444]'
                    : item.status === 'critical'
                      ? 'bg-orange-600'
                      : item.status === 'warning'
                        ? 'bg-[#F59E0B]'
                        : 'bg-[#16A36A]';

                const statusLabel =
                  item.status === 'exceeded'
                    ? 'Exceeded'
                    : item.status === 'critical'
                      ? 'Critical'
                      : item.status === 'warning'
                        ? 'Approaching'
                        : 'On track';

                const statusTextColor =
                  item.status === 'exceeded'
                    ? 'text-[#EF4444] dark:text-red-400'
                    : item.status === 'critical'
                      ? 'text-orange-600 dark:text-orange-400'
                      : item.status === 'warning'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-[#16A36A] dark:text-emerald-400';

                return (
                  <div key={item.budget.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <div className="flex items-center gap-2 min-w-0">
                        <CategoryIcon
                          name={item.category?.icon || 'Tag'}
                          className="w-4 h-4 shrink-0"
                          color={item.category?.color}
                        />
                        <span className="font-medium text-[#1E293B] dark:text-slate-100 truncate">
                          {item.budget.name}
                        </span>
                      </div>
                      <span className={`text-xs font-semibold shrink-0 ${statusTextColor}`}>
                        {statusLabel} · {Math.round(item.percentage)}%
                      </span>
                    </div>

                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                        style={{ width: `${Math.min(100, item.percentage)}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                      <span>
                        Spent {formatCurrency(item.spent, settings.currency)} of{' '}
                        {formatCurrency(item.budget.amount, settings.currency)}
                      </span>
                      <span>
                        {item.remaining >= 0
                          ? `${formatCurrency(item.remaining, settings.currency)} left`
                          : `Over by ${formatCurrency(Math.abs(item.remaining), settings.currency)}`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Savings Goals Overview */}
        <section className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-semibold text-[#14213D] dark:text-white">
                Savings Goals
              </h2>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                Progress toward your personal targets
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('savings')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A36A] hover:text-emerald-700 dark:hover:text-emerald-300 whitespace-nowrap"
            >
              <span>View Goals</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {goalMetrics.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-[#64748B] dark:text-slate-400">
                No savings goals created yet.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('savings')}
                className="mt-3 text-xs font-semibold text-[#16A36A] hover:underline"
              >
                Set your first savings goal
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {goalMetrics.slice(0, 4).map((m) => (
                <div key={m.goal.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <div className="flex items-center gap-2 min-w-0">
                      <Target className="w-4 h-4 text-[#16A36A] shrink-0" />
                      <span className="font-medium text-[#1E293B] dark:text-slate-100 truncate">
                        {m.goal.name}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-[#16A36A] dark:text-emerald-400 tabular-nums shrink-0">
                      {Math.round(m.percentage)}%
                    </span>
                  </div>

                  <div className="h-2 rounded-full bg-[#E8F7EF] dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#16A36A] transition-all duration-300"
                      style={{ width: `${Math.min(100, m.percentage)}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                    <span>
                      {formatCurrency(m.goal.currentAmount, settings.currency)} saved of{' '}
                      {formatCurrency(m.goal.targetAmount, settings.currency)}
                    </span>
                    <span>
                      {m.isCompleted
                        ? 'Target reached'
                        : `${formatCurrency(m.remaining, settings.currency)} to go`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
