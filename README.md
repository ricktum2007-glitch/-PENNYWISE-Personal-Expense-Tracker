# PENNYWISE — Personal Expense Tracker

> **Spend Smarter. Save Better.**

**PENNYWISE** is a modern, privacy-first personal finance web application designed to help students and individuals track daily expenses, manage monthly budgets with intelligent spending alerts, build savings goals, and analyze spending patterns—running 100% locally in the browser with zero external backend dependencies.

### Live Application

**[https://pennywise-personal-expense-tracker.vercel.app/](https://pennywise-personal-expense-tracker.vercel.app/)**

---

## Why PENNYWISE?

- **Fresh Start for Every New User**: Opens with a completely clean workspace, quick currency selection, and zero pre-filled dummy records.
- **100% Client-Side & Private**: All financial records are stored locally in your browser's `localStorage`—no accounts, no external APIs, and no cloud tracking.
- **Real-Time Financial Accuracy**: Balances, charts, monthly budget progress, threshold alerts, and savings percentages recalculate instantaneously whenever you add, edit, or delete records.
- **Built-In Portability**: Export your complete workspace as a JSON backup and restore it cleanly at any time.

---

## Features

### 1. Financial Dashboard
- **Summary Metrics**: Live **Total Balance** (`Total Income - Total Expenses`), **Total Income**, **Total Expenses**, and **Total Savings** cards with period switching (*This Month*, *Last Month*, *All Time*).
- **Interactive Expense Overview**: Area chart toggling dynamically across **Daily** (last 14 days), **Weekly** (last 8 weeks), and **Monthly** (last 6 months) expense trends.
- **Recent Transactions & Progress Snapshots**: View the latest 5 transactions, active monthly budgets, and savings goal progress at a glance.
- **Fresh-Start Onboarding**: New users see a clean setup view with instant currency selection (`INR`, `USD`, `EUR`, `GBP`) and direct shortcuts to log their first expense, record income, or configure a budget.

### 2. Transaction Management
- **Complete CRUD Support**: Add, edit, and delete income and expense transactions with real-time field validation and confirmation dialogs.
- **16 Built-In Categories + Custom Categories**:
  - *Expense Categories*: Food & Dining, Transportation, Education, Shopping, Entertainment, Health, Bills & Utilities, Personal Care, Travel, Other.
  - *Income Categories*: Salary, Pocket Money, Freelance, Scholarship, Gifts, Other Income.
  - Create custom expense categories with custom colors and Lucide icons (with duplicate prevention).
- **Multi-Criteria Search, Filter & Sort**: Combine keyword search (title/notes), transaction type, category, start/end dates, and min/max amount filters, with ascending/descending sorting by date or amount.

### 3. Monthly Budgets & Intelligent Budget Warning System
- **Category-Wise Monthly Limits**: Set monthly spending caps per expense category and browse across months and years.
- **Automatic Threshold Warnings**: Dynamic status indicators, progress bars, and alert banners displayed on both the **Dashboard** and **Budgets** pages:

| Budget Usage | Status | Visual Indicator | Alert Message |
| :--- | :--- | :--- | :--- |
| **0% – 69%** | Safe | Emerald Green | — |
| **70% – 89%** | Warning | Amber Orange | *"You're approaching your monthly budget."* |
| **90% – 99%** | Critical | Deep Orange / Red | *"Warning! You've used 90% of your budget."* |
| **100%+** | Exceeded | Red | *"Budget exceeded! You've spent more than your allocated budget."* |

### 4. Savings Goals
- **Target & Deadline Tracking**: Create savings goals with target amounts, initial/current balances, target dates, and notes.
- **Deposits & Withdrawals**: Add money or withdraw funds with strict validation against negative or overdrawn balances, plus a milestone celebration banner upon reaching 100%.

### 5. Analytics & Period Reports
- **Charts & Statistics**:
  - **Expense Distribution**: Donut chart by category with totals, percentages, and consistent category colors.
  - **Expense Trend**: Area chart across *Current Month*, *Previous Month*, *Last 3 Months*, and *Last 6 Months*.
  - **Category-Wise Comparison**: Horizontal bar chart comparing total spending across categories.
  - **Daily Expense Breakdown**: Day-by-day spending bar chart for the selected month.
  - **Key Statistics**: Total expenses, average daily spending, monthly spending change vs. prior month, highest single expense, most expensive category, and transaction count.
- **Daily, Weekly & Monthly Reports**: Interactive period report views with Previous / Next / Current navigation that accurately handles month and year boundaries.

### 6. Settings, Themes & Data Management
- **Multi-Currency Formatting**: Switch between **INR (₹)** *(default)*, **USD ($)**, **EUR (€)**, and **GBP (£)** across the entire app.
- **Light & Dark Mode**: Persisted dual-theme support with accessible contrast ratios.
- **JSON Export & Validated Import**: Download full workspace archives (`pennywise-backup-YYYY-MM-DD.json`) and restore validated backups with confirmation.
- **Temporary Sample Preview Mode**: Optional in-memory demo preview accessible in **Settings** to explore populated charts and budget warnings without modifying or persisting over your real data.
- **Clear All Data**: Full workspace reset with confirmation dialog.

---

## Tech Stack

| Category | Technology |
| :--- | :--- |
| **Frontend** | React 19, TypeScript |
| **Build Tool** | Vite |
| **Styling** | Tailwind CSS v4 |
| **Data Visualization** | Recharts |
| **Icons** | Lucide React |
| **State & Persistence** | React Context, Hooks, Browser `localStorage` |
| **Hosting** | Vercel |

---

## LocalStorage Data Schema

All data is persisted locally in the browser under dedicated keys with runtime validation and corruption-safe fallbacks:

| LocalStorage Key | Purpose |
| :--- | :--- |
| `pennywise_workspace_version` | Ensures clean initial workspace bootstrapping for new users |
| `pennywise_transactions` | Saved income and expense transactions |
| `pennywise_budgets` | Monthly category budget allocations |
| `pennywise_goals` | Personal savings goals and saved balances |
| `pennywise_categories` | Predefined and custom expense/income categories |
| `pennywise_settings` | Preferred currency and Light/Dark theme |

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
- **npm** (or `pnpm` / `bun`)

### Run Locally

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

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Vite dev server on port `3000` |
| `npm run build` | Compiles the production build to `dist/` |
| `npm run preview` | Serves the compiled production build locally |
| `npm run lint` | Runs TypeScript type-checking (`tsc --noEmit`) |

---

## Engineering Notes

- **Timezone-Safe Date Handling**: All transaction dates and daily/weekly/monthly boundaries are parsed and calculated in the user's local timezone to prevent UTC date-shift issues.
- **Financial Precision**: All totals, percentages, and remaining balances use safe decimal rounding and zero-division guards.
- **Strict Separation of Concerns**: Expenses are stored as positive values and subtracted from income; expense charts and budgets exclude income; savings goals are tracked independently from income.

---

## License

Released under the [Apache-2.0 License](LICENSE).
