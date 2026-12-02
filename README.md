# PENNYWISE — Personal Expense Tracker

> **Spend Smarter. Save Better.**

**PENNYWISE** is a modern, privacy-first personal finance web application designed to help students and individuals track daily expenses, manage monthly budgets with intelligent spending alerts, achieve savings goals, and understand spending patterns—entirely in the browser with zero external backend dependencies.

### Live Demo

**[https://pennywise-personal-expense-tracker.vercel.app/](https://pennywise-personal-expense-tracker.vercel.app/)**

---

## Overview

PENNYWISE runs 100% client-side using browser `localStorage` for data persistence. Your transactions, budgets, savings targets, custom categories, and preferences never leave your device, and you can export or restore full JSON backups at any time.

---

## Key Features

### 1. Financial Dashboard
- **Real-Time Summary Cards**: Automatically tracks **Total Balance** (`Income - Expenses`), **Total Income**, **Total Expenses**, and **Total Savings** across *This Month*, *Last Month*, or *All Time*.
- **Expense Overview Chart**: Interactive area chart with **Daily**, **Weekly**, and **Monthly** views.
- **Recent Activity & At-a-Glance Progress**: Quick access to the 5 latest transactions, active monthly budgets, and savings goal progress.
- **Clean First-Time Experience**: Starts with an empty, uncluttered dashboard plus an optional **Sample Data Mode** to preview populated charts, alerts, and goals and reset anytime.

### 2. Transaction Management
- **Full CRUD Workflow**: Add, edit, and delete income and expense transactions with real-time validation and confirmation dialogs.
- **16 Built-In Categories + Custom Categories**: Includes 10 predefined expense categories and 6 income categories, each with a consistent icon and color, plus the ability to create custom duplicate-safe expense categories.
- **Advanced Search, Filter & Sort**: Filter simultaneously by keyword (title/notes), transaction type, category, date range, and min/max amount, and sort by date or amount.

### 3. Monthly Budgets & Intelligent Budget Warning System
- **Category-Wise Monthly Limits**: Create and edit monthly spending budgets for any expense category and navigate across months and years.
- **Automatic Threshold Alerts**: Dynamic visual warnings and progress indicators across the **Dashboard** and **Budgets** pages:
  - **Safe (0%–69%)**: Green progress bar.
  - **Warning (70%–89%)**: Orange indicator — *"You're approaching your monthly budget."*
  - **Critical (90%–99%)**: Deep orange/red indicator — *"Warning! You've used 90% of your budget."*
  - **Exceeded (100%+)**: Red alert — *"Budget exceeded! You've spent more than your allocated budget."*

### 4. Savings Goals
- **Milestone Tracking**: Create personal targets (e.g., Emergency Fund, Laptop Upgrade, Tuition) with target amounts, current saved balances, target dates, and completion percentages.
- **Deposits & Withdrawals**: Add or withdraw funds directly from each goal with strict non-negative balance validation and a congratulatory banner when reaching 100%.

### 5. Analytics & Period Reports
- **Interactive Visualizations**:
  - **Expense Distribution**: Donut chart with category totals, percentages, and color-coded legend.
  - **Expense Trend**: Area chart across *Current Month*, *Previous Month*, *Last 3 Months*, and *Last 6 Months*.
  - **Category-Wise Comparison**: Horizontal bar chart comparing spending per category.
  - **Daily Expense Breakdown**: Day-by-day spending chart for the selected month.
- **Spending Statistics**: Total expenses, average daily spending, monthly spending change vs. prior month, highest single expense, most expensive category, and transaction count.
- **Daily, Weekly & Monthly Reports**: Dedicated report views with period navigation across month and year boundaries.

### 6. Settings & Data Portability
- **Multi-Currency Support**: Switch between **INR (₹)** *(default)*, **USD ($)**, **EUR (€)**, and **GBP (£)** with consistent locale-aware formatting across the entire app.
- **Light & Dark Mode**: Persisted dual-theme support with accessible contrast.
- **JSON Backup & Restore**: Export all records to a `.json` archive, import validated backups with confirmation, or reset all local data cleanly.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | React 19 + TypeScript |
| **Build Tool** | Vite |
| **Styling** | Tailwind CSS v4 |
| **Charts** | Recharts |
| **Icons** | Lucide React |
| **State & Persistence** | React Context + Hooks + Browser `localStorage` |

---

## LocalStorage Data Architecture

All application state is stored locally in the browser under dedicated keys with JSON validation and corruption-safe fallbacks:

| LocalStorage Key | Stored Data |
| :--- | :--- |
| `pennywise_transactions` | Income and expense transaction records |
| `pennywise_budgets` | Monthly category budget allocations |
| `pennywise_goals` | Personal savings targets and current saved amounts |
| `pennywise_categories` | Default and user-created custom categories |
| `pennywise_settings` | Selected currency, light/dark theme, and sample mode flag |

---

## Project Structure

```text
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── App.tsx
    ├── main.tsx
    ├── index.css
    ├── types/
    │   └── index.ts
    ├── context/
    │   └── FinanceContext.tsx
    ├── services/
    │   └── storageService.ts
    ├── utils/
    │   ├── calculations.ts
    │   ├── categoryIcons.tsx
    │   ├── currency.ts
    │   └── dateUtils.ts
    ├── components/
    │   ├── analytics/
    │   │   └── PeriodReports.tsx
    │   ├── budgets/
    │   │   ├── BudgetAlertBanner.tsx
    │   │   └── BudgetModal.tsx
    │   ├── charts/
    │   │   └── ExpenseOverviewChart.tsx
    │   ├── common/
    │   │   ├── BrandLogo.tsx
    │   │   ├── ConfirmDialog.tsx
    │   │   ├── EmptyState.tsx
    │   │   ├── Modal.tsx
    │   │   └── ToastContainer.tsx
    │   ├── layout/
    │   │   └── AppLayout.tsx
    │   ├── savings/
    │   │   ├── GoalTransferModal.tsx
    │   │   └── SavingsGoalModal.tsx
    │   └── transactions/
    │       ├── CustomCategoryModal.tsx
    │       └── TransactionModal.tsx
    └── pages/
        ├── Analytics.tsx
        ├── Budgets.tsx
        ├── Dashboard.tsx
        ├── SavingsGoals.tsx
        ├── Settings.tsx
        └── Transactions.tsx
```

---

## Getting Started

### Prerequisites

- **Node.js** `>= 18.x`
- **npm** (or `bun` / `pnpm`)

### Local Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/pennywise-personal-expense-tracker.git
   cd pennywise-personal-expense-tracker
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Vite development server on port `3000` |
| `npm run build` | Builds the production bundle into `dist/` |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs TypeScript type checking (`tsc --noEmit`) |

---

## Privacy & Architecture Principles

- **100% Local Execution**: No backend servers, databases, third-party analytics, or external API calls.
- **Timezone-Safe Dates**: Transaction dates and period boundaries are computed in the user's local timezone to prevent UTC date-shift issues.
- **Accurate Financial Math**: All monetary totals use fixed decimal rounding and strict separation between income, expenses, budgets, and savings goals.

---

## License

This project is open source and available under the [Apache-2.0 License](LICENSE).
