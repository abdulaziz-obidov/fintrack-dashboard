export type TransactionType = 'income' | 'expense';

export type ExpenseCategory =
  | 'Housing'
  | 'Food & Dining'
  | 'Cloud & AI Tools'
  | 'Transport'
  | 'Marketing'
  | 'Entertainment';

export type IncomeCategory =
  | 'Salary'
  | 'SaaS Revenue'
  | 'Freelance'
  | 'Investments';

export type Category = ExpenseCategory | IncomeCategory;

export type AccountName = 'Visa •• 4821' | 'Uzcard •• 9014' | 'Payoneer USD';

export type CurrencyCode = 'USD' | 'UZS';

export type PeriodRange = '3M' | '6M' | '1Y';

export interface Transaction {
  id: string;
  title: string;
  merchant: string;
  amount: number; // USD base amount
  type: TransactionType;
  category: Category;
  date: string; // YYYY-MM-DD
  account: AccountName;
  recurring?: boolean;
}

export interface BudgetLimit {
  category: ExpenseCategory;
  limit: number; // monthly USD limit
  color: string;
}

export interface SavingsGoal {
  id: string;
  title: string;
  target: number; // USD
  current: number; // USD
  deadline: string;
  color: string;
  icon: 'shield' | 'laptop' | 'trending';
}

export interface MonthlyPoint {
  key: string; // YYYY-MM
  label: string; // e.g. "Dec"
  fullLabel: string; // e.g. "Dec 2026"
  income: number;
  expense: number;
  net: number;
  isForecast: boolean;
  confidence?: number;
  bandLow?: number;
  bandHigh?: number;
}
