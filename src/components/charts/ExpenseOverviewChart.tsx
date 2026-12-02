import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFinance } from '../../context/FinanceContext';
import { buildExpenseTrendSeries } from '../../utils/calculations';
import { formatCompactCurrency, formatCurrency } from '../../utils/currency';

type OverviewPeriod = 'daily' | 'weekly' | 'monthly';

export const ExpenseOverviewChart: React.FC = () => {
  const { transactions, settings } = useFinance();
  const [period, setPeriod] = useState<OverviewPeriod>('daily');

  const data = useMemo(
    () => buildExpenseTrendSeries(transactions, period),
    [transactions, period]
  );

  const totalInRange = useMemo(
    () => data.reduce((sum, item) => sum + item.amount, 0),
    [data]
  );

  const isDark = settings.theme === 'dark';
  const gridColor = isDark ? '#1E293B' : '#E2E8F0';
  const axisColor = isDark ? '#94A3B8' : '#64748B';

  const periodDescriptions: Record<OverviewPeriod, string> = {
    daily: 'Last 14 days spending',
    weekly: 'Last 8 weeks spending',
    monthly: 'Last 6 months spending',
  };

  return (
    <section className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
        <div>
          <h2 className="text-base font-semibold text-[#14213D] dark:text-white">
            Expense Overview
          </h2>
          <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5 tabular-nums">
            {periodDescriptions[period]} · Total:{' '}
            <span className="font-semibold text-[#1E293B] dark:text-slate-200">
              {formatCurrency(totalInRange, settings.currency)}
            </span>
          </p>
        </div>

        <div
          className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 self-start sm:self-auto"
          role="tablist"
          aria-label="Expense chart period"
        >
          {(['daily', 'weekly', 'monthly'] as OverviewPeriod[]).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={period === tab}
              onClick={() => setPeriod(tab)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold capitalize transition-colors whitespace-nowrap shrink-0 ${
                period === tab
                  ? 'bg-white dark:bg-[#162033] text-[#14213D] dark:text-white shadow-sm'
                  : 'text-[#64748B] dark:text-slate-400 hover:text-[#1E293B] dark:hover:text-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {totalInRange === 0 ? (
        <div className="h-64 flex flex-col items-center justify-center text-center px-4">
          <p className="text-sm font-medium text-[#1E293B] dark:text-slate-200">
            No expenses recorded for this period
          </p>
          <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
            Add expense transactions to visualize your spending trend over time.
          </p>
        </div>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="pennywiseExpenseFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#16A36A" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#16A36A" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: axisColor }}
                axisLine={false}
                tickLine={false}
                dy={8}
                minTickGap={16}
              />
              <YAxis
                tickFormatter={(val) => formatCompactCurrency(Number(val), settings.currency)}
                tick={{ fontSize: 11, fill: axisColor }}
                axisLine={false}
                tickLine={false}
                width={56}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload || payload.length === 0) return null;
                  const point = payload[0].payload as {
                    fullLabel: string;
                    amount: number;
                  };
                  return (
                    <div className="rounded-lg bg-white dark:bg-[#162033] border border-[#E2E8F0] dark:border-slate-700 px-3 py-2 shadow-lg">
                      <p className="text-xs text-[#64748B] dark:text-slate-400">
                        {point.fullLabel}
                      </p>
                      <p className="text-sm font-bold text-[#14213D] dark:text-white tabular-nums mt-0.5">
                        {formatCurrency(point.amount, settings.currency)}
                      </p>
                    </div>
                  );
                }}
              />
              <Area
                type="monotone"
                dataKey="amount"
                stroke="#16A36A"
                strokeWidth={2.25}
                fillOpacity={1}
                fill="url(#pennywiseExpenseFill)"
                activeDot={{ r: 5, fill: '#16A36A', stroke: '#FFFFFF', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
};
