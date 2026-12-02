import React from 'react';
import { AlertOctagon, AlertTriangle, ArrowRight } from 'lucide-react';
import { BudgetWithMetrics, CurrencyCode } from '../../types';
import { formatCurrency } from '../../utils/currency';
import { CategoryIcon } from '../../utils/categoryIcons';

interface BudgetAlertBannerProps {
  alerts: BudgetWithMetrics[];
  currency: CurrencyCode;
  onManageBudgets?: () => void;
  title?: string;
}

export const BudgetAlertBanner: React.FC<BudgetAlertBannerProps> = ({
  alerts,
  currency,
  onManageBudgets,
  title = 'Budget Alerts',
}) => {
  if (alerts.length === 0) return null;

  // Sort highest severity first (exceeded -> critical -> warning)
  const sortedAlerts = [...alerts].sort((a, b) => b.percentage - a.percentage);

  return (
    <section
      aria-label="Active budget warnings"
      className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 overflow-hidden"
    >
      <div className="px-5 py-3.5 border-b border-[#E2E8F0] dark:border-slate-800 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0" />
          <h2 className="text-sm font-semibold text-[#14213D] dark:text-slate-100">
            {title}
          </h2>
          <span className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
            · {sortedAlerts.length} active {sortedAlerts.length === 1 ? 'alert' : 'alerts'}
          </span>
        </div>
        {onManageBudgets && (
          <button
            type="button"
            onClick={onManageBudgets}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A36A] hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors whitespace-nowrap shrink-0"
          >
            <span>Manage Budgets</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
        {sortedAlerts.map((item) => {
          const isExceeded = item.status === 'exceeded';
          const isCritical = item.status === 'critical';

          const rowSurface = isExceeded
            ? 'bg-red-50/70 dark:bg-red-950/25'
            : isCritical
              ? 'bg-orange-50/75 dark:bg-orange-950/25'
              : 'bg-amber-50/60 dark:bg-amber-950/20';

          const severityText = isExceeded
            ? 'text-[#DC2626] dark:text-red-400'
            : isCritical
              ? 'text-orange-700 dark:text-orange-400'
              : 'text-amber-700 dark:text-amber-400';

          const severityLabel = isExceeded
            ? 'Exceeded'
            : isCritical
              ? 'Critical (90%+)'
              : 'Approaching (70%+)';

          return (
            <div
              key={item.budget.id}
              className={`px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${rowSurface}`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className={`mt-0.5 shrink-0 ${severityText}`}>
                  {isExceeded ? (
                    <AlertOctagon className="w-4 h-4" />
                  ) : (
                    <AlertTriangle className="w-4 h-4" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#1E293B] dark:text-slate-100">
                      <CategoryIcon
                        name={item.category?.icon || 'Tag'}
                        className="w-3.5 h-3.5 shrink-0"
                        color={item.category?.color}
                      />
                      <span>{item.category?.name || item.budget.name}</span>
                    </span>
                    <span className="text-[#64748B] dark:text-slate-500" aria-hidden="true">
                      ·
                    </span>
                    <span className={`text-xs font-semibold ${severityText}`}>
                      {severityLabel}
                    </span>
                  </div>
                  <p className="text-xs text-[#1E293B] dark:text-slate-200 mt-0.5">
                    {item.warningMessage}
                  </p>
                </div>
              </div>

              <div className="sm:text-right shrink-0 pl-7 sm:pl-0">
                <div className={`text-sm font-bold tabular-nums ${severityText}`}>
                  {formatCurrency(item.spent, currency)}{' '}
                  <span className="font-normal text-[#64748B] dark:text-slate-400">
                    / {formatCurrency(item.budget.amount, currency)}
                  </span>
                </div>
                <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums mt-0.5">
                  {Math.round(item.percentage)}% used
                  {item.remaining < 0
                    ? ` · Over by ${formatCurrency(Math.abs(item.remaining), currency)}`
                    : ` · ${formatCurrency(item.remaining, currency)} left`}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
