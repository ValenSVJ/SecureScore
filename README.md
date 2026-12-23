# SureScore — AI-Powered Credit Health & Improvement Platform

> **Understand Your Credit. Improve Your Financial Future.**

SureScore is a full-stack fintech web application built with **Next.js (App Router, JavaScript)**, **Tailwind CSS**, **Recharts**, **Prisma ORM**, and **SQLite**. Built as a Product Engineer / Full Stack Developer assignment for **Sure Financials (Vittancial Technovations Private Limited)**.

---

## Disclaimer

SureScore displays **simulated educational credit health indicators** (300–900 scale) computed from transparent, rule-based formulas over user-provided or synthetic demo data. **It does NOT replicate or claim to be an official CIBIL, Experian, Equifax, or CRIF bureau scoring algorithm.**

---

## Key Features

- **Premium Dark-First Fintech UI** (with optional Crisp Light mode): Obsidian charcoal glassmorphism, ambient blue/cyan/purple glows, semicircular glowing credit gauge, smooth responsive sidebar navigation, and Indian banking conventions (`₹ INR`, `en-IN` number formatting, `DD MMM YYYY` dates, EMI terminology).
- **Landing Page (`/`)**: Value proposition, interactive-style dashboard preview, feature highlights, 3-step explanation, benefits, and footer.
- **Secure Authentication (`/login`, `/register`)**: Password hashing with `bcryptjs`, signed `HttpOnly` JWT session cookies (`jose`), Zod validation, Next.js Edge middleware route protection, and optional one-click sample Indian demo profile population on registration.
- **Main Credit Dashboard (`/dashboard`)**:
  - Large semicircular **Credit Score Overview** gauge (simulated) with delta comparison & rating badge.
  - 5-factor Credit Health summary cards (Payment History, Utilization, Credit Age, Recent Enquiries, Credit Mix).
  - Historical **Credit Timeline** interactive area chart (`Recharts`) with `1M` / `3M` / `6M` / `All` backend filtering.
  - Credit Utilization bar with 30% guideline marker & per-card breakdown.
  - Payment Overview, Financial Overview, Tabbed **Your Credits / Enquiries** with slide-over **Payment Timeline Calendar**, Recent Activity feed, and Personalized Insights.
- **Credit Analysis (`/analysis`)**: Detailed 5-pillar diagnostic breakdown with status labels, factor sub-scores bar chart, why it matters, risks, recommended actions, and enquiry logging.
- **My Accounts (`/accounts`)**: Full database CRUD (Add, Edit, Delete) for Indian credit cards and loans with live recalculations of utilization, credit mix, and history snapshots.
- **Payment Tracker (`/payments`)**: Upcoming EMI & credit card bill reminders, overdue warnings, mark-as-paid flow (optionally reducing linked account balances), and full payment history.
- **Personalized Improvement Plan (`/improvement`)**: Dynamic, rule-based recommendations tailored to your actual SQLite records, priority badges, actionable steps, progress bar, and completion tracking.
- **Interactive Credit Simulator (`/simulator`)**: Real-time sliders for card paydowns, credit limit increases, on-time payment streaks, extra loan payments, and enquiry pauses with before-and-after metrics & Recharts comparison chart.
- **Credit Reports & Documents (`/reports`)**: Print-ready synthetic demo report viewer plus supporting document upload vault (`multipart/form-data`).
- **Profile & Settings (`/settings`)**: Personal profile editing, INR monthly income & target goal, Dark/Light theme switcher, demo data helper, and secure logout.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 14 (App Router, JavaScript), React 18, Tailwind CSS, Lucide React, Recharts |
| Backend | Next.js Route Handlers (REST-style APIs), Zod validation |
| Database | SQLite + Prisma ORM (`5.22.0`) |
| Auth | `bcryptjs` password hashing + `jose` signed `HttpOnly` JWT session cookies |

---

## Project Structure

```text
├── prisma/
│   ├── schema.prisma        # Relational SQLite schema (9 models)
│   └── seed.js              # Realistic Indian demo dataset seeder
├── src/
│   ├── app/
│   │   ├── api/             # REST API Route Handlers (auth, credit, accounts, payments, etc.)
│   │   ├── dashboard/       # Main credit health dashboard
│   │   ├── analysis/        # 5-factor credit analysis & enquiries
│   │   ├── accounts/        # Loans & credit cards CRUD
│   │   ├── payments/        # Upcoming dues & payment history tracker
│   │   ├── improvement/     # Personalized action plan with completion tracking
│   │   ├── simulator/       # Interactive hypothetical scenario simulator
│   │   ├── reports/         # Demo credit report viewer & document vault
│   │   ├── settings/        # Profile, theme toggle & preferences
│   │   ├── login/           # Sign in page
│   │   ├── register/        # Sign up page (with optional demo data checkbox)
│   │   └── page.js          # Landing page
│   ├── components/          # Reusable UI (AppShell, ScoreGauge, Logo, ThemeProvider, Toast, etc.)
│   ├── lib/                 # Credit engine, Prisma client, auth, validators, utilities
│   └── middleware.js        # Route protection for private dashboard routes
├── .env.example
└── package.json
```

---

## Setup & Installation

### 1. Prerequisites
- **Node.js** 18+ (tested on Node 24)
- **npm** 9+

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Update `AUTH_SECRET` to a secure random string in production.

### 4. Set Up SQLite Database & Seed Demo Data
```bash
npm run db:setup
```
Or run step-by-step:
```bash
npx prisma generate
npx prisma db push
node prisma/seed.js
```

### 5. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 6. Production Build Check
```bash
npm run build
npm start
```

---

## Demo Login Credentials

Use the **Autofill** button on `/login`, or enter:

- **Email:** `arjun.mehta@surescore.in`
- **Password:** `Demo@1234`

Demo profile highlights:
- Simulated Credit Health Index: **~730 (Good)**
- Total Credit Limit: **₹1,00,000** (HDFC Millennia ₹60,000 + ICICI Amazon Pay ₹40,000)
- Card Balance: **₹30,000** (**30% utilization**)
- Payment History: **~98% on-time** (47 on-time, 1 delayed)
- Active Loans: **1** (SBI Auto Loan, ₹13,450/mo EMI) + 1 closed Bajaj Finserv consumer loan
- Credit History Age: **~5.1 years**
- Recent Hard Enquiries: **2** (within 6 months)

---

## Credit Health Analysis Engine (`src/lib/creditEngine.js`)

Transparent weighted formula (0–100 sub-scores mapped to a 300–900 educational scale):

- **Payment History (35%)**: `(on-time / total recorded) × 100`, penalizing late/missed/overdue records.
- **Credit Utilization (30%)**: `(active card balance / active card limit) × 100`.
- **Length of Credit History (15%)**: Derived from the oldest account opening date.
- **Credit Mix (10%)**: Diversity across revolving cards, installment loans, and secured/unsecured accounts.
- **Recent Credit Enquiries (10%)**: Count of hard enquiries in the last 180 days.

---

## API Overview

- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- **Credit**: `GET /api/credit/overview`, `GET /api/credit/analysis`, `GET /api/credit/history?range=1M|3M|6M|ALL`, `GET /api/credit/utilization`, `POST /api/credit/simulate`
- **Accounts**: `GET/POST /api/accounts`, `GET/PUT/DELETE /api/accounts/[id]`
- **Payments**: `GET/POST /api/payments?type=upcoming|history`, `PUT/DELETE /api/payments/[id]`
- **Enquiries**: `GET/POST /api/enquiries`, `DELETE /api/enquiries/[id]`
- **Recommendations**: `GET/POST /api/recommendations`, `PATCH /api/recommendations/[id]`
- **Documents**: `GET/POST /api/documents`, `DELETE /api/documents/[id]`
- **Profile & Demo**: `GET/PUT /api/profile`, `POST /api/demo/populate`

All protected endpoints verify the signed session cookie server-side and scope every Prisma query strictly by `session.userId`.
