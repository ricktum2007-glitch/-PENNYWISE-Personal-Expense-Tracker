import React, { useMemo, useState } from 'react';
import {
  ArrowDownUp,
  ArrowUpDown,
  Edit2,
  Filter,
  Plus,
  Search,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { SortDirection, SortField, Transaction, TransactionFilters } from '../types';
import { useFinance } from '../context/FinanceContext';
import { filterAndSortTransactions } from '../utils/calculations';
import { formatCurrency, roundMoney } from '../utils/currency';
import { formatDisplayDate } from '../utils/dateUtils';
import { CategoryIcon } from '../utils/categoryIcons';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { CustomCategoryModal } from '../components/transactions/CustomCategoryModal';

interface TransactionsProps {
  onOpenAddTransaction: () => void;
  onEditTransaction: (tx: Transaction) => void;
}

const INITIAL_FILTERS: TransactionFilters = {
  search: '',
  type: 'all',
  categoryId: 'all',
  startDate: '',
  endDate: '',
  minAmount: '',
  maxAmount: '',
};

export const Transactions: React.FC<TransactionsProps> = ({
  onOpenAddTransaction,
  onEditTransaction,
}) => {
  const { transactions, categories, settings, deleteTransaction } = useFinance();

  const [filters, setFilters] = useState<TransactionFilters>(INITIAL_FILTERS);
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [deletingTx, setDeletingTx] = useState<Transaction | null>(null);
  const [showCategoryModal, setShowCategoryModal] = useState(false);

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  const visibleCategories = useMemo(() => {
    if (filters.type === 'all') return categories;
    return categories.filter((c) => c.type === filters.type);
  }, [categories, filters.type]);

  const filteredTransactions = useMemo(
    () => filterAndSortTransactions(transactions, filters, sortField, sortDirection),
    [transactions, filters, sortField, sortDirection]
  );

  const hasActiveFilters = useMemo(() => {
    return (
      filters.search.trim() !== '' ||
      filters.type !== 'all' ||
      filters.categoryId !== 'all' ||
      filters.startDate !== '' ||
      filters.endDate !== '' ||
      filters.minAmount.trim() !== '' ||
      filters.maxAmount.trim() !== ''
    );
  }, [filters]);

  const filteredSummary = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const t of filteredTransactions) {
      if (t.type === 'income') income += t.amount;
      else expense += t.amount;
    }
    return {
      income: roundMoney(income),
      expense: roundMoney(expense),
      net: roundMoney(income - expense),
    };
  }, [filteredTransactions]);

  const handleToggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const handleClearFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  return (
    <div className="space-y-6">
      {/* Action & Filter Panel */}
      <section className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#64748B] dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
              placeholder="Search by title or description..."
              aria-label="Search transactions"
              className="w-full pl-10 pr-9 py-2 text-sm rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#1E293B] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#16A36A] focus:ring-2 focus:ring-[#16A36A]/30"
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => setFilters((f) => ({ ...f, search: '' }))}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#1E293B] dark:hover:text-slate-200 p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Primary Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Type Segmented Filter */}
            <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80">
              {(['all', 'expense', 'income'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() =>
                    setFilters((f) => ({
                      ...f,
                      type: t,
                      categoryId: 'all',
                    }))
                  }
                  className={`px-3 py-1 rounded-md text-xs font-semibold capitalize transition-colors whitespace-nowrap shrink-0 ${
                    filters.type === t
                      ? 'bg-white dark:bg-[#162033] text-[#14213D] dark:text-white shadow-sm'
                      : 'text-[#64748B] dark:text-slate-400 hover:text-[#1E293B] dark:hover:text-slate-200'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowAdvancedFilters((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                showAdvancedFilters || hasActiveFilters
                  ? 'border-[#16A36A] text-[#16A36A] bg-[#E8F7EF]/60 dark:bg-emerald-500/10'
                  : 'border-[#E2E8F0] dark:border-slate-700 text-[#1E293B] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Filters</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCategoryModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-[#E2E8F0] dark:border-slate-700 text-[#1E293B] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Tag className="w-3.5 h-3.5 text-[#16A36A]" />
              <span>New Category</span>
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold text-[#EF4444] hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors whitespace-nowrap shrink-0"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear Filters</span>
              </button>
            )}
          </div>
        </div>

        {/* Advanced Filters Row */}
        {showAdvancedFilters && (
          <div className="pt-4 border-t border-[#E2E8F0] dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div>
              <label
                htmlFor="filter-cat"
                className="block text-[11px] font-semibold text-[#64748B] dark:text-slate-400 mb-1"
              >
                Category
              </label>
              <select
                id="filter-cat"
                value={filters.categoryId}
                onChange={(e) => setFilters((f) => ({ ...f, categoryId: e.target.value }))}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#1E293B] dark:text-slate-100 focus:outline-none focus:border-[#16A36A]"
              >
                <option value="all">All Categories</option>
                {visibleCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-start"
                className="block text-[11px] font-semibold text-[#64748B] dark:text-slate-400 mb-1"
              >
                Start Date
              </label>
              <input
                id="filter-start"
                type="date"
                value={filters.startDate}
                onChange={(e) => setFilters((f) => ({ ...f, startDate: e.target.value }))}
                className="w-full px-3 py-2 text-xs tabular-nums rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#1E293B] dark:text-slate-100 focus:outline-none focus:border-[#16A36A]"
              />
            </div>

            <div>
              <label
                htmlFor="filter-end"
                className="block text-[11px] font-semibold text-[#64748B] dark:text-slate-400 mb-1"
              >
                End Date
              </label>
              <input
                id="filter-end"
                type="date"
                value={filters.endDate}
                onChange={(e) => setFilters((f) => ({ ...f, endDate: e.target.value }))}
                className="w-full px-3 py-2 text-xs tabular-nums rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#1E293B] dark:text-slate-100 focus:outline-none focus:border-[#16A36A]"
              />
            </div>

            <div>
              <label
                htmlFor="filter-min"
                className="block text-[11px] font-semibold text-[#64748B] dark:text-slate-400 mb-1"
              >
                Min Amount
              </label>
              <input
                id="filter-min"
                type="number"
                min="0"
                step="0.01"
                value={filters.minAmount}
                onChange={(e) => setFilters((f) => ({ ...f, minAmount: e.target.value }))}
                placeholder="0"
                className="w-full px-3 py-2 text-xs tabular-nums rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#1E293B] dark:text-slate-100 focus:outline-none focus:border-[#16A36A]"
              />
            </div>

            <div>
              <label
                htmlFor="filter-max"
                className="block text-[11px] font-semibold text-[#64748B] dark:text-slate-400 mb-1"
              >
                Max Amount
              </label>
              <input
                id="filter-max"
                type="number"
                min="0"
                step="0.01"
                value={filters.maxAmount}
                onChange={(e) => setFilters((f) => ({ ...f, maxAmount: e.target.value }))}
                placeholder="Any"
                className="w-full px-3 py-2 text-xs tabular-nums rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#1E293B] dark:text-slate-100 focus:outline-none focus:border-[#16A36A]"
              />
            </div>
          </div>
        )}
      </section>

      {/* Filtered Results Summary Strip */}
      {transactions.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-1 text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
          <span>
            Showing <strong className="text-[#14213D] dark:text-white">{filteredTransactions.length}</strong> of{' '}
            {transactions.length} transactions
          </span>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>
              Income:{' '}
              <strong className="text-[#16A36A] dark:text-emerald-400">
                {formatCurrency(filteredSummary.income, settings.currency)}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Expenses:{' '}
              <strong className="text-[#1E293B] dark:text-slate-100">
                {formatCurrency(filteredSummary.expense, settings.currency)}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Net:{' '}
              <strong
                className={
                  filteredSummary.net < 0
                    ? 'text-[#EF4444] dark:text-red-400'
                    : 'text-[#14213D] dark:text-white'
                }
              >
                {formatCurrency(filteredSummary.net, settings.currency, { showSign: true })}
              </strong>
            </span>
          </div>
        </div>
      )}

      {/* Transaction History Table */}
      {transactions.length === 0 ? (
        <EmptyState
          icon={<Plus className="w-6 h-6" />}
          title="No transactions yet"
          description="Record your daily expenses and income entries to build your complete financial ledger."
          action={
            <button
              type="button"
              onClick={onOpenAddTransaction}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-[#16A36A] hover:bg-emerald-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add Transaction</span>
            </button>
          }
        />
      ) : filteredTransactions.length === 0 ? (
        <EmptyState
          icon={<Search className="w-6 h-6" />}
          title="No matching transactions"
          description="No records matched your current search or filter criteria. Try adjusting the date range, category, or amount bounds."
          action={
            <button
              type="button"
              onClick={handleClearFilters}
              className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-[#14213D] dark:bg-[#16A36A] hover:opacity-90 transition-opacity"
            >
              Clear All Filters
            </button>
          }
        />
      ) : (
        <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-[#E2E8F0] dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 text-xs font-semibold text-[#64748B] dark:text-slate-400">
                  <th className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => handleToggleSort('date')}
                      className="inline-flex items-center gap-1.5 hover:text-[#14213D] dark:hover:text-white transition-colors"
                    >
                      <span>Date</span>
                      {sortField === 'date' ? (
                        <ArrowDownUp className="w-3.5 h-3.5 text-[#16A36A]" />
                      ) : (
                        <ArrowUpDown className="w-3.5 h-3.5 opacity-60" />
                      )}
                    </button>
                  </th>
                  <th className="py-3 px-4">Transaction</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleToggleSort('amount')}
                      className="inline-flex items-center gap-1.5 hover:text-[#14213D] dark:hover:text-white transition-colors ml-auto"
                    >
                      <span>Amount</span>
                      {sortField === 'amount' ? (
                        <ArrowDownUp className="w-3.5 h-3.5 text-[#16A36A]" />
                      ) : (
                        <ArrowUpDown className="w-3.5 h-3.5 opacity-60" />
                      )}
                    </button>
                  </th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-800 text-sm">
                {filteredTransactions.map((tx) => {
                  const cat = categoryMap.get(tx.categoryId);
                  const isIncome = tx.type === 'income';

                  return (
                    <tr
                      key={tx.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3 px-4 text-xs text-[#64748B] dark:text-slate-400 tabular-nums whitespace-nowrap">
                        {formatDisplayDate(tx.date)}
                      </td>
                      <td className="py-3 px-4 max-w-xs">
                        <div className="font-medium text-[#1E293B] dark:text-slate-100 truncate">
                          {tx.title}
                        </div>
                        {tx.description && (
                          <div className="text-xs text-[#64748B] dark:text-slate-400 truncate mt-0.5">
                            {tx.description}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-2 text-xs font-medium text-[#1E293B] dark:text-slate-200">
                          <span
                            className="flex h-6 w-6 items-center justify-center rounded-md shrink-0"
                            style={{
                              backgroundColor: `${cat?.color || '#64748B'}18`,
                              color: cat?.color || '#64748B',
                            }}
                          >
                            <CategoryIcon name={cat?.icon || 'Tag'} className="w-3.5 h-3.5" />
                          </span>
                          <span>{cat?.name || 'Other'}</span>
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`text-xs font-semibold ${
                            isIncome
                              ? 'text-[#16A36A] dark:text-emerald-400'
                              : 'text-[#64748B] dark:text-slate-400'
                          }`}
                        >
                          {isIncome ? 'Income' : 'Expense'}
                        </span>
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-semibold tabular-nums whitespace-nowrap ${
                          isIncome
                            ? 'text-[#16A36A] dark:text-emerald-400'
                            : 'text-[#1E293B] dark:text-slate-100'
                        }`}
                      >
                        {isIncome ? '+' : '-'}
                        {formatCurrency(tx.amount, settings.currency)}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEditTransaction(tx)}
                            aria-label={`Edit ${tx.title}`}
                            title="Edit transaction"
                            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#14213D] hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingTx(tx)}
                            aria-label={`Delete ${tx.title}`}
                            title="Delete transaction"
                            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#EF4444] hover:bg-red-50 dark:text-slate-400 dark:hover:text-red-400 dark:hover:bg-red-500/10 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deletingTx)}
        onClose={() => setDeletingTx(null)}
        onConfirm={() => {
          if (deletingTx) deleteTransaction(deletingTx.id);
        }}
        title="Delete Transaction?"
        message={
          deletingTx
            ? `Are you sure you want to permanently remove "${deletingTx.title}" (${formatCurrency(deletingTx.amount, settings.currency)})? Balances, charts, and monthly budgets will update immediately.`
            : ''
        }
        confirmLabel="Delete Transaction"
        variant="danger"
      />

      <CustomCategoryModal
        isOpen={showCategoryModal}
        onClose={() => setShowCategoryModal(false)}
      />
    </div>
  );
};
