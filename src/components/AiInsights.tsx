import React from 'react';
import { AlertTriangle, BrainCircuit, ShieldCheck, Sparkles, TrendingUp } from 'lucide-react';
import type { BudgetLimit, CurrencyCode, MonthlyPoint, Transaction } from '../types/finance';
import { formatMoney, getMonthKey } from '../utils/finance';

interface AiInsightsProps {
  transactions: Transaction[];
  budgets: BudgetLimit[];
  series: MonthlyPoint[];
  netBalance: number;
  currency: CurrencyCode;
}

export const AiInsights: React.FC<AiInsightsProps> = ({
  transactions,
  budgets,
  series,
  netBalance,
  currency,
}) => {
  const nowKey = getMonthKey(new Date());
  const currentMonthExpenses = transactions.filter(
    (t) => t.type === 'expense' && t.date.slice(0, 7) === nowKey
  );
  const totalCurExp = currentMonthExpenses.reduce((sum, t) => sum + t.amount, 0);

  // Top expense driver
  const byCat = new Map<string, number>();
  for (const t of currentMonthExpenses) {
    byCat.set(t.category, (byCat.get(t.category) ?? 0) + t.amount);
  }
  const sortedCats = Array.from(byCat.entries()).sort((a, b) => b[1] - a[1]);
  const topCat = sortedCats[0];
  const topShare = topCat && totalCurExp > 0 ? Math.round((topCat[1] / totalCurExp) * 100) : 0;

  // Projected 90-day savings
  const forecastPoints = series.filter((p) => p.isForecast);
  const projected90d = forecastPoints.reduce((sum, p) => sum + p.net, 0);

  // Budgets over 80%
  const alerts = budgets
    .map((b) => {
      const spent = byCat.get(b.category) ?? 0;
      const pct = b.limit > 0 ? (spent / b.limit) * 100 : 0;
      return { category: b.category, spent, limit: b.limit, pct };
    })
    .filter((a) => a.pct >= 80)
    .sort((a, b) => b.pct - a.pct);

  // Runway calculation (using average monthly expense from non-forecast active months)
  const histActive = series.filter((p) => !p.isForecast && p.expense > 0);
  const avgMonthlyBurn =
    histActive.length > 0
      ? histActive.reduce((s, p) => s + p.expense, 0) / histActive.length
      : 1500;
  const runwayMonths = avgMonthlyBurn > 0 ? (netBalance / avgMonthlyBurn).toFixed(1) : '∞';

  return (
    <div className="fin-card rounded-2xl p-5 sm:p-6 flex flex-col gap-4 relative overflow-hidden">
      <div className="absolute -top-16 -right-16 w-48 h-48 bg-indigo-500/15 blur-3xl rounded-full pointer-events-none" />

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/25">
            <BrainCircuit className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              AI Financial Insights
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Live heuristics from your cashflow
            </p>
          </div>
        </div>
        <Sparkles className="w-4 h-4 text-indigo-500 animate-pulse" />
      </div>

      <div className="space-y-3 flex-1">
        {/* Insight 1: Projected 90-day net savings */}
        <div className="rounded-xl p-3.5 bg-emerald-500/5 border border-emerald-500/20">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 mb-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>90-Day Forecast</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            At your current pace, you are projected to save{' '}
            <strong className="text-slate-900 dark:text-white font-mono-num">
              {formatMoney(projected90d, currency)}
            </strong>{' '}
            over the next 3 months.
          </p>
        </div>

        {/* Insight 2: Top spending driver */}
        <div className="rounded-xl p-3.5 bg-indigo-500/5 border border-indigo-500/20">
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Top Expense Driver</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {topCat ? (
              <>
                <strong className="text-slate-900 dark:text-white">{topCat[0]}</strong> accounts for{' '}
                <strong className="font-mono-num text-indigo-600 dark:text-cyan-400">{topShare}%</strong>{' '}
                ({formatMoney(topCat[1], currency)}) of this month&apos;s spending.
              </>
            ) : (
              'Add an expense this month to analyze spending concentration.'
            )}
          </p>
        </div>

        {/* Insight 3: Budget Alert */}
        <div
          className={`rounded-xl p-3.5 border ${
            alerts.length > 0
              ? 'bg-amber-500/5 border-amber-500/25'
              : 'bg-cyan-500/5 border-cyan-500/20'
          }`}
        >
          <div
            className={`flex items-center gap-2 text-xs font-bold mb-1 ${
              alerts.length > 0
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-cyan-600 dark:text-cyan-400'
            }`}
          >
            {alerts.length > 0 ? (
              <AlertTriangle className="w-3.5 h-3.5" />
            ) : (
              <ShieldCheck className="w-3.5 h-3.5" />
            )}
            <span>{alerts.length > 0 ? 'Budget Alert' : 'Budgets Healthy'}</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {alerts.length > 0 ? (
              <>
                <strong className="text-slate-900 dark:text-white">{alerts[0].category}</strong> reached{' '}
                <strong className="font-mono-num text-amber-600 dark:text-amber-400">
                  {Math.round(alerts[0].pct)}%
                </strong>{' '}
                of its {formatMoney(alerts[0].limit, currency)} monthly cap.
                {alerts.length > 1 ? ` (+${alerts.length - 1} more near limit)` : ''}
              </>
            ) : (
              'All expense categories are comfortably below 80% of their monthly limits.'
            )}
          </p>
        </div>
      </div>

      {/* Burn Rate & Runway */}
      <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-xs">
        <div>
          <span className="text-slate-500 dark:text-slate-400 block">Avg. Monthly Burn</span>
          <span className="font-bold font-mono-num text-slate-900 dark:text-white">
            {formatMoney(avgMonthlyBurn, currency)}
          </span>
        </div>
        <div className="text-right">
          <span className="text-slate-500 dark:text-slate-400 block">Cash Runway</span>
          <span className="font-bold font-mono-num text-emerald-600 dark:text-emerald-400">
            {runwayMonths} months
          </span>
        </div>
      </div>
    </div>
  );
};
