import React from 'react';
import { ArrowDownRight, ArrowUpRight, PiggyBank, TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import type { CurrencyCode } from '../types/finance';
import { formatMoney } from '../utils/finance';

interface KpiCardsProps {
  netBalance: number;
  totalIncome: number;
  totalExpenses: number;
  netSavings: number;
  savingsRate: number;
  incomeTrend: number;
  expenseTrend: number;
  currency: CurrencyCode;
  incomeSpark: number[];
  expenseSpark: number[];
  netSpark: number[];
  rateSpark: number[];
}

const Sparkline: React.FC<{ data: number[]; color: string; id: string }> = ({ data, color, id }) => {
  const safe = data.length >= 2 ? data : [0, 1];
  const min = Math.min(...safe);
  const max = Math.max(...safe);
  const span = max - min || 1;
  const w = 110;
  const h = 34;

  const pts = safe.map((v, i) => {
    const x = (i / (safe.length - 1)) * w;
    const y = h - 4 - ((v - min) / span) * (h - 8);
    return { x, y };
  });

  const pathD = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaD = `${pathD} L ${w} ${h} L 0 ${h} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-[96px] h-[32px] overflow-visible shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.32" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaD} fill={`url(#${id})`} />
      <path d={pathD} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={pts[pts.length - 1].x} cy={pts[pts.length - 1].y} r="3" fill={color} />
    </svg>
  );
};

export const KpiCards: React.FC<KpiCardsProps> = ({
  netBalance,
  totalIncome,
  totalExpenses,
  netSavings,
  savingsRate,
  incomeTrend,
  expenseTrend,
  currency,
  incomeSpark,
  expenseSpark,
  netSpark,
  rateSpark,
}) => {
  const formatTrend = (v: number) => `${v >= 0 ? '+' : ''}${v.toFixed(1)}%`;

  const cards = [
    {
      title: 'Net Balance',
      value: formatMoney(netBalance, currency, { compact: currency === 'UZS' }),
      sub: 'Across 3 connected accounts',
      badge: formatTrend(Math.max(4.8, incomeTrend - expenseTrend * 0.4)),
      positive: true,
      icon: Wallet,
      iconClass: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
      sparkColor: '#6366f1',
      sparkData: netSpark,
      sparkId: 'spk-balance',
    },
    {
      title: 'Total Income',
      value: formatMoney(totalIncome, currency, { compact: currency === 'UZS' }),
      sub: 'Salary, SaaS & Freelance',
      badge: formatTrend(incomeTrend),
      positive: incomeTrend >= 0,
      icon: TrendingUp,
      iconClass: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      sparkColor: '#10b981',
      sparkData: incomeSpark,
      sparkId: 'spk-income',
    },
    {
      title: 'Total Expenses',
      value: formatMoney(totalExpenses, currency, { compact: currency === 'UZS' }),
      sub: 'All tracked spending',
      badge: formatTrend(expenseTrend),
      positive: expenseTrend <= 0,
      icon: TrendingDown,
      iconClass: 'text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/20',
      sparkColor: '#f43f5e',
      sparkData: expenseSpark,
      sparkId: 'spk-expense',
    },
    {
      title: 'Net Savings',
      value: formatMoney(netSavings, currency, { compact: currency === 'UZS' }),
      sub: `${savingsRate.toFixed(1)}% savings rate`,
      badge: `${savingsRate.toFixed(0)}% rate`,
      positive: savingsRate >= 20,
      icon: PiggyBank,
      iconClass: 'text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
      sparkColor: '#06b6d4',
      sparkData: rateSpark,
      sparkId: 'spk-savings',
    },
  ];

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div key={card.title} className="fin-card fin-card-hover rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${card.iconClass}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {card.title}
                </span>
              </div>
              <span
                className={`inline-flex items-center gap-0.5 text-[11px] font-bold px-2 py-0.5 rounded-full font-mono-num ${
                  card.positive
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                    : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                }`}
              >
                {card.positive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                {card.badge}
              </span>
            </div>

            <div className="flex items-end justify-between gap-3">
              <div className="min-w-0">
                <div className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white font-mono-num truncate">
                  {card.value}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
                  {card.sub}
                </div>
              </div>
              <Sparkline data={card.sparkData} color={card.sparkColor} id={card.sparkId} />
            </div>
          </div>
        );
      })}
    </section>
  );
};
