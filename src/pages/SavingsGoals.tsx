import React, { useMemo, useState } from 'react';
import {
  ArrowDownCircle,
  ArrowUpCircle,
  Award,
  Calendar,
  Edit2,
  Plus,
  Target,
  Trash2,
} from 'lucide-react';
import { SavingsGoal } from '../types';
import { useFinance } from '../context/FinanceContext';
import { calculateSavingsGoalMetrics, safePercentage } from '../utils/calculations';
import { formatCurrency, roundMoney } from '../utils/currency';
import { formatDisplayDate } from '../utils/dateUtils';
import { SavingsGoalModal } from '../components/savings/SavingsGoalModal';
import { GoalTransferModal } from '../components/savings/GoalTransferModal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';

export const SavingsGoals: React.FC = () => {
  const { goals, settings, deleteGoal } = useFinance();

  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);
  const [deletingGoal, setDeletingGoal] = useState<SavingsGoal | null>(null);
  const [transferState, setTransferState] = useState<{
    goal: SavingsGoal | null;
    mode: 'deposit' | 'withdraw';
  }>({ goal: null, mode: 'deposit' });

  const metrics = useMemo(() => calculateSavingsGoalMetrics(goals), [goals]);

  const summary = useMemo(() => {
    const totalSaved = roundMoney(goals.reduce((s, g) => s + g.currentAmount, 0));
    const totalTarget = roundMoney(goals.reduce((s, g) => s + g.targetAmount, 0));
    const totalRemaining = roundMoney(Math.max(0, totalTarget - totalSaved));
    const overallPercentage = safePercentage(totalSaved, totalTarget);
    const completedCount = metrics.filter((m) => m.isCompleted).length;
    return {
      totalSaved,
      totalTarget,
      totalRemaining,
      overallPercentage,
      completedCount,
    };
  }, [goals, metrics]);

  const handleOpenCreate = () => {
    setEditingGoal(null);
    setGoalModalOpen(true);
  };

  const handleOpenEdit = (goal: SavingsGoal) => {
    setEditingGoal(goal);
    setGoalModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header Action Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-[#64748B] dark:text-slate-400">
          Establish personal savings targets and track deposits toward each milestone.
        </p>
        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-[#14213D] hover:bg-[#1e3159] dark:bg-[#16A36A] dark:hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Create Savings Goal</span>
        </button>
      </div>

      {/* Summary Cards */}
      {goals.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5">
            <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
              Total Saved
            </p>
            <p className="text-2xl font-bold text-[#16A36A] dark:text-emerald-400 tabular-nums mt-1.5">
              {formatCurrency(summary.totalSaved, settings.currency)}
            </p>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 tabular-nums">
              {summary.overallPercentage.toFixed(1)}% of combined targets
            </p>
          </div>
          <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5">
            <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
              Combined Target
            </p>
            <p className="text-2xl font-bold text-[#14213D] dark:text-white tabular-nums mt-1.5">
              {formatCurrency(summary.totalTarget, settings.currency)}
            </p>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 tabular-nums">
              Across {goals.length} active {goals.length === 1 ? 'goal' : 'goals'}
            </p>
          </div>
          <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5">
            <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
              Remaining to Save
            </p>
            <p className="text-2xl font-bold text-[#14213D] dark:text-white tabular-nums mt-1.5">
              {formatCurrency(summary.totalRemaining, settings.currency)}
            </p>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
              To complete all targets
            </p>
          </div>
          <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5">
            <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
              Completed Goals
            </p>
            <p className="text-2xl font-bold text-[#16A36A] dark:text-emerald-400 tabular-nums mt-1.5">
              {summary.completedCount} / {goals.length}
            </p>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
              Reached 100% target
            </p>
          </div>
        </div>
      )}

      {/* Goals Grid */}
      {goals.length === 0 ? (
        <EmptyState
          icon={<Target className="w-6 h-6" />}
          title="No savings goals yet"
          description="Create your first target — such as an emergency fund, new laptop, or college expenses — and watch your savings grow."
          action={
            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-[#16A36A] hover:bg-emerald-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Create Savings Goal</span>
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {metrics.map(({ goal, percentage, remaining, isCompleted, daysRemaining }) => {
            const deadlineNote =
              daysRemaining === null
                ? ''
                : isCompleted
                  ? 'Goal achieved'
                  : daysRemaining < 0
                    ? `${Math.abs(daysRemaining)} days past target date`
                    : daysRemaining === 0
                      ? 'Target date is today'
                      : `${daysRemaining} days left`;

            return (
              <article
                key={goal.id}
                className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-5 flex flex-col justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                          isCompleted
                            ? 'bg-[#16A36A] text-white'
                            : 'bg-[#E8F7EF] dark:bg-emerald-500/15 text-[#16A36A] dark:text-emerald-400'
                        }`}
                      >
                        {isCompleted ? (
                          <Award className="w-5 h-5" />
                        ) : (
                          <Target className="w-5 h-5" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-base font-semibold text-[#14213D] dark:text-white truncate">
                          {goal.name}
                        </h3>
                        <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#64748B] dark:text-slate-400 mt-0.5 tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            <span>Target: {formatDisplayDate(goal.targetDate)}</span>
                          </span>
                          {deadlineNote && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span
                                className={
                                  isCompleted
                                    ? 'font-semibold text-[#16A36A] dark:text-emerald-400'
                                    : daysRemaining !== null && daysRemaining < 0
                                      ? 'text-[#F59E0B] font-medium'
                                      : ''
                                }
                              >
                                {deadlineNote}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(goal)}
                        aria-label={`Edit ${goal.name}`}
                        title="Edit goal"
                        className="p-1.5 rounded-lg text-[#64748B] hover:text-[#14213D] hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingGoal(goal)}
                        aria-label={`Delete ${goal.name}`}
                        title="Delete goal"
                        className="p-1.5 rounded-lg text-[#64748B] hover:text-[#EF4444] hover:bg-red-50 dark:text-slate-400 dark:hover:text-red-400 dark:hover:bg-red-500/10 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {goal.description && (
                    <p className="text-xs text-[#64748B] dark:text-slate-400 mt-3 leading-relaxed">
                      {goal.description}
                    </p>
                  )}

                  {/* Congratulatory banner at 100% */}
                  {isCompleted && (
                    <div className="mt-4 rounded-lg bg-[#E8F7EF] dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 px-3.5 py-2.5 flex items-center gap-2 text-xs font-semibold text-[#16A36A] dark:text-emerald-300">
                      <Award className="w-4 h-4 shrink-0" />
                      <span>Congratulations! You have reached 100% of this savings goal.</span>
                    </div>
                  )}

                  {/* Financial Metrics */}
                  <div className="mt-4 grid grid-cols-3 gap-3">
                    <div>
                      <p className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                        Saved
                      </p>
                      <p className="text-sm font-bold text-[#16A36A] dark:text-emerald-400 tabular-nums mt-0.5">
                        {formatCurrency(goal.currentAmount, settings.currency)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                        Target
                      </p>
                      <p className="text-sm font-bold text-[#14213D] dark:text-white tabular-nums mt-0.5">
                        {formatCurrency(goal.targetAmount, settings.currency)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                        Remaining
                      </p>
                      <p className="text-sm font-bold text-[#1E293B] dark:text-slate-200 tabular-nums mt-0.5">
                        {formatCurrency(remaining, settings.currency)}
                      </p>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs mb-1.5 tabular-nums">
                      <span className="text-[#64748B] dark:text-slate-400">Completion progress</span>
                      <span className="font-semibold text-[#16A36A] dark:text-emerald-400">
                        {percentage.toFixed(1)}%
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#E8F7EF] dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#16A36A] transition-all duration-300"
                        style={{ width: `${Math.min(100, percentage)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Add / Withdraw Actions */}
                <div className="pt-3 border-t border-[#E2E8F0] dark:border-slate-800 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setTransferState({ goal, mode: 'deposit' })}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-white bg-[#16A36A] hover:bg-emerald-700 transition-colors whitespace-nowrap"
                  >
                    <ArrowUpCircle className="w-3.5 h-3.5" />
                    <span>Add Money</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTransferState({ goal, mode: 'withdraw' })}
                    disabled={goal.currentAmount <= 0}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-[#E2E8F0] dark:border-slate-700 text-[#1E293B] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                  >
                    <ArrowDownCircle className="w-3.5 h-3.5" />
                    <span>Withdraw</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <SavingsGoalModal
        isOpen={goalModalOpen}
        onClose={() => setGoalModalOpen(false)}
        editingGoal={editingGoal}
      />

      <GoalTransferModal
        isOpen={Boolean(transferState.goal)}
        onClose={() => setTransferState({ goal: null, mode: 'deposit' })}
        goal={transferState.goal}
        mode={transferState.mode}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingGoal)}
        onClose={() => setDeletingGoal(null)}
        onConfirm={() => {
          if (deletingGoal) deleteGoal(deletingGoal.id);
        }}
        title="Delete Savings Goal?"
        message={
          deletingGoal
            ? `Are you sure you want to delete "${deletingGoal.name}" (${formatCurrency(deletingGoal.currentAmount, settings.currency)} saved)? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Goal"
        variant="danger"
      />
    </div>
  );
};
