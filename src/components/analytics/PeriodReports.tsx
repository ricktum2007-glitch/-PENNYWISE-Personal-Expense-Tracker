import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFinance } from '../../context/FinanceContext';
import {
  buildDailyExpensesForMonth,
  calculateBudgetsWithMetrics,
  calculateCategoryDistribution,
  calculateSavingsGoalMetrics,
  filterTransactionsByMonth,
} from '../../utils/calculations';
import { formatCompactCurrency, formatCurrency, roundMoney } from '../../utils/currency';
import {
  formatDisplayDate,
  formatShortDate,
  getCurrentMonthYear,
  getLocalDateString,
  getMonthYearLabel,
  getWeekRange,
  shiftDateByDays,
  shiftMonth,
} from '../../utils/dateUtils';
import { CategoryIcon } from '../../utils/categoryIcons';

type ReportPeriod = 'daily' | 'weekly' | 'monthly';

export const PeriodReports: React.FC = () => {
  const { transactions, budgets, goals, categories, settings } = useFinance();
  const [period, setPeriod] = useState<ReportPeriod>('daily');

  const todayStr = getLocalDateString();
  const currentMY = getCurrentMonthYear();

  const [selectedDay, setSelectedDay] = useState(todayStr);
  const [weekAnchor, setWeekAnchor] = useState(todayStr);
  const [selectedMonth, setSelectedMonth] = useState(currentMY.month);
  const [selectedYear, setSelectedYear] = useState(currentMY.year);

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  const isDark = settings.theme === 'dark';
  const gridColor = isDark ? '#1E293B' : '#E2E8F0';
  const axisColor = isDark ? '#94A3B8' : '#64748B';

  // DAILY REPORT DATA
  const dailyData = useMemo(() => {
    const dayTx = transactions
      .filter((t) => t.date === selectedDay)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const dayExpenses = dayTx.filter((t) => t.type === 'expense');
    const totalExpenses = roundMoney(dayExpenses.reduce((s, t) => s + t.amount, 0));
    const totalIncome = roundMoney(
      dayTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)
    );
    const categoryBreakdown = calculateCategoryDistribution(dayExpenses, categories);
    return { dayTx, dayExpenses, totalExpenses, totalIncome, categoryBreakdown };
  }, [transactions, selectedDay, categories]);

  // WEEKLY REPORT DATA
  const weeklyData = useMemo(() => {
    const range = getWeekRange(weekAnchor);
    const weekExpenses = transactions.filter(
      (t) => t.type === 'expense' && t.date >= range.startDate && t.date <= range.endDate
    );
    const totalExpenses = roundMoney(weekExpenses.reduce((s, t) => s + t.amount, 0));
    const averageDaily = roundMoney(totalExpenses / 7);

    const dailySeries = range.days.map((d) => {
      const amount = roundMoney(
        weekExpenses.filter((t) => t.date === d.date).reduce((s, t) => s + t.amount, 0)
      );
      return {
        ...d,
        amount,
      };
    });

    let highestDay = dailySeries[0];
    for (const d of dailySeries) {
      if (d.amount > highestDay.amount) highestDay = d;
    }

    const categoryBreakdown = calculateCategoryDistribution(weekExpenses, categories);

    return {
      range,
      totalExpenses,
      averageDaily,
      highestDay: highestDay && highestDay.amount > 0 ? highestDay : null,
      dailySeries,
      categoryBreakdown,
      count: weekExpenses.length,
    };
  }, [transactions, weekAnchor, categories]);

  // MONTHLY REPORT DATA
  const monthlyData = useMemo(() => {
    const monthTx = filterTransactionsByMonth(transactions, selectedMonth, selectedYear);
    const monthExpenses = monthTx.filter((t) => t.type === 'expense');
    const totalExpenses = roundMoney(monthExpenses.reduce((s, t) => s + t.amount, 0));
    const totalIncome = roundMoney(
      monthTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)
    );
    const categoryBreakdown = calculateCategoryDistribution(monthExpenses, categories);
    const budgetMetrics = calculateBudgetsWithMetrics(
      budgets,
      transactions,
      categories,
      selectedMonth,
      selectedYear
    );
    const dailyTrend = buildDailyExpensesForMonth(transactions, selectedMonth, selectedYear);
    const goalMetrics = calculateSavingsGoalMetrics(goals);
    const totalSaved = roundMoney(goals.reduce((s, g) => s + g.currentAmount, 0));
    const totalTarget = roundMoney(goals.reduce((s, g) => s + g.targetAmount, 0));

    return {
      totalExpenses,
      totalIncome,
      categoryBreakdown,
      budgetMetrics,
      dailyTrend,
      goalMetrics,
      totalSaved,
      totalTarget,
      count: monthExpenses.length,
    };
  }, [transactions, budgets, goals, categories, selectedMonth, selectedYear]);

  const handleNavigatePrev = () => {
    if (period === 'daily') {
      setSelectedDay((d) => shiftDateByDays(d, -1));
    } else if (period === 'weekly') {
      setWeekAnchor((d) => shiftDateByDays(d, -7));
    } else {
      const prev = shiftMonth(selectedMonth, selectedYear, -1);
      setSelectedMonth(prev.month);
      setSelectedYear(prev.year);
    }
  };

  const handleNavigateNext = () => {
    if (period === 'daily') {
      setSelectedDay((d) => shiftDateByDays(d, 1));
    } else if (period === 'weekly') {
      setWeekAnchor((d) => shiftDateByDays(d, 7));
    } else {
      const next = shiftMonth(selectedMonth, selectedYear, 1);
      setSelectedMonth(next.month);
      setSelectedYear(next.year);
    }
  };

  const handleResetCurrent = () => {
    if (period === 'daily') {
      setSelectedDay(todayStr);
    } else if (period === 'weekly') {
      setWeekAnchor(todayStr);
    } else {
      setSelectedMonth(currentMY.month);
      setSelectedYear(currentMY.year);
    }
  };

  const currentPeriodLabel =
    period === 'daily'
      ? selectedDay === todayStr
        ? `Today · ${formatDisplayDate(selectedDay)}`
        : formatDisplayDate(selectedDay)
      : period === 'weekly'
        ? `${formatShortDate(weeklyData.range.startDate)} – ${formatDisplayDate(weeklyData.range.endDate)}`
        : getMonthYearLabel(selectedMonth, selectedYear);

  return (
    <div className="space-y-6">
      {/* Period Type & Date Navigator Toolbar */}
      <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 self-start">
          {(['daily', 'weekly', 'monthly'] as ReportPeriod[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setPeriod(tab)}
              className={`px-4 py-1.5 rounded-md text-xs font-semibold capitalize transition-colors whitespace-nowrap shrink-0 ${
                period === tab
                  ? 'bg-white dark:bg-[#162033] text-[#14213D] dark:text-white shadow-sm'
                  : 'text-[#64748B] dark:text-slate-400 hover:text-[#1E293B] dark:hover:text-slate-200'
              }`}
            >
              {tab} Report
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            type="button"
            onClick={handleNavigatePrev}
            aria-label="Previous period"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] dark:border-slate-700 text-[#1E293B] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 px-3.5 h-9 rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900 text-xs sm:text-sm font-semibold text-[#14213D] dark:text-slate-100 tabular-nums whitespace-nowrap">
            <Calendar className="w-3.5 h-3.5 text-[#64748B] dark:text-slate-400 shrink-0" />
            <span>{currentPeriodLabel}</span>
          </div>

          <button
            type="button"
            onClick={handleNavigateNext}
            aria-label="Next period"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] dark:border-slate-700 text-[#1E293B] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleResetCurrent}
            className="px-3 h-9 rounded-lg text-xs font-semibold text-[#16A36A] hover:bg-[#E8F7EF] dark:hover:bg-emerald-500/15 transition-colors whitespace-nowrap shrink-0"
          >
            Current
          </button>
        </div>
      </div>

      {/* DAILY REPORT VIEW */}
      {period === 'daily' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5">
              <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                Total Expenses
              </p>
              <p className="text-2xl font-bold text-[#14213D] dark:text-white tabular-nums mt-1.5">
                {formatCurrency(dailyData.totalExpenses, settings.currency)}
              </p>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 tabular-nums">
                {dailyData.dayExpenses.length} expense{' '}
                {dailyData.dayExpenses.length === 1 ? 'entry' : 'entries'}
              </p>
            </div>
            <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5">
              <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                Income Recorded
              </p>
              <p className="text-2xl font-bold text-[#16A36A] dark:text-emerald-400 tabular-nums mt-1.5">
                {formatCurrency(dailyData.totalIncome, settings.currency)}
              </p>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
                Same day inflows
              </p>
            </div>
            <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5">
              <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                Active Expense Categories
              </p>
              <p className="text-2xl font-bold text-[#14213D] dark:text-white tabular-nums mt-1.5">
                {dailyData.categoryBreakdown.length}
              </p>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 truncate">
                {dailyData.categoryBreakdown[0]
                  ? `Top: ${dailyData.categoryBreakdown[0].name}`
                  : 'No categories yet'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Daily Spending Chart by Category */}
            <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5">
              <h3 className="text-sm font-semibold text-[#14213D] dark:text-white mb-4">
                Category Breakdown
              </h3>
              {dailyData.categoryBreakdown.length === 0 ? (
                <div className="h-56 flex items-center justify-center text-sm text-[#64748B] dark:text-slate-400">
                  No expenses logged on {formatDisplayDate(selectedDay)}.
                </div>
              ) : (
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={dailyData.categoryBreakdown}
                      margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 11, fill: axisColor }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tickFormatter={(v) => formatCompactCurrency(Number(v), settings.currency)}
                        tick={{ fontSize: 11, fill: axisColor }}
                        axisLine={false}
                        tickLine={false}
                        width={54}
                      />
                      <Tooltip
                        formatter={(value) => formatCurrency(Number(value), settings.currency)}
                        contentStyle={{
                          backgroundColor: isDark ? '#162033' : '#FFFFFF',
                          borderColor: isDark ? '#334155' : '#E2E8F0',
                          borderRadius: '8px',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="amount" radius={[6, 6, 0, 0]} maxBarSize={44}>
                        {dailyData.categoryBreakdown.map((entry) => (
                          <Cell key={entry.categoryId} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Day's Transactions */}
            <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5">
              <h3 className="text-sm font-semibold text-[#14213D] dark:text-white mb-4">
                Transactions on {formatDisplayDate(selectedDay)}
              </h3>
              {dailyData.dayTx.length === 0 ? (
                <div className="h-56 flex items-center justify-center text-sm text-[#64748B] dark:text-slate-400">
                  No transactions recorded for this date.
                </div>
              ) : (
                <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800 max-h-64 overflow-y-auto">
                  {dailyData.dayTx.map((tx) => {
                    const cat = categoryMap.get(tx.categoryId);
                    return (
                      <div key={tx.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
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
                            <p className="text-xs text-[#64748B] dark:text-slate-400">
                              {cat?.name || 'Other'} · {tx.type === 'income' ? 'Income' : 'Expense'}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`text-sm font-semibold tabular-nums shrink-0 ${
                            tx.type === 'income'
                              ? 'text-[#16A36A] dark:text-emerald-400'
                              : 'text-[#1E293B] dark:text-slate-100'
                          }`}
                        >
                          {tx.type === 'income' ? '+' : '-'}
                          {formatCurrency(tx.amount, settings.currency)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* WEEKLY REPORT VIEW */}
      {period === 'weekly' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5">
              <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                Total Weekly Expenses
              </p>
              <p className="text-2xl font-bold text-[#14213D] dark:text-white tabular-nums mt-1.5">
                {formatCurrency(weeklyData.totalExpenses, settings.currency)}
              </p>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 tabular-nums">
                {weeklyData.count} expense transactions
              </p>
            </div>
            <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5">
              <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                Average Daily Expense
              </p>
              <p className="text-2xl font-bold text-[#14213D] dark:text-white tabular-nums mt-1.5">
                {formatCurrency(weeklyData.averageDaily, settings.currency)}
              </p>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
                Across 7 days (Mon–Sun)
              </p>
            </div>
            <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5">
              <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                Highest Spending Day
              </p>
              <p className="text-2xl font-bold text-[#14213D] dark:text-white tabular-nums mt-1.5">
                {weeklyData.highestDay
                  ? formatCurrency(weeklyData.highestDay.amount, settings.currency)
                  : formatCurrency(0, settings.currency)}
              </p>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
                {weeklyData.highestDay
                  ? formatDisplayDate(weeklyData.highestDay.date)
                  : 'No expenses this week'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5">
              <h3 className="text-sm font-semibold text-[#14213D] dark:text-white mb-4">
                Daily Spending Breakdown
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={weeklyData.dailySeries}
                    margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: axisColor }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={(v) => formatCompactCurrency(Number(v), settings.currency)}
                      tick={{ fontSize: 11, fill: axisColor }}
                      axisLine={false}
                      tickLine={false}
                      width={54}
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
                    <Bar dataKey="amount" fill="#14213D" radius={[6, 6, 0, 0]} maxBarSize={40}>
                      {weeklyData.dailySeries.map((day) => (
                        <Cell
                          key={day.date}
                          fill={
                            weeklyData.highestDay && day.date === weeklyData.highestDay.date
                              ? '#16A36A'
                              : isDark
                                ? '#3B82F6'
                                : '#14213D'
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5">
              <h3 className="text-sm font-semibold text-[#14213D] dark:text-white mb-4">
                Weekly Category Split
              </h3>
              {weeklyData.categoryBreakdown.length === 0 ? (
                <div className="h-56 flex items-center justify-center text-sm text-[#64748B] dark:text-slate-400">
                  No expenses logged this week.
                </div>
              ) : (
                <div className="space-y-3.5">
                  {weeklyData.categoryBreakdown.map((item) => (
                    <div key={item.categoryId}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-medium text-[#1E293B] dark:text-slate-200 truncate">
                          {item.name}
                        </span>
                        <span className="font-semibold tabular-nums text-[#14213D] dark:text-white">
                          {formatCurrency(item.amount, settings.currency)} ({Math.round(item.percentage)}%)
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min(100, item.percentage)}%`,
                            backgroundColor: item.color,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MONTHLY REPORT VIEW */}
      {period === 'monthly' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5">
              <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                Monthly Expenses
              </p>
              <p className="text-2xl font-bold text-[#14213D] dark:text-white tabular-nums mt-1.5">
                {formatCurrency(monthlyData.totalExpenses, settings.currency)}
              </p>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 tabular-nums">
                {monthlyData.count} expenses
              </p>
            </div>
            <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5">
              <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                Monthly Income
              </p>
              <p className="text-2xl font-bold text-[#16A36A] dark:text-emerald-400 tabular-nums mt-1.5">
                {formatCurrency(monthlyData.totalIncome, settings.currency)}
              </p>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 tabular-nums">
                Net: {formatCurrency(monthlyData.totalIncome - monthlyData.totalExpenses, settings.currency)}
              </p>
            </div>
            <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5">
              <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                Active Budgets
              </p>
              <p className="text-2xl font-bold text-[#14213D] dark:text-white tabular-nums mt-1.5">
                {monthlyData.budgetMetrics.length}
              </p>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 tabular-nums">
                {monthlyData.budgetMetrics.filter((b) => b.status !== 'safe').length} at or above 70%
              </p>
            </div>
            <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5">
              <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                Savings Progress
              </p>
              <p className="text-2xl font-bold text-[#16A36A] dark:text-emerald-400 tabular-nums mt-1.5">
                {formatCurrency(monthlyData.totalSaved, settings.currency)}
              </p>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 tabular-nums">
                of {formatCurrency(monthlyData.totalTarget, settings.currency)} target
              </p>
            </div>
          </div>

          {/* Monthly Daily Trend Chart */}
          <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5">
            <h3 className="text-sm font-semibold text-[#14213D] dark:text-white mb-4">
              Daily Spending Trend · {getMonthYearLabel(selectedMonth, selectedYear)}
            </h3>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData.dailyTrend} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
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
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Monthly Category Distribution */}
            <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5">
              <h3 className="text-sm font-semibold text-[#14213D] dark:text-white mb-4">
                Category Distribution
              </h3>
              {monthlyData.categoryBreakdown.length === 0 ? (
                <p className="text-sm text-[#64748B] dark:text-slate-400 py-8 text-center">
                  No expenses recorded for {getMonthYearLabel(selectedMonth, selectedYear)}.
                </p>
              ) : (
                <div className="space-y-3.5">
                  {monthlyData.categoryBreakdown.map((item) => (
                    <div key={item.categoryId}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="inline-flex items-center gap-2 font-medium text-[#1E293B] dark:text-slate-200">
                          <CategoryIcon name={item.icon} className="w-3.5 h-3.5" color={item.color} />
                          <span>{item.name}</span>
                        </span>
                        <span className="font-semibold tabular-nums text-[#14213D] dark:text-white">
                          {formatCurrency(item.amount, settings.currency)} · {item.percentage.toFixed(1)}%
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min(100, item.percentage)}%`,
                            backgroundColor: item.color,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Monthly Budget Usage */}
            <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5">
              <h3 className="text-sm font-semibold text-[#14213D] dark:text-white mb-4">
                Budget Usage Summary
              </h3>
              {monthlyData.budgetMetrics.length === 0 ? (
                <p className="text-sm text-[#64748B] dark:text-slate-400 py-8 text-center">
                  No budgets configured for {getMonthYearLabel(selectedMonth, selectedYear)}.
                </p>
              ) : (
                <div className="space-y-4">
                  {monthlyData.budgetMetrics.map((b) => {
                    const barColor =
                      b.status === 'exceeded'
                        ? 'bg-[#EF4444]'
                        : b.status === 'critical'
                          ? 'bg-orange-600'
                          : b.status === 'warning'
                            ? 'bg-[#F59E0B]'
                            : 'bg-[#16A36A]';
                    return (
                      <div key={b.budget.id}>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-medium text-[#1E293B] dark:text-slate-200">
                            {b.budget.name}
                          </span>
                          <span className="font-semibold tabular-nums text-[#14213D] dark:text-white">
                            {formatCurrency(b.spent, settings.currency)} /{' '}
                            {formatCurrency(b.budget.amount, settings.currency)} ({Math.round(b.percentage)}%)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${barColor}`}
                            style={{ width: `${Math.min(100, b.percentage)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
