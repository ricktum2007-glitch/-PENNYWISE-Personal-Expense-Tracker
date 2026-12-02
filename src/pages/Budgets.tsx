import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit2,
  PieChart,
  Plus,
  Trash2,
} from 'lucide-react';
import { Budget } from '../types';
import { useFinance } from '../context/FinanceContext';
import { calculateBudgetsWithMetrics, safePercentage } from '../utils/calculations';
import { formatCurrency, roundMoney } from '../utils/currency';
import { getCurrentMonthYear, getMonthYearLabel, shiftMonth } from '../utils/dateUtils';
import { CategoryIcon } from '../utils/categoryIcons';
import { BudgetModal } from '../components/budgets/BudgetModal';
import { BudgetAlertBanner } from '../components/budgets/BudgetAlertBanner';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';

export const Budgets: React.FC = () => {
  const { budgets, transactions, categories, settings, deleteBudget } = useFinance();

  const currentMY = getCurrentMonthYear();
  const [selectedMonth, setSelectedMonth] = useState(currentMY.month);
  const [selectedYear, setSelectedYear] = useState(currentMY.year);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [deletingBudget, setDeletingBudget] = useState<Budget | null>(null);

  const monthBudgets = useMemo(
    () =>
      calculateBudgetsWithMetrics(
        budgets,
        transactions,
        categories,
        selectedMonth,
        selectedYear
      ),
    [budgets, transactions, categories, selectedMonth, selectedYear]
  );

  const alerts = useMemo(
    () => monthBudgets.filter((b) => b.status !== 'safe'),
    [monthBudgets]
  );

  const totals = useMemo(() => {
    const allocated = roundMoney(monthBudgets.reduce((s, b) => s + b.budget.amount, 0));
    const spent = roundMoney(monthBudgets.reduce((s, b) => s + b.spent, 0));
    const remaining = roundMoney(allocated - spent);
    const usagePercent = safePercentage(spent, allocated);
    return { allocated, spent, remaining, usagePercent };
  }, [monthBudgets]);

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

  const handleOpenCreate = () => {
    setEditingBudget(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (budget: Budget) => {
    setEditingBudget(budget);
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Month Navigator & Create Action */}
      <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Previous month"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] dark:border-slate-700 text-[#1E293B] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="px-4 h-9 flex items-center rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900 text-sm font-semibold text-[#14213D] dark:text-slate-100 whitespace-nowrap">
            {getMonthYearLabel(selectedMonth, selectedYear)}
          </div>
          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Next month"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] dark:border-slate-700 text-[#1E293B] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          {(selectedMonth !== currentMY.month || selectedYear !== currentMY.year) && (
            <button
              type="button"
              onClick={() => {
                setSelectedMonth(currentMY.month);
                setSelectedYear(currentMY.year);
              }}
              className="px-3 h-9 rounded-lg text-xs font-semibold text-[#16A36A] hover:bg-[#E8F7EF] dark:hover:bg-emerald-500/15 transition-colors whitespace-nowrap"
            >
              This Month
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-[#14213D] hover:bg-[#1e3159] dark:bg-[#16A36A] dark:hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Create Budget</span>
        </button>
      </div>

      {/* Intelligent Budget Warning System Alerts */}
      {alerts.length > 0 && (
        <BudgetAlertBanner
          alerts={alerts}
          currency={settings.currency}
          title={`Intelligent Budget Warnings · ${getMonthYearLabel(selectedMonth, selectedYear)}`}
        />
      )}

      {/* Monthly Budget Summary Cards */}
      {monthBudgets.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5">
            <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
              Total Allocated
            </p>
            <p className="text-2xl font-bold text-[#14213D] dark:text-white tabular-nums mt-1.5">
              {formatCurrency(totals.allocated, settings.currency)}
            </p>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 tabular-nums">
              {monthBudgets.length} active {monthBudgets.length === 1 ? 'budget' : 'budgets'}
            </p>
          </div>
          <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5">
            <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
              Spent on Budgeted Categories
            </p>
            <p className="text-2xl font-bold text-[#14213D] dark:text-white tabular-nums mt-1.5">
              {formatCurrency(totals.spent, settings.currency)}
            </p>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 tabular-nums">
              {Math.round(totals.usagePercent)}% of monthly limit
            </p>
          </div>
          <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5">
            <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
              {totals.remaining >= 0 ? 'Total Remaining' : 'Over Budget By'}
            </p>
            <p
              className={`text-2xl font-bold tabular-nums mt-1.5 ${
                totals.remaining < 0
                  ? 'text-[#EF4444] dark:text-red-400'
                  : 'text-[#16A36A] dark:text-emerald-400'
              }`}
            >
              {formatCurrency(Math.abs(totals.remaining), settings.currency)}
            </p>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
              Across tracked categories
            </p>
          </div>
          <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5">
            <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
              Budget Health
            </p>
            <p className="text-2xl font-bold text-[#14213D] dark:text-white tabular-nums mt-1.5">
              {alerts.length === 0 ? 'Healthy' : `${alerts.length} Alert${alerts.length > 1 ? 's' : ''}`}
            </p>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
              {alerts.length === 0
                ? 'All categories under 70%'
                : 'Categories at or above 70%'}
            </p>
          </div>
        </div>
      )}

      {/* Budget Cards Grid */}
      {monthBudgets.length === 0 ? (
        <EmptyState
          icon={<PieChart className="w-6 h-6" />}
          title={`No budgets for ${getMonthYearLabel(selectedMonth, selectedYear)}`}
          description="Set monthly spending caps by category to monitor progress and receive automatic 70%, 90%, and 100% spending alerts."
          action={
            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-[#16A36A] hover:bg-emerald-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Create Monthly Budget</span>
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {monthBudgets.map((item) => {
            const { budget, category, spent, remaining, percentage, status, warningMessage } = item;

            const barColor =
              status === 'exceeded'
                ? 'bg-[#EF4444]'
                : status === 'critical'
                  ? 'bg-orange-600'
                  : status === 'warning'
                    ? 'bg-[#F59E0B]'
                    : 'bg-[#16A36A]';

            const statusBadge = {
              safe: {
                icon: <CheckCircle2 className="w-3.5 h-3.5" />,
                label: 'Safe',
                classes: 'text-[#16A36A] dark:text-emerald-400',
              },
              warning: {
                icon: <AlertTriangle className="w-3.5 h-3.5" />,
                label: 'Warning · 70%+',
                classes: 'text-amber-700 dark:text-amber-400',
              },
              critical: {
                icon: <AlertTriangle className="w-3.5 h-3.5" />,
                label: 'Critical · 90%+',
                classes: 'text-orange-700 dark:text-orange-400',
              },
              exceeded: {
                icon: <AlertOctagon className="w-3.5 h-3.5" />,
                label: 'Exceeded',
                classes: 'text-[#DC2626] dark:text-red-400',
              },
            }[status];

            return (
              <article
                key={budget.id}
                className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5 flex flex-col justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                        style={{
                          backgroundColor: `${category?.color || '#64748B'}18`,
                          color: category?.color || '#64748B',
                        }}
                      >
                        <CategoryIcon name={category?.icon || 'Tag'} className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-base font-semibold text-[#14213D] dark:text-white truncate">
                          {budget.name}
                        </h3>
                        <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                          <span>{category?.name || 'Expense'}</span>
                          <span aria-hidden="true">·</span>
                          <span className={`inline-flex items-center gap-1 font-semibold ${statusBadge.classes}`}>
                            {statusBadge.icon}
                            <span>{statusBadge.label}</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(budget)}
                        aria-label={`Edit ${budget.name}`}
                        title="Edit budget"
                        className="p-1.5 rounded-lg text-[#64748B] hover:text-[#14213D] hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingBudget(budget)}
                        aria-label={`Delete ${budget.name}`}
                        title="Delete budget"
                        className="p-1.5 rounded-lg text-[#64748B] hover:text-[#EF4444] hover:bg-red-50 dark:text-slate-400 dark:hover:text-red-400 dark:hover:bg-red-500/10 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Numbers Row */}
                  <div className="mt-5 grid grid-cols-3 gap-3 text-left">
                    <div>
                      <p className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                        Allocated
                      </p>
                      <p className="text-sm font-bold text-[#14213D] dark:text-white tabular-nums mt-0.5">
                        {formatCurrency(budget.amount, settings.currency)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                        Spent
                      </p>
                      <p className="text-sm font-bold text-[#1E293B] dark:text-slate-100 tabular-nums mt-0.5">
                        {formatCurrency(spent, settings.currency)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                        {remaining >= 0 ? 'Remaining' : 'Overspent'}
                      </p>
                      <p
                        className={`text-sm font-bold tabular-nums mt-0.5 ${
                          remaining < 0
                            ? 'text-[#EF4444] dark:text-red-400'
                            : 'text-[#16A36A] dark:text-emerald-400'
                        }`}
                      >
                        {formatCurrency(Math.abs(remaining), settings.currency)}
                      </p>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs mb-1.5 tabular-nums">
                      <span className="text-[#64748B] dark:text-slate-400">Monthly utilization</span>
                      <span className={`font-semibold ${statusBadge.classes}`}>
                        {percentage.toFixed(1)}%
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                        style={{ width: `${Math.min(100, percentage)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Inline Threshold Warning */}
                {warningMessage && (
                  <div
                    className={`rounded-lg px-3.5 py-2.5 text-xs font-medium flex items-center gap-2 ${
                      status === 'exceeded'
                        ? 'bg-red-50 text-[#DC2626] dark:bg-red-950/35 dark:text-red-300'
                        : status === 'critical'
                          ? 'bg-orange-50 text-orange-800 dark:bg-orange-950/35 dark:text-orange-300'
                          : 'bg-amber-50 text-amber-800 dark:bg-amber-950/35 dark:text-amber-300'
                    }`}
                  >
                    {status === 'exceeded' ? (
                      <AlertOctagon className="w-4 h-4 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                    )}
                    <span>{warningMessage}</span>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <BudgetModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        editingBudget={editingBudget}
        defaultMonth={selectedMonth}
        defaultYear={selectedYear}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingBudget)}
        onClose={() => setDeletingBudget(null)}
        onConfirm={() => {
          if (deletingBudget) deleteBudget(deletingBudget.id);
        }}
        title="Delete Monthly Budget?"
        message={
          deletingBudget
            ? `Are you sure you want to delete "${deletingBudget.name}"? Your recorded transactions will not be affected.`
            : ''
        }
        confirmLabel="Delete Budget"
        variant="danger"
      />
    </div>
  );
};
