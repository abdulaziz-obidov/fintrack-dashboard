import { useEffect, useMemo, useState } from 'react';
import { AddTransactionModal } from './components/AddTransactionModal';
import { AiInsights } from './components/AiInsights';
import { BudgetPanel } from './components/BudgetPanel';
import { CashflowChart } from './components/CashflowChart';
import { GoalsPanel } from './components/GoalsPanel';
import { Header } from './components/Header';
import { KpiCards } from './components/KpiCards';
import { TransactionsTable } from './components/TransactionsTable';
import {
  createInitialTransactions,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  INITIAL_BUDGETS,
  INITIAL_GOALS,
} from './data/initialData';
import type {
  BudgetLimit,
  Category,
  CurrencyCode,
  ExpenseCategory,
  PeriodRange,
  SavingsGoal,
  Transaction,
  TransactionType,
} from './types/finance';
import {
  buildMonthlySeriesWithForecast,
  exportTransactionsCsv,
  getMonthKey,
  shiftMonthKey,
} from './utils/finance';

const STORAGE_KEYS = {
  tx: 'fintrack_transactions_v1',
  budgets: 'fintrack_budgets_v1',
  goals: 'fintrack_goals_v1',
  theme: 'fintrack_theme_v1',
  currency: 'fintrack_currency_v1',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function App() {
  const [transactions, setTransactions] = useState<Transaction[]>(() =>
    loadJson(STORAGE_KEYS.tx, createInitialTransactions())
  );
  const [budgets, setBudgets] = useState<BudgetLimit[]>(() =>
    loadJson(STORAGE_KEYS.budgets, INITIAL_BUDGETS)
  );
  const [goals, setGoals] = useState<SavingsGoal[]>(() =>
    loadJson(STORAGE_KEYS.goals, INITIAL_GOALS)
  );
  const [period, setPeriod] = useState<PeriodRange>('6M');
  const [currency, setCurrency] = useState<CurrencyCode>(() =>
    loadJson<CurrencyCode>(STORAGE_KEYS.currency, 'USD')
  );
  const [isDark, setIsDark] = useState<boolean>(() =>
    loadJson<boolean>(STORAGE_KEYS.theme, true)
  );

  // Table filter states
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | Category>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.tx, JSON.stringify(transactions));
  }, [transactions]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.budgets, JSON.stringify(budgets));
  }, [budgets]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.goals, JSON.stringify(goals));
  }, [goals]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.currency, JSON.stringify(currency));
  }, [currency]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(isDark));
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  const monthsCount = period === '3M' ? 3 : period === '6M' ? 6 : 12;

  const periodTransactions = useMemo(() => {
    const nowKey = getMonthKey(new Date());
    const minKey = shiftMonthKey(nowKey, -(monthsCount - 1));
    return transactions
      .filter((t) => t.date.slice(0, 7) >= minKey && t.date.slice(0, 7) <= nowKey)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, monthsCount]);

  const filteredTransactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return periodTransactions.filter((t) => {
      if (typeFilter !== 'all' && t.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
      if (q && !t.title.toLowerCase().includes(q) && !t.merchant.toLowerCase().includes(q) && !t.category.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [periodTransactions, search, typeFilter, categoryFilter]);

  const monthlySeries = useMemo(
    () => buildMonthlySeriesWithForecast(transactions, monthsCount, 3),
    [transactions, monthsCount]
  );

  const kpis = useMemo(() => {
    const totalIncome = periodTransactions
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0);
    const totalExpenses = periodTransactions
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0);
    const netSavings = totalIncome - totalExpenses;
    const savingsRate = totalIncome > 0 ? Math.max(0, (netSavings / totalIncome) * 100) : 0;

    // Opening reserve so Net Balance reflects realistic total liquidity
    const allTimeNet = transactions.reduce(
      (s, t) => s + (t.type === 'income' ? t.amount : -t.amount),
      8500
    );

    const hist = monthlySeries.filter((p) => !p.isForecast);
    const last = hist[hist.length - 1];
    const prev = hist[hist.length - 2];
    const incomeTrend =
      last && prev && prev.income > 0 ? ((last.income - prev.income) / prev.income) * 100 : 12.4;
    const expenseTrend =
      last && prev && prev.expense > 0 ? ((last.expense - prev.expense) / prev.expense) * 100 : -4.2;

    const runningNet: number[] = [];
    let acc = 8500;
    for (const p of hist) {
      acc += p.net;
      runningNet.push(acc);
    }

    return {
      netBalance: allTimeNet,
      totalIncome,
      totalExpenses,
      netSavings,
      savingsRate,
      incomeTrend,
      expenseTrend,
      incomeSpark: hist.map((p) => p.income),
      expenseSpark: hist.map((p) => p.expense),
      netSpark: runningNet,
      rateSpark: hist.map((p) => (p.income > 0 ? (p.net / p.income) * 100 : 0)),
    };
  }, [periodTransactions, transactions, monthlySeries]);

  const handleAddTransaction = (tx: Transaction) => {
    setTransactions((prev) => [tx, ...prev]);
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const handleUpdateBudgetLimit = (category: ExpenseCategory, newLimit: number) => {
    setBudgets((prev) => prev.map((b) => (b.category === category ? { ...b, limit: newLimit } : b)));
  };

  const handleTopUpGoal = (id: string, amountUsd: number) => {
    setGoals((prev) =>
      prev.map((g) => (g.id === id ? { ...g, current: Math.min(g.target, g.current + amountUsd) } : g))
    );
  };

  const handleResetDemo = () => {
    setTransactions(createInitialTransactions());
    setBudgets(INITIAL_BUDGETS);
    setGoals(INITIAL_GOALS);
    setSearch('');
    setTypeFilter('all');
    setCategoryFilter('all');
  };

  const allCategories: Category[] = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070b14] text-slate-900 dark:text-slate-100 relative overflow-x-clip">
      {/* Subtle ambient background glows & grid */}
      <div className="fixed inset-0 fin-grid-bg pointer-events-none -z-20" />
      <div className="fixed top-[-140px] left-[15%] w-[520px] h-[520px] bg-indigo-500/10 dark:bg-indigo-600/12 blur-[140px] rounded-full pointer-events-none -z-10" />
      <div className="fixed top-[20%] right-[-100px] w-[460px] h-[460px] bg-cyan-500/10 dark:bg-cyan-500/10 blur-[140px] rounded-full pointer-events-none -z-10" />

      <Header
        period={period}
        onPeriodChange={setPeriod}
        currency={currency}
        onCurrencyChange={setCurrency}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        onExportCsv={() => exportTransactionsCsv(filteredTransactions, currency)}
        onResetDemo={handleResetDemo}
        onOpenNewModal={() => setIsModalOpen(true)}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <KpiCards
          netBalance={kpis.netBalance}
          totalIncome={kpis.totalIncome}
          totalExpenses={kpis.totalExpenses}
          netSavings={kpis.netSavings}
          savingsRate={kpis.savingsRate}
          incomeTrend={kpis.incomeTrend}
          expenseTrend={kpis.expenseTrend}
          currency={currency}
          incomeSpark={kpis.incomeSpark}
          expenseSpark={kpis.expenseSpark}
          netSpark={kpis.netSpark}
          rateSpark={kpis.rateSpark}
        />

        {/* Chart + AI Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8">
            <CashflowChart series={monthlySeries} currency={currency} />
          </div>
          <div className="lg:col-span-4 flex flex-col">
            <AiInsights
              transactions={transactions}
              budgets={budgets}
              series={monthlySeries}
              netBalance={kpis.netBalance}
              currency={currency}
            />
          </div>
        </div>

        {/* Budget Donut + Savings Goals */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8">
            <BudgetPanel
              transactions={transactions}
              budgets={budgets}
              currency={currency}
              onUpdateBudgetLimit={handleUpdateBudgetLimit}
            />
          </div>
          <div className="lg:col-span-4">
            <GoalsPanel goals={goals} currency={currency} onTopUpGoal={handleTopUpGoal} />
          </div>
        </div>

        {/* Transactions Table */}
        <TransactionsTable
          transactions={filteredTransactions}
          allCategories={allCategories}
          search={search}
          onSearchChange={setSearch}
          typeFilter={typeFilter}
          onTypeFilterChange={setTypeFilter}
          categoryFilter={categoryFilter}
          onCategoryFilterChange={setCategoryFilter}
          onDelete={handleDeleteTransaction}
          currency={currency}
        />
      </main>

      <footer className="border-t border-slate-200/80 dark:border-slate-800/80 mt-8 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <p>FinTrack — Smart Finance & AI Cashflow Analytics</p>
          <p>
            Built by{' '}
            <a
              href="https://abdulaziz-obidov.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-indigo-600 dark:text-cyan-400 hover:underline"
            >
              Abdulaziz Obidov
            </a>{' '}
            · Data stored locally in browser (`localStorage`)
          </p>
        </div>
      </footer>

      <AddTransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={handleAddTransaction}
        currency={currency}
      />
    </div>
  );
}

export default App;
