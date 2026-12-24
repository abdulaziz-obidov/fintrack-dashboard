import type { BudgetLimit, ExpenseCategory, IncomeCategory, SavingsGoal, Transaction } from '../types/finance';
import { getMonthKey, shiftMonthKey } from '../utils/finance';

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Housing',
  'Food & Dining',
  'Cloud & AI Tools',
  'Transport',
  'Marketing',
  'Entertainment',
];

export const INCOME_CATEGORIES: IncomeCategory[] = [
  'Salary',
  'SaaS Revenue',
  'Freelance',
  'Investments',
];

function d(monthsAgo: number, day: number): string {
  const nowKey = getMonthKey(new Date());
  const key = shiftMonthKey(nowKey, -monthsAgo);
  const [y, m] = key.split('-').map(Number);
  const maxDay = new Date(y, m, 0).getDate();
  const safeDay = Math.min(Math.max(1, day), maxDay);
  return `${key}-${String(safeDay).padStart(2, '0')}`;
}

export function createInitialTransactions(): Transaction[] {
  return [
    // Current month (0)
    { id: 'tx-01', title: 'Aura AI — Shopify Retainer', merchant: 'Shopify Partners', amount: 1850, type: 'income', category: 'SaaS Revenue', date: d(0, 3), account: 'Payoneer USD', recurring: true },
    { id: 'tx-02', title: 'Full-Stack Engineering Salary', merchant: 'TechNova Labs', amount: 2400, type: 'income', category: 'Salary', date: d(0, 5), account: 'Visa •• 4821', recurring: true },
    { id: 'tx-03', title: 'Telegram Mini App Milestone', merchant: 'BrandBoost UZ', amount: 920, type: 'income', category: 'Freelance', date: d(0, 14), account: 'Uzcard •• 9014' },
    { id: 'tx-04', title: 'Apartment Rent — Tashkent', merchant: 'Mirzo Ulugbek Residence', amount: 650, type: 'expense', category: 'Housing', date: d(0, 2), account: 'Uzcard •• 9014', recurring: true },
    { id: 'tx-05', title: 'Cloud Hosting & Postgres', merchant: 'Railway / Vercel Pro', amount: 148, type: 'expense', category: 'Cloud & AI Tools', date: d(0, 6), account: 'Visa •• 4821', recurring: true },
    { id: 'tx-06', title: 'OpenAI & Gemini API Credits', merchant: 'Google Cloud / OpenAI', amount: 195, type: 'expense', category: 'Cloud & AI Tools', date: d(0, 10), account: 'Visa •• 4821', recurring: true },
    { id: 'tx-07', title: 'Groceries & Coffee Shops', merchant: 'Korzinka / Bon!', amount: 310, type: 'expense', category: 'Food & Dining', date: d(0, 11), account: 'Uzcard •• 9014' },
    { id: 'tx-08', title: 'LinkedIn & Portfolio Ads', merchant: 'Meta Ads Manager', amount: 240, type: 'expense', category: 'Marketing', date: d(0, 16), account: 'Visa •• 4821' },
    { id: 'tx-09', title: 'Yandex Go & Fuel', merchant: 'Yandex Mobility', amount: 88, type: 'expense', category: 'Transport', date: d(0, 18), account: 'Uzcard •• 9014' },
    { id: 'tx-10', title: 'Gym & Weekend Cinema', merchant: 'BeFit / Magic City', amount: 112, type: 'expense', category: 'Entertainment', date: d(0, 20), account: 'Uzcard •• 9014' },

    // 1 month ago
    { id: 'tx-11', title: 'Full-Stack Engineering Salary', merchant: 'TechNova Labs', amount: 2400, type: 'income', category: 'Salary', date: d(1, 5), account: 'Visa •• 4821', recurring: true },
    { id: 'tx-12', title: 'Aura AI — Shopify Retainer', merchant: 'Shopify Partners', amount: 1620, type: 'income', category: 'SaaS Revenue', date: d(1, 4), account: 'Payoneer USD', recurring: true },
    { id: 'tx-13', title: 'ETF Quarterly Dividend', merchant: 'Interactive Brokers', amount: 240, type: 'income', category: 'Investments', date: d(1, 19), account: 'Payoneer USD' },
    { id: 'tx-14', title: 'Apartment Rent — Tashkent', merchant: 'Mirzo Ulugbek Residence', amount: 650, type: 'expense', category: 'Housing', date: d(1, 2), account: 'Uzcard •• 9014', recurring: true },
    { id: 'tx-15', title: 'Cloud & AI API Usage', merchant: 'Render / Gemini API', amount: 268, type: 'expense', category: 'Cloud & AI Tools', date: d(1, 9), account: 'Visa •• 4821', recurring: true },
    { id: 'tx-16', title: 'Dining & Team Lunch', merchant: 'Afsona / Korzinka', amount: 365, type: 'expense', category: 'Food & Dining', date: d(1, 13), account: 'Uzcard •• 9014' },
    { id: 'tx-17', title: 'Transport & Airport Transfer', merchant: 'Yandex Go', amount: 120, type: 'expense', category: 'Transport', date: d(1, 17), account: 'Uzcard •• 9014' },
    { id: 'tx-18', title: 'Fiverr Promoted Gigs', merchant: 'Fiverr Marketing', amount: 185, type: 'expense', category: 'Marketing', date: d(1, 22), account: 'Visa •• 4821' },

    // 2 months ago
    { id: 'tx-19', title: 'Full-Stack Engineering Salary', merchant: 'TechNova Labs', amount: 2300, type: 'income', category: 'Salary', date: d(2, 5), account: 'Visa •• 4821', recurring: true },
    { id: 'tx-20', title: 'AI Chatbot Setup Project', merchant: 'FinSmart Studio', amount: 1450, type: 'income', category: 'Freelance', date: d(2, 12), account: 'Payoneer USD' },
    { id: 'tx-21', title: 'Aura AI Subscriptions', merchant: 'Shopify Partners', amount: 1180, type: 'income', category: 'SaaS Revenue', date: d(2, 4), account: 'Payoneer USD' },
    { id: 'tx-22', title: 'Apartment Rent — Tashkent', merchant: 'Mirzo Ulugbek Residence', amount: 650, type: 'expense', category: 'Housing', date: d(2, 2), account: 'Uzcard •• 9014', recurring: true },
    { id: 'tx-23', title: 'Cloud Hosting & Domains', merchant: 'Cloudflare / Railway', amount: 224, type: 'expense', category: 'Cloud & AI Tools', date: d(2, 8), account: 'Visa •• 4821' },
    { id: 'tx-24', title: 'Food & Coffee', merchant: 'Korzinka / B&B Coffee', amount: 342, type: 'expense', category: 'Food & Dining', date: d(2, 15), account: 'Uzcard •• 9014' },
    { id: 'tx-25', title: 'Conference & Books', merchant: 'O\'Reilly / DevFest', amount: 145, type: 'expense', category: 'Entertainment', date: d(2, 24), account: 'Visa •• 4821' },

    // 3 months ago
    { id: 'tx-26', title: 'Full-Stack Engineering Salary', merchant: 'TechNova Labs', amount: 2300, type: 'income', category: 'Salary', date: d(3, 5), account: 'Visa •• 4821' },
    { id: 'tx-27', title: 'EdTech CRM Feature Sprint', merchant: 'EduCore UZ', amount: 1200, type: 'income', category: 'Freelance', date: d(3, 18), account: 'Uzcard •• 9014' },
    { id: 'tx-28', title: 'Apartment Rent & Utilities', merchant: 'Mirzo Ulugbek Residence', amount: 680, type: 'expense', category: 'Housing', date: d(3, 2), account: 'Uzcard •• 9014' },
    { id: 'tx-29', title: 'Cloud & AI Subscriptions', merchant: 'Cursor / OpenAI / AWS', amount: 198, type: 'expense', category: 'Cloud & AI Tools', date: d(3, 10), account: 'Visa •• 4821' },
    { id: 'tx-30', title: 'Groceries & Restaurants', merchant: 'Korzinka', amount: 390, type: 'expense', category: 'Food & Dining', date: d(3, 14), account: 'Uzcard •• 9014' },
    { id: 'tx-31', title: 'Marketing & Portfolio SEO', merchant: 'Google Ads', amount: 160, type: 'expense', category: 'Marketing', date: d(3, 21), account: 'Visa •• 4821' },

    // 4 months ago
    { id: 'tx-32', title: 'Full-Stack Engineering Salary', merchant: 'TechNova Labs', amount: 2200, type: 'income', category: 'Salary', date: d(4, 5), account: 'Visa •• 4821' },
    { id: 'tx-33', title: 'Landing Page & Redesign', merchant: 'SilkRoad Digital', amount: 890, type: 'income', category: 'Freelance', date: d(4, 15), account: 'Payoneer USD' },
    { id: 'tx-34', title: 'Apartment Rent', merchant: 'Mirzo Ulugbek Residence', amount: 650, type: 'expense', category: 'Housing', date: d(4, 2), account: 'Uzcard •• 9014' },
    { id: 'tx-35', title: 'Food & Dining', merchant: 'Korzinka / Plov Center', amount: 350, type: 'expense', category: 'Food & Dining', date: d(4, 11), account: 'Uzcard •• 9014' },
    { id: 'tx-36', title: 'Cloud & API Credits', merchant: 'Vercel / Gemini API', amount: 172, type: 'expense', category: 'Cloud & AI Tools', date: d(4, 16), account: 'Visa •• 4821' },
    { id: 'tx-37', title: 'Transport & Maintenance', merchant: 'Yandex Go', amount: 135, type: 'expense', category: 'Transport', date: d(4, 23), account: 'Uzcard •• 9014' },

    // 5 months ago
    { id: 'tx-38', title: 'Full-Stack Engineering Salary', merchant: 'TechNova Labs', amount: 2200, type: 'income', category: 'Salary', date: d(5, 5), account: 'Visa •• 4821' },
    { id: 'tx-39', title: 'Shopify Theme Optimization', merchant: 'Nordic Apparel', amount: 640, type: 'income', category: 'Freelance', date: d(5, 19), account: 'Payoneer USD' },
    { id: 'tx-40', title: 'Apartment Rent', merchant: 'Mirzo Ulugbek Residence', amount: 650, type: 'expense', category: 'Housing', date: d(5, 2), account: 'Uzcard •• 9014' },
    { id: 'tx-41', title: 'Food & Groceries', merchant: 'Korzinka', amount: 320, type: 'expense', category: 'Food & Dining', date: d(5, 12), account: 'Uzcard •• 9014' },
    { id: 'tx-42', title: 'Cloud & Dev Tools', merchant: 'GitHub / Railway', amount: 155, type: 'expense', category: 'Cloud & AI Tools', date: d(5, 18), account: 'Visa •• 4821' },
    { id: 'tx-43', title: 'Entertainment & Fitness', merchant: 'BeFit Studio', amount: 118, type: 'expense', category: 'Entertainment', date: d(5, 25), account: 'Uzcard •• 9014' },
  ];
}

export const INITIAL_BUDGETS: BudgetLimit[] = [
  { category: 'Housing', limit: 700, color: '#6366f1' },
  { category: 'Food & Dining', limit: 420, color: '#06b6d4' },
  { category: 'Cloud & AI Tools', limit: 350, color: '#8b5cf6' },
  { category: 'Marketing', limit: 250, color: '#ec4899' },
  { category: 'Transport', limit: 160, color: '#f59e0b' },
  { category: 'Entertainment', limit: 180, color: '#10b981' },
];

export const INITIAL_GOALS: SavingsGoal[] = [
  {
    id: 'goal-emergency',
    title: 'Emergency Reserve (6 mo)',
    target: 12000,
    current: 8450,
    deadline: 'Jun 2027',
    color: '#10b981',
    icon: 'shield',
  },
  {
    id: 'goal-macbook',
    title: 'MacBook Pro M4 Max',
    target: 3600,
    current: 2680,
    deadline: 'Feb 2027',
    color: '#6366f1',
    icon: 'laptop',
  },
  {
    id: 'goal-etf',
    title: 'Index ETF Portfolio',
    target: 25000,
    current: 11900,
    deadline: 'Dec 2027',
    color: '#06b6d4',
    icon: 'trending',
  },
];
