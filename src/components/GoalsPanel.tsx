import React from 'react';
import { Laptop, Plus, ShieldCheck, TrendingUp } from 'lucide-react';
import type { CurrencyCode, SavingsGoal } from '../types/finance';
import { formatMoney } from '../utils/finance';

interface GoalsPanelProps {
  goals: SavingsGoal[];
  currency: CurrencyCode;
  onTopUpGoal: (id: string, amountUsd: number) => void;
}

export const GoalsPanel: React.FC<GoalsPanelProps> = ({ goals, currency, onTopUpGoal }) => {
  const renderIcon = (icon: SavingsGoal['icon'], color: string) => {
    const props = { className: 'w-4 h-4', style: { color } };
    if (icon === 'shield') return <ShieldCheck {...props} />;
    if (icon === 'laptop') return <Laptop {...props} />;
    return <TrendingUp {...props} />;
  };

  return (
    <div className="fin-card rounded-2xl p-5 sm:p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            Savings Goals
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Track milestones & top up directly
          </p>
        </div>
        <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
          {goals.length} Active
        </span>
      </div>

      <div className="space-y-3.5">
        {goals.map((g) => {
          const pct = Math.min(100, g.target > 0 ? (g.current / g.target) * 100 : 0);
          const done = g.current >= g.target;
          return (
            <div
              key={g.id}
              className="rounded-xl p-3.5 bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800/80 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${g.color}1a` }}
                  >
                    {renderIcon(g.icon, g.color)}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {g.title}
                    </h3>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                      Target: {g.deadline}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onTopUpGoal(g.id, 100)}
                  disabled={done}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all shrink-0 ${
                    done
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 cursor-default'
                      : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-cyan-400'
                  }`}
                >
                  {done ? (
                    'Reached!'
                  ) : (
                    <>
                      <Plus className="w-3 h-3" />
                      <span>{currency === 'UZS' ? '1.3M' : '$100'}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="h-2 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${pct}%`, backgroundColor: g.color }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] font-mono-num">
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {formatMoney(g.current, currency, { compact: currency === 'UZS' })}
                  <span className="text-slate-400 font-normal">
                    {' '}/ {formatMoney(g.target, currency, { compact: currency === 'UZS' })}
                  </span>
                </span>
                <span className="font-bold" style={{ color: g.color }}>
                  {Math.round(pct)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
