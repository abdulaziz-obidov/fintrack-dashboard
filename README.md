# FinTrack — Smart Finance & AI Cashflow Analytics

A modern, Mercury/Linear-inspired personal and SaaS finance dashboard built with **React 19**, **TypeScript**, **Vite**, and **Tailwind CSS v4** — featuring crisp zero-dependency interactive SVG charts, **USD / UZS** live conversion, a **3-month AI cashflow forecast**, category budgets, savings goals, and CSV export.

## Features

- **KPI Summary Cards** — Net Balance, Total Income, Total Expenses, and Net Savings with trend badges and inline SVG sparklines.
- **Cashflow & 3-Month AI Forecast Chart** — Interactive smooth SVG area/line chart combining historical cashflow with a linear-trend + recurring-transaction forecast and confidence band.
- **AI Financial Insights Panel** — Live 90-day projected savings, top expense driver share, >80% budget alerts, average monthly burn rate, and cash runway calculation.
- **Category Breakdown & Editable Budgets** — Interactive SVG donut chart paired with progress bars and inline `-$50 / +$50` monthly budget limit controls.
- **Savings Goals** — Progress tracking with one-click top-ups persisted in `localStorage`.
- **Full Transaction Manager** — Search, filter by type/category, delete entries, add new income/expense items via modal, and export filtered records to **CSV**.
- **Multi-Currency & Theme Support** — Switch between `USD ($)` and `UZS (so'm)` and toggle Dark / Light mode anytime.

## Tech Stack

- **React 19** + **TypeScript**
- **Vite 8**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Lucide Icons**
- **Custom Interactive SVG Charts** (no heavy chart library bloat)

## Local Setup

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

Built by [Abdulaziz Obidov](https://github.com/abdulaziz-obidov).
