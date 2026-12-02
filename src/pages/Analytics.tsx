import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Plus,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFinance } from '../context/FinanceContext';
import {
  buildAnalyticsTrendSeries,
  buildDailyExpensesForMonth,
  calculateCategoryDistribution,
  calculateMonthlySpendingStats,
  filterTransactionsByMonth,
  TrendRangeOption,
} from '../utils/calculations';
import { formatCompactCurrency, formatCurrency } from '../utils/currency';
import {
  formatDisplayDate,
  getCurrentMonthYear,
  getMonthYearLabel,
  shiftMonth,
} from '../utils/dateUtils';
import { CategoryIcon } from '../utils/categoryIcons';
import { EmptyState } from '../components/common/EmptyState';
import { PeriodReports } from '../components/analytics/PeriodReports';

interface AnalyticsProps {
  onOpenAddTransaction: () => void;
}

type AnalyticsTab = 'charts' | 'reports';

export const Analytics: React.FC<AnalyticsProps> = ({ onOpenAddTransaction }) => {
  const { transactions, categories, settings } = useFinance();

  const [activeTab, setActiveTab] = useState<AnalyticsTab>('charts');
  const currentMY = getCurrentMonthYear();
  const [selectedMonth, setSelectedMonth] = useState(currentMY.month);
  const [selectedYear, setSelectedYear] = useState(currentMY.year);
  const [trendRange, setTrendRange] = useState<TrendRangeOption>('last_6_months');

  const isDark = settings.theme === 'dark';
  const gridColor = isDark ? '#1E293B' : '#E2E8F0';
  const axisColor = isDark ? '#94A3B8' : '#64748B';

  const expenseTransactions = useMemo(
    () => transactions.filter((t) => t.type === 'expense'),
    [transactions]
  );

  const monthExpenses = useMemo(
    () => filterTransactionsByMonth(expenseTransactions, selectedMonth, selectedYear),
    [expenseTransactions, selectedMonth, selectedYear]
  );

  const stats = useMemo(
    () =>
      calculateMonthlySpendingStats(transactions, categories, selectedMonth, selectedYear),
    [transactions, categories, selectedMonth, selectedYear]
  );

  const categoryDistribution = useMemo(
    () => calculateCategoryDistribution(monthExpenses, categories),
    [monthExpenses, categories]
  );

  const trendSeries = useMemo(
    () => buildAnalyticsTrendSeries(transactions, trendRange),
    [transactions, trendRange]
  );

  const dailyMonthExpenses = useMemo(
    () => buildDailyExpensesForMonth(transactions, selectedMonth, selectedYear),
    [transactions, selectedMonth, selectedYear]
  );

  const handlePrevMonth = () => {
    const prev = shiftMonth(selectedMonth, selectedYear, -1);
    setSelectedMonth(prev.month);
    setSelectedYear(prev.year);
  };

  const handleNextMonth = () => {
    const next = shiftMonth(selectedMonth, selectedYear, 1);
    setSelectedMonth(next.month);
    setSelectedYear(next.year);
  };

  if (expenseTransactions.length === 0) {
    return (
      <EmptyState
        icon={<BarChart3 className="w-6 h-6" />}
        title="Not enough expense data for analytics"
        description="Once you log expense transactions, PENNYWISE automatically builds category breakdowns, spending trends, and daily, weekly, and monthly reports from your local records."
        action={
          <button
            type="button"
            onClick={onOpenAddTransaction}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-[#16A36A] hover:bg-emerald-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add First Expense</span>
          </button>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          className="inline-flex items-center p-1 rounded-lg bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 self-start"
          role="tablist"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'charts'}
            onClick={() => setActiveTab('charts')}
            className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'charts'
                ? 'bg-[#14213D] dark:bg-[#16A36A] text-white'
                : 'text-[#64748B] dark:text-slate-400 hover:text-[#1E293B] dark:hover:text-slate-200'
            }`}
          >
            Charts &amp; Statistics
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'reports'}
            onClick={() => setActiveTab('reports')}
            className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'reports'
                ? 'bg-[#14213D] dark:bg-[#16A36A] text-white'
                : 'text-[#64748B] dark:text-slate-400 hover:text-[#1E293B] dark:hover:text-slate-200'
            }`}
          >
            Daily, Weekly &amp; Monthly Reports
          </button>
        </div>

        {activeTab === 'charts' && (
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Previous month"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-[#111827] text-[#1E293B] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="px-3.5 h-9 flex items-center rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-[#111827] text-xs sm:text-sm font-semibold text-[#14213D] dark:text-slate-100 whitespace-nowrap">
              {getMonthYearLabel(selectedMonth, selectedYear)}
            </div>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Next month"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-[#111827] text-[#1E293B] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {activeTab === 'reports' ? (
        <PeriodReports />
      ) : (
        <div className="space-y-6">
          {/* 6 Spending Statistics Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" aria-label="Spending statistics">
            <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5">
              <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                Total Expenses ({getMonthYearLabel(selectedMonth, selectedYear)})
              </p>
              <p className="text-2xl font-bold text-[#14213D] dark:text-white tabular-nums mt-1.5">
                {formatCurrency(stats.totalExpenses, settings.currency)}
              </p>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 tabular-nums">
                {stats.transactionCount} expense{' '}
                {stats.transactionCount === 1 ? 'transaction' : 'transactions'}
              </p>
            </div>

            <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5">
              <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                Average Daily Spending
              </p>
              <p className="text-2xl font-bold text-[#14213D] dark:text-white tabular-nums mt-1.5">
                {formatCurrency(stats.averageDailySpending, settings.currency)}
              </p>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
                Per day in selected month
              </p>
            </div>

            <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5">
              <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                Monthly Spending Change
              </p>
              <div className="mt-1.5 flex items-center gap-2">
                {stats.monthlyChangePercent === null ? (
                  <p className="text-2xl font-bold text-[#64748B] dark:text-slate-400 tabular-nums">
                    —
                  </p>
                ) : (
                  <>
                    <p
                      className={`text-2xl font-bold tabular-nums ${
                        stats.monthlyChangePercent > 0
                          ? 'text-[#EF4444] dark:text-red-400'
                          : 'text-[#16A36A] dark:text-emerald-400'
                      }`}
                    >
                      {stats.monthlyChangePercent > 0 ? '+' : ''}
                      {stats.monthlyChangePercent.toFixed(1)}%
                    </p>
                    {stats.monthlyChangePercent > 0 ? (
                      <TrendingUp className="w-5 h-5 text-[#EF4444]" />
                    ) : (
                      <TrendingDown className="w-5 h-5 text-[#16A36A]" />
                    )}
                  </>
                )}
              </div>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 tabular-nums">
                {stats.previousMonthExpenses > 0
                  ? `Prev. month: ${formatCurrency(stats.previousMonthExpenses, settings.currency)}`
                  : 'No prior month data to compare'}
              </p>
            </div>

            <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5">
              <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                Highest Single Expense
              </p>
              <p className="text-xl font-bold text-[#14213D] dark:text-white tabular-nums mt-1.5">
                {stats.highestExpense
                  ? formatCurrency(stats.highestExpense.amount, settings.currency)
                  : formatCurrency(0, settings.currency)}
              </p>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 truncate">
                {stats.highestExpense
                  ? `${stats.highestExpense.title} · ${formatDisplayDate(stats.highestExpense.date)}`
                  : 'No expenses this month'}
              </p>
            </div>

            <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5">
              <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                Most Expensive Category
              </p>
              <p className="text-xl font-bold text-[#14213D] dark:text-white mt-1.5 truncate">
                {stats.mostExpensiveCategory ? stats.mostExpensiveCategory.name : '—'}
              </p>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 tabular-nums">
                {stats.mostExpensiveCategory
                  ? `${formatCurrency(stats.mostExpensiveCategory.amount, settings.currency)} (${stats.mostExpensiveCategory.percentage.toFixed(1)}%)`
                  : 'No category spending this month'}
              </p>
            </div>

            <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5">
              <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                Number of Transactions
              </p>
              <p className="text-2xl font-bold text-[#14213D] dark:text-white tabular-nums mt-1.5">
                {stats.transactionCount}
              </p>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 tabular-nums">
                Across {categoryDistribution.length} expense{' '}
                {categoryDistribution.length === 1 ? 'category' : 'categories'}
              </p>
            </div>
          </section>

          {/* Row 1: Expense Distribution Donut + Monthly Expense Trend */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* A. Expense Distribution Donut Chart */}
            <section className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5 sm:p-6">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-[#14213D] dark:text-white">
                  Expense Distribution
                </h2>
                <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                  Category share for {getMonthYearLabel(selectedMonth, selectedYear)}
                </p>
              </div>

              {categoryDistribution.length === 0 ? (
                <div className="h-64 flex items-center justify-center text-sm text-[#64748B] dark:text-slate-400">
                  No expenses logged in {getMonthYearLabel(selectedMonth, selectedYear)}.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={categoryDistribution}
                          dataKey="amount"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={56}
                          outerRadius={88}
                          paddingAngle={2}
                        >
                          {categoryDistribution.map((entry) => (
                            <Cell key={entry.categoryId} fill={entry.color} stroke="none" />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(val) => formatCurrency(Number(val), settings.currency)}
                          contentStyle={{
                            backgroundColor: isDark ? '#162033' : '#FFFFFF',
                            borderColor: isDark ? '#334155' : '#E2E8F0',
                            borderRadius: '8px',
                            fontSize: '12px',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Interactive Legend */}
                  <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                    {categoryDistribution.map((cat) => (
                      <div
                        key={cat.categoryId}
                        className="flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="h-2.5 w-2.5 rounded-sm shrink-0"
                            style={{ backgroundColor: cat.color }}
                          />
                          <CategoryIcon name={cat.icon} className="w-3.5 h-3.5 shrink-0" color={cat.color} />
                          <span className="font-medium text-[#1E293B] dark:text-slate-200 truncate">
                            {cat.name}
                          </span>
                        </div>
                        <div className="text-right tabular-nums shrink-0">
                          <span className="font-semibold text-[#14213D] dark:text-white">
                            {formatCurrency(cat.amount, settings.currency)}
                          </span>
                          <span className="text-[#64748B] dark:text-slate-400 ml-1.5">
                            {cat.percentage.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* B. Monthly Expense Trend */}
            <section className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-base font-semibold text-[#14213D] dark:text-white">
                    Expense Trend
                  </h2>
                  <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                    Track spending trajectory over time
                  </p>
                </div>

                <select
                  aria-label="Select expense trend range"
                  value={trendRange}
                  onChange={(e) => setTrendRange(e.target.value as TrendRangeOption)}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#14213D] dark:text-slate-100 focus:outline-none focus:border-[#16A36A] self-start sm:self-auto"
                >
                  <option value="current_month">Current Month</option>
                  <option value="previous_month">Previous Month</option>
                  <option value="last_3_months">Last 3 Months</option>
                  <option value="last_6_months">Last 6 Months</option>
                </select>
              </div>

              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendSeries} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="analyticsTrendFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#14213D" stopOpacity={isDark ? 0.35 : 0.18} />
                        <stop offset="95%" stopColor="#14213D" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: axisColor }}
                      axisLine={false}
                      tickLine={false}
                      minTickGap={18}
                    />
                    <YAxis
                      tickFormatter={(v) => formatCompactCurrency(Number(v), settings.currency)}
                      tick={{ fontSize: 11, fill: axisColor }}
                      axisLine={false}
                      tickLine={false}
                      width={54}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload || payload.length === 0) return null;
                        const pt = payload[0].payload as { fullLabel: string; amount: number };
                        return (
                          <div className="rounded-lg bg-white dark:bg-[#162033] border border-[#E2E8F0] dark:border-slate-700 px-3 py-2 shadow-lg">
                            <p className="text-xs text-[#64748B] dark:text-slate-400">
                              {pt.fullLabel}
                            </p>
                            <p className="text-sm font-bold text-[#14213D] dark:text-white tabular-nums mt-0.5">
                              {formatCurrency(pt.amount, settings.currency)}
                            </p>
                          </div>
                        );
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="amount"
                      stroke={isDark ? '#38BDF8' : '#14213D'}
                      strokeWidth={2.2}
                      fill="url(#analyticsTrendFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>

          {/* Row 2: Category-Wise Expense Bar Chart + Daily Expense Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* C. Category-Wise Expense Chart */}
            <section className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5 sm:p-6">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-[#14213D] dark:text-white">
                  Category-Wise Comparison
                </h2>
                <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                  Comparing total spending per category in {getMonthYearLabel(selectedMonth, selectedYear)}
                </p>
              </div>

              {categoryDistribution.length === 0 ? (
                <div className="h-64 flex items-center justify-center text-sm text-[#64748B] dark:text-slate-400">
                  No category spending recorded for this month.
                </div>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={categoryDistribution}
                      layout="vertical"
                      margin={{ top: 4, right: 18, left: 8, bottom: 4 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={gridColor} />
                      <XAxis
                        type="number"
                        tickFormatter={(v) => formatCompactCurrency(Number(v), settings.currency)}
                        tick={{ fontSize: 11, fill: axisColor }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        tick={{ fontSize: 11, fill: axisColor }}
                        axisLine={false}
                        tickLine={false}
                        width={108}
                      />
                      <Tooltip
                        formatter={(val) => formatCurrency(Number(val), settings.currency)}
                        contentStyle={{
                          backgroundColor: isDark ? '#162033' : '#FFFFFF',
                          borderColor: isDark ? '#334155' : '#E2E8F0',
                          borderRadius: '8px',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="amount" radius={[0, 6, 6, 0]} maxBarSize={22}>
                        {categoryDistribution.map((entry) => (
                          <Cell key={entry.categoryId} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </section>

            {/* D. Daily Expense Chart */}
            <section className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5 sm:p-6">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-[#14213D] dark:text-white">
                  Daily Expenses
                </h2>
                <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                  Day-by-day spending throughout {getMonthYearLabel(selectedMonth, selectedYear)}
                </p>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={dailyMonthExpenses}
                    margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: axisColor }}
                      axisLine={false}
                      tickLine={false}
                      interval={2}
                    />
                    <YAxis
                      tickFormatter={(v) => formatCompactCurrency(Number(v), settings.currency)}
                      tick={{ fontSize: 11, fill: axisColor }}
                      axisLine={false}
                      tickLine={false}
                      width={54}
                    />
                    <Tooltip
                      labelFormatter={(day) =>
                        `Day ${day}, ${getMonthYearLabel(selectedMonth, selectedYear)}`
                      }
                      formatter={(val) => formatCurrency(Number(val), settings.currency)}
                      contentStyle={{
                        backgroundColor: isDark ? '#162033' : '#FFFFFF',
                        borderColor: isDark ? '#334155' : '#E2E8F0',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="amount" fill="#16A36A" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
};
