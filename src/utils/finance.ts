import type { CurrencyCode, ExpenseCategory, MonthlyPoint, Transaction } from '../types/finance';

export const UZS_RATE = 12850;

export function formatMoney(
  usdAmount: number,
  currency: CurrencyCode,
  options?: { compact?: boolean; signed?: boolean }
): string {
  const { compact = false, signed = false } = options ?? {};
  const isNeg = usdAmount < 0;
  const absUsd = Math.abs(usdAmount);
  const prefix = isNeg ? '-' : signed && usdAmount > 0 ? '+' : '';

  if (currency === 'UZS') {
    const uzs = absUsd * UZS_RATE;
    if (compact) {
      if (uzs >= 1_000_000) {
        return `${prefix}${(uzs / 1_000_000).toFixed(1)}M so'm`;
      }
      if (uzs >= 1_000) {
        return `${prefix}${Math.round(uzs / 1_000)}K so'm`;
      }
    }
    const formatted = Math.round(uzs)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return `${prefix}${formatted} so'm`;
  }

  if (compact) {
    if (absUsd >= 1_000_000) return `${prefix}$${(absUsd / 1_000_000).toFixed(1)}M`;
    if (absUsd >= 10_000) return `${prefix}$${(absUsd / 1_000).toFixed(1)}k`;
    if (absUsd >= 1_000) return `${prefix}$${(absUsd / 1_000).toFixed(2)}k`;
  }

  const formatted = absUsd.toLocaleString('en-US', {
    minimumFractionDigits: absUsd % 1 === 0 && absUsd >= 100 ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return `${prefix}$${formatted}`;
}

export function getMonthKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function formatShortMonth(monthKey: string): { short: string; full: string } {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, m - 1, 1);
  return {
    short: d.toLocaleString('en-US', { month: 'short' }),
    full: d.toLocaleString('en-US', { month: 'short', year: 'numeric' }),
  };
}

export function formatDisplayDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function shiftMonthKey(baseKey: string, deltaMonths: number): string {
  const [y, m] = baseKey.split('-').map(Number);
  const d = new Date(y, m - 1 + deltaMonths, 1);
  return getMonthKey(d);
}

/**
 * Simple linear regression returning slope & intercept for y[0..n-1]
 */
function linearRegression(values: number[]): { slope: number; intercept: number } {
  const n = values.length;
  if (n === 0) return { slope: 0, intercept: 0 };
  if (n === 1) return { slope: 0, intercept: values[0] };

  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumXX = 0;
  for (let i = 0; i < n; i++) {
    sumX += i;
    sumY += values[i];
    sumXY += i * values[i];
    sumXX += i * i;
  }
  const denom = n * sumXX - sumX * sumX;
  const slope = denom === 0 ? 0 : (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;
  return { slope, intercept };
}

export function buildMonthlySeriesWithForecast(
  transactions: Transaction[],
  monthsCount: number,
  forecastMonths = 3
): MonthlyPoint[] {
  const nowKey = getMonthKey(new Date());
  const historicalKeys: string[] = [];
  for (let i = monthsCount - 1; i >= 0; i--) {
    historicalKeys.push(shiftMonthKey(nowKey, -i));
  }

  const totals = new Map<string, { income: number; expense: number }>();
  historicalKeys.forEach((k) => totals.set(k, { income: 0, expense: 0 }));

  for (const tx of transactions) {
    const k = tx.date.slice(0, 7);
    const bucket = totals.get(k);
    if (!bucket) continue;
    if (tx.type === 'income') bucket.income += tx.amount;
    else bucket.expense += tx.amount;
  }

  const historical: MonthlyPoint[] = historicalKeys.map((key) => {
    const bucket = totals.get(key) ?? { income: 0, expense: 0 };
    const { short, full } = formatShortMonth(key);
    return {
      key,
      label: short,
      fullLabel: full,
      income: Math.round(bucket.income),
      expense: Math.round(bucket.expense),
      net: Math.round(bucket.income - bucket.expense),
      isForecast: false,
    };
  });

  // Use non-empty months for regression so empty early months in 1Y view don't skew forecast down
  const activeHistory = historical.filter((p) => p.income > 0 || p.expense > 0);
  const basis = activeHistory.length >= 2 ? activeHistory : historical;

  const incReg = linearRegression(basis.map((p) => p.income));
  const expReg = linearRegression(basis.map((p) => p.expense));

  const recurringIncome = transactions
    .filter((t) => t.type === 'income' && t.recurring && t.date.slice(0, 7) === nowKey)
    .reduce((sum, t) => sum + t.amount, 0);
  const recurringExpense = transactions
    .filter((t) => t.type === 'expense' && t.recurring && t.date.slice(0, 7) === nowKey)
    .reduce((sum, t) => sum + t.amount, 0);

  const lastInc = basis[basis.length - 1]?.income ?? 0;
  const lastExp = basis[basis.length - 1]?.expense ?? 0;

  const forecasts: MonthlyPoint[] = [];
  for (let step = 1; step <= forecastMonths; step++) {
    const key = shiftMonthKey(nowKey, step);
    const { short, full } = formatShortMonth(key);

    const trendInc = incReg.intercept + incReg.slope * (basis.length - 1 + step);
    const trendExp = expReg.intercept + expReg.slope * (basis.length - 1 + step);

    // Blend linear trend with recurring baseline and dampen extreme slopes
    const blendedInc = Math.max(
      recurringIncome * 0.9,
      lastInc * 0.45 + trendInc * 0.55
    );
    const blendedExp = Math.max(
      recurringExpense * 0.9,
      lastExp * 0.5 + trendExp * 0.5
    );

    const income = Math.round(Math.max(0, blendedInc));
    const expense = Math.round(Math.max(0, blendedExp));
    const spread = Math.round(income * (0.06 + step * 0.03));

    forecasts.push({
      key,
      label: short,
      fullLabel: full,
      income,
      expense,
      net: income - expense,
      isForecast: true,
      confidence: Math.max(78, 95 - step * 3),
      bandLow: Math.max(0, income - spread),
      bandHigh: income + spread,
    });
  }

  return [...historical, ...forecasts];
}

export const EXPENSE_CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  Housing: '#6366f1',
  'Food & Dining': '#06b6d4',
  'Cloud & AI Tools': '#8b5cf6',
  Transport: '#f59e0b',
  Marketing: '#ec4899',
  Entertainment: '#10b981',
};

export function exportTransactionsCsv(transactions: Transaction[], currency: CurrencyCode): void {
  const headers = ['Date', 'Title', 'Merchant', 'Type', 'Category', 'Account', 'Recurring', `Amount (${currency})`];
  const rows = transactions.map((t) => {
    const val = currency === 'UZS' ? Math.round(t.amount * UZS_RATE) : t.amount.toFixed(2);
    const signedVal = t.type === 'expense' ? `-${val}` : val;
    const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
    return [
      t.date,
      esc(t.title),
      esc(t.merchant),
      t.type,
      esc(t.category),
      esc(t.account),
      t.recurring ? 'Yes' : 'No',
      signedVal,
    ].join(',');
  });

  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `fintrack-transactions-${getMonthKey(new Date())}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
