import React, { useMemo, useState } from 'react';
import { NavSection, Transaction, TransactionType } from './types';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import { AppLayout } from './components/layout/AppLayout';
import { Dashboard } from './pages/Dashboard';
import { Transactions } from './pages/Transactions';
import { Budgets } from './pages/Budgets';
import { SavingsGoals } from './pages/SavingsGoals';
import { Analytics } from './pages/Analytics';
import { Settings } from './pages/Settings';
import { TransactionModal } from './components/transactions/TransactionModal';
import { ToastContainer } from './components/common/ToastContainer';
import { calculateBudgetsWithMetrics } from './utils/calculations';
import { getCurrentMonthYear } from './utils/dateUtils';

const PennywiseAppShell: React.FC = () => {
  const { budgets, transactions, categories } = useFinance();
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');

  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [defaultTxType, setDefaultTxType] = useState<TransactionType>('expense');

  const currentMY = getCurrentMonthYear();
  const currentMonthAlertCount = useMemo(() => {
    const metrics = calculateBudgetsWithMetrics(
      budgets,
      transactions,
      categories,
      currentMY.month,
      currentMY.year
    );
    return metrics.filter((m) => m.status !== 'safe').length;
  }, [budgets, transactions, categories, currentMY.month, currentMY.year]);

  const handleOpenAddTransaction = (type: TransactionType = 'expense') => {
    setEditingTx(null);
    setDefaultTxType(type);
    setTxModalOpen(true);
  };

  const handleEditTransaction = (tx: Transaction) => {
    setEditingTx(tx);
    setDefaultTxType(tx.type);
    setTxModalOpen(true);
  };

  const handleNavigate = (section: NavSection) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <AppLayout
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onOpenAddTransaction={() => handleOpenAddTransaction('expense')}
        alertCount={currentMonthAlertCount}
      >
        {activeSection === 'dashboard' && (
          <Dashboard
            onNavigate={handleNavigate}
            onOpenAddTransaction={handleOpenAddTransaction}
          />
        )}
        {activeSection === 'transactions' && (
          <Transactions
            onOpenAddTransaction={() => handleOpenAddTransaction('expense')}
            onEditTransaction={handleEditTransaction}
          />
        )}
        {activeSection === 'budgets' && <Budgets />}
        {activeSection === 'savings' && <SavingsGoals />}
        {activeSection === 'analytics' && (
          <Analytics onOpenAddTransaction={() => handleOpenAddTransaction('expense')} />
        )}
        {activeSection === 'settings' && <Settings />}
      </AppLayout>

      <TransactionModal
        isOpen={txModalOpen}
        onClose={() => setTxModalOpen(false)}
        editingTransaction={editingTx}
        defaultType={defaultTxType}
      />

      <ToastContainer />
    </>
  );
};

export default function App() {
  return (
    <FinanceProvider>
      <PennywiseAppShell />
    </FinanceProvider>
  );
}
