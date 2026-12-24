import React, { useMemo, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import type { BudgetLimit, CurrencyCode, ExpenseCategory, Transaction } from '../types/finance';
import { formatMoney, getMonthKey } from '../utils/finance';

interface BudgetPanelProps {
  transactions: Transaction[];
  budgets: BudgetLimit[];
  currency: CurrencyCode;
  onUpdateBudgetLimit: (category: ExpenseCategory, newLimit: number) => void;
}

export const BudgetPanel: React.FC<BudgetPanelProps> = ({
  transactions,
  budgets,
  currency,
  onUpdateBudgetLimit,
}) => {
  const [hoveredCategory, setHoveredCategory] = useState<ExpenseCategory | null>(null);
  const nowKey = getMonthKey(new Date());

  const { items, totalSpent } = useMemo(() => {
    const spentMap = new Map<ExpenseCategory, number>();
    for (const tx of transactions) {
      if (tx.type === 'expense' && tx.date.slice(0, 7) === nowKey) {
        const cat = tx.category as ExpenseCategory;
        spentMap.set(cat, (spentMap.get(cat) ?? 0) + tx.amount);
      }
    }

    const total = Array.from(spentMap.values()).reduce((s, v) => s + v, 0);
    const list = budgets.map((b) => {
      const spent = spentMap.get(b.category) ?? 0;
      const pct = b.limit > 0 ? (spent / b.limit) * 100 : 0;
      const share = total > 0 ? (spent / total) * 100 : 0;
      return { ...b, spent, pct, share };
    });

    return { items: list, totalSpent: total };
  }, [transactions, budgets, nowKey]);

  // SVG Donut math
  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  const slices = useMemo(() => {
    let offset = 0;
    return items
      .filter((i) => i.spent > 0)
      .map((i) => {
        const frac = totalSpent > 0 ? i.spent / totalSpent : 0;
        const dash = frac * circumference;
        const slice = {
          ...i,
          dashArray: `${Math.max(0, dash - 2)} ${circumference}`,
          dashOffset: -offset,
        };
        offset += dash;
        return slice;
      });
  }, [items, totalSpent, circumference]);

  const activeItem = hoveredCategory ? items.find((i) => i.category === hoveredCategory) : null;

  return (
    <div className="fin-card rounded-2xl p-5 sm:p-6 flex flex-col gap-5">
      <div>
        <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
          Category Breakdown & Budgets
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          This month&apos;s spending share — hover slices or adjust monthly caps
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Interactive SVG Donut */}
        <div className="md:col-span-5 flex flex-col items-center justify-center">
          <div className="relative w-44 h-44 flex items-center justify-center">
            <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90" role="img" aria-label="Spending distribution donut chart">
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                strokeWidth="18"
                className="stroke-slate-100 dark:stroke-slate-800/80"
              />
              {slices.map((s) => {
                const isActive = hoveredCategory === s.category;
                const dimmed = hoveredCategory !== null && !isActive;
                return (
                  <circle
                    key={s.category}
                    cx="80"
                    cy="80"
                    r={radius}
                    fill="none"
                    stroke={s.color}
                    strokeWidth={isActive ? 22 : 18}
                    strokeDasharray={s.dashArray}
                    strokeDashoffset={s.dashOffset}
                    strokeLinecap="butt"
                    className="cursor-pointer transition-all duration-200"
                    style={{ opacity: dimmed ? 0.35 : 1 }}
                    onMouseEnter={() => setHoveredCategory(s.category)}
                    onMouseLeave={() => setHoveredCategory(null)}
                  />
                );
              })}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {activeItem ? activeItem.category : 'This Month'}
              </span>
              <span className="text-lg font-extrabold text-slate-900 dark:text-white font-mono-num leading-tight mt-0.5">
                {activeItem
                  ? `${Math.round(activeItem.share)}%`
                  : formatMoney(totalSpent, currency, { compact: currency === 'UZS' })}
              </span>
              {activeItem && (
                <span className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
                  {formatMoney(activeItem.spent, currency, { compact: true })}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Budget Progress Bars with inline +/- limit adjuster */}
        <div className="md:col-span-7 space-y-3.5">
          {items.map((item) => {
            const isOver = item.pct > 100;
            const isWarn = item.pct >= 80 && !isOver;
            const barColor = isOver ? '#f43f5e' : isWarn ? '#f59e0b' : item.color;
            const isActive = hoveredCategory === item.category;

            return (
              <div
                key={item.category}
                onMouseEnter={() => setHoveredCategory(item.category)}
                onMouseLeave={() => setHoveredCategory(null)}
                className={`rounded-xl p-2 -mx-2 transition-colors ${
                  isActive ? 'bg-slate-100/80 dark:bg-slate-800/50' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                      {item.category}
                    </span>
                    <span
                      className={`text-[10px] font-bold font-mono-num px-1.5 py-0.5 rounded ${
                        isOver
                          ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                          : isWarn
                          ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {Math.round(item.pct)}%
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 font-mono-num">
                    <span className="text-slate-700 dark:text-slate-200 font-semibold">
                      {formatMoney(item.spent, currency, { compact: currency === 'UZS' })}
                    </span>
                    <span className="text-slate-400">/</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {formatMoney(item.limit, currency, { compact: currency === 'UZS' })}
                    </span>
                    <div className="flex items-center gap-0.5 ml-1">
                      <button
                        type="button"
                        onClick={() => onUpdateBudgetLimit(item.category, Math.max(50, item.limit - 50))}
                        className="w-5 h-5 rounded-md bg-slate-200/70 dark:bg-slate-800 hover:bg-indigo-500 hover:text-white flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors"
                        title="Decrease limit by $50"
                        aria-label={`Decrease ${item.category} limit`}
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateBudgetLimit(item.category, item.limit + 50)}
                        className="w-5 h-5 rounded-md bg-slate-200/70 dark:bg-slate-800 hover:bg-indigo-500 hover:text-white flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors"
                        title="Increase limit by $50"
                        aria-label={`Increase ${item.category} limit`}
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, item.pct)}%`,
                      backgroundColor: barColor,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
