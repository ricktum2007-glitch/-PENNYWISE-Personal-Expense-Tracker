import React, { useState } from 'react';
import {
  LayoutDashboard,
  ArrowLeftRight,
  PieChart,
  Target,
  BarChart3,
  Settings,
  Plus,
  Menu,
  X,
  Sun,
  Moon,
} from 'lucide-react';
import { NavSection } from '../../types';
import { useFinance } from '../../context/FinanceContext';
import { BrandLogo } from '../common/BrandLogo';

interface AppLayoutProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  onOpenAddTransaction: () => void;
  alertCount: number;
  children: React.ReactNode;
}

interface NavItem {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight },
  { id: 'budgets', label: 'Budgets', icon: PieChart },
  { id: 'savings', label: 'Savings Goals', icon: Target },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const PAGE_TITLES: Record<NavSection, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Overview of your balance, spending trends, budgets, and savings goals',
  },
  transactions: {
    title: 'Transactions',
    subtitle: 'Record, search, filter, and organize your income and daily expenses',
  },
  budgets: {
    title: 'Monthly Budgets',
    subtitle: 'Set category spending limits with real-time budget threshold alerts',
  },
  savings: {
    title: 'Savings Goals',
    subtitle: 'Track savings targets, allocate funds, and celebrate milestones',
  },
  analytics: {
    title: 'Analytics & Reports',
    subtitle: 'Explore category distributions, spending trends, and period reports',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Manage currency, appearance, custom categories, and local data backups',
  },
};

export const AppLayout: React.FC<AppLayoutProps> = ({
  activeSection,
  onNavigate,
  onOpenAddTransaction,
  alertCount,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { settings, setTheme } = useFinance();

  const pageMeta = PAGE_TITLES[activeSection];

  const handleNavClick = (section: NavSection) => {
    onNavigate(section);
    setMobileMenuOpen(false);
  };

  const toggleTheme = () => {
    setTheme(settings.theme === 'light' ? 'dark' : 'light');
  };

  return (
    <div className="min-h-screen flex bg-[#F6F8FB] dark:bg-[#0B1120] text-[#1E293B] dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#14213D] dark:bg-[#0D1526] border-r border-[#1E2F54] dark:border-slate-800/80 z-30">
        <div className="px-5 py-6 border-b border-white/10">
          <button
            type="button"
            onClick={() => handleNavClick('dashboard')}
            className="text-left w-full focus-visible:outline-2 focus-visible:outline-[#16A36A] rounded-lg"
          >
            <BrandLogo darkBg />
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#16A36A] ${
                  isActive
                    ? 'bg-[#16A36A] text-white shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-white/8'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.id === 'budgets' && alertCount > 0 && (
                  <span
                    className={`text-xs font-semibold tabular-nums px-1.5 py-0.5 rounded ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-[#F59E0B]/20 text-amber-300'
                    }`}
                    title={`${alertCount} active budget alert${alertCount > 1 ? 's' : ''}`}
                  >
                    {alertCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="px-4 py-4 border-t border-white/10 flex items-center justify-between gap-2">
          <div className="text-xs text-slate-300 tabular-nums">
            Currency: <span className="font-semibold text-white">{settings.currency}</span>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${settings.theme === 'light' ? 'dark' : 'light'} theme`}
            title={`Switch to ${settings.theme === 'light' ? 'dark' : 'light'} mode`}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
          >
            {settings.theme === 'light' ? (
              <>
                <Moon className="w-3.5 h-3.5" />
                <span>Dark</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5" />
                <span>Light</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-[#14213D]/60 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[82vw] bg-[#14213D] dark:bg-[#0D1526] flex flex-col h-full shadow-2xl z-10">
            <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
              <BrandLogo darkBg />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#16A36A] text-white'
                        : 'text-slate-300 hover:text-white hover:bg-white/8'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {item.id === 'budgets' && alertCount > 0 && (
                      <span className="text-xs font-semibold tabular-nums px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300">
                        {alertCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
            <div className="px-4 py-4 border-t border-white/10 flex items-center justify-between">
              <span className="text-xs text-slate-300">
                Currency: <strong className="text-white">{settings.currency}</strong>
              </span>
              <button
                type="button"
                onClick={toggleTheme}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:bg-white/10"
              >
                {settings.theme === 'light' ? (
                  <>
                    <Moon className="w-3.5 h-3.5" />
                    <span>Dark Mode</span>
                  </>
                ) : (
                  <>
                    <Sun className="w-3.5 h-3.5" />
                    <span>Light Mode</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-white/95 dark:bg-[#111827]/95 backdrop-blur-sm border-b border-[#E2E8F0] dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden flex h-10 w-10 -ml-1.5 items-center justify-center rounded-lg text-[#1E293B] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-bold text-[#14213D] dark:text-white truncate">
                  {pageMeta.title}
                </h1>
                <p className="hidden md:block text-xs text-[#64748B] dark:text-slate-400 truncate">
                  {pageMeta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onOpenAddTransaction}
                className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold text-white bg-[#16A36A] hover:bg-emerald-700 transition-colors shadow-sm whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A36A]"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Add Transaction</span>
                <span className="sm:hidden">Add</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
};
