<div align="center">

  <img src="./docs/surescore-logo.svg" alt="SureScore Logo" width="56" height="56" />

  <br />

  <h1>SURESCORE</h1>

  <p>
    <strong>Understand Your Credit. Improve Your Financial Future.</strong>
    <br />
    <sub>AI-Powered Credit Health &amp; Improvement Platform</sub>
  </p>

  <hr />

  <p>
    SureScore is a fintech platform that helps users understand their credit health, track payments, identify financial risks and make smarter financial decisions through personalized insights.
  </p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-14-000000?style=flat&amp;logo=nextdotjs&amp;logoColor=white" alt="Next.js" />
    <img src="https://img.shields.io/badge/React-18-61DAFB?style=flat&amp;logo=react&amp;logoColor=0b0f19" alt="React" />
    <img src="https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=flat&amp;logo=javascript&amp;logoColor=0b0f19" alt="JavaScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat&amp;logo=tailwindcss&amp;logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Prisma-5.22-2D3748?style=flat&amp;logo=prisma&amp;logoColor=white" alt="Prisma" />
    <img src="https://img.shields.io/badge/SQLite-Local_DB-003B57?style=flat&amp;logo=sqlite&amp;logoColor=white" alt="SQLite" />
    <img src="https://img.shields.io/badge/Recharts-2.15-22B5BF?style=flat" alt="Recharts" />
  </p>

  <hr />

  <p>
    <a href="#overview">Overview</a> &nbsp;|&nbsp;
    <a href="#features">Features</a> &nbsp;|&nbsp;
    <a href="#screenshots">Screenshots</a> &nbsp;|&nbsp;
    <a href="#tech-stack">Tech Stack</a> &nbsp;|&nbsp;
    <a href="#installation">Installation</a>
  </p>

  <p>
    <img src="./Homepage-img.png" alt="SureScore Homepage" width="900" />
  </p>

  <p><sub><em>SureScore – Your Credit Journey Starts Here.</em></sub></p>

</div>

---

## Overview

Most borrowers only ever see a single three-digit credit score with little context on what drives it or what to do next. **SureScore** solves that by turning raw credit card, loan, payment, and enquiry records into clear, explainable diagnostics built around Indian financial conventions (`₹ INR`, `en-IN` formatting, `DD MMM YYYY` dates, and EMI tracking).

The platform answers three practical questions for every user:

1. **What is my current credit health?** — View a simulated 300–900 credit health index, rating band, historical trend, and overall debt summary.
2. **What factors are affecting my credit score?** — Inspect five weighted pillars (payment history, utilization, credit age, credit mix, and recent enquiries) with clear status indicators.
3. **What actions can I take to improve?** — Follow personalized, data-driven recommendations and test hypothetical changes inside the interactive simulator before acting.

---

## Features

| Feature | Status | Description |
| --- | --- | --- |
| Credit Health Dashboard | Implemented | Unified dashboard with hero gauge, 5-factor summary cards, historical area chart, and recent activity feed. |
| Credit Score Overview | Implemented | Semicircular SVG gauge displaying a simulated 300–900 health index, rating badge, delta comparison, and update timestamp. |
| Credit Analysis | Implemented | Five-pillar diagnostic breakdown with status labels, factor sub-scores bar chart, risks, actions, and enquiry logging. |
| Payment History | Implemented | Full log of recorded card bill and EMI payments with calculated on-time percentage. |
| Payment Calendar | Implemented | Monthly payment timeline grid inside the account detail slide-over panel showing on-time, late, missed, and upcoming marks. |
| Credit Utilization Tracker | Implemented | Combined and per-card utilization progress bars with a 30% guideline marker and paydown targets. |
| Personalized Improvement Plan | Implemented | Transparent rule-engine recommendations tailored to live database records, priority tags, action steps, and completion tracking. |
| Credit Simulator | Implemented | Interactive sliders and presets for paydowns, limit increases, on-time streaks, extra loan payments, and enquiry pauses with before/after charts. |
| Loans and Credit Card Management | Implemented | Full SQLite CRUD for active and closed Indian credit cards and loans with immediate recalculation of credit metrics. |
| Payment Reminders | Implemented | Upcoming due-date tracker with overdue indicators and an in-app notification dropdown in the top bar. |
| Credit Health Insights | Implemented | Prioritized next-best actions surfaced directly on the dashboard from the recommendation engine. |
| Credit Report Error Detection | Planned | Automated bureau-report discrepancy detection is not yet implemented; the app currently provides a synthetic demo report viewer and document vault. |
| User Authentication | Implemented | Registration, login, logout, `bcryptjs` password hashing, signed `HttpOnly` JWT cookies via `jose`, and Edge middleware route protection. |
| Dark and Light Themes | Implemented | Default dark obsidian glassmorphic theme with an optional crisp light theme persisted per user profile. |

---

## Screenshots

<p align="center">
  <img src="./Homepage-img.png" alt="SureScore Landing Page and Dashboard Preview" width="880" />
  <br />
  <sub><em>Landing page featuring the SureScore hero section and interactive-style Credit Score Overview preview.</em></sub>
</p>

> Additional screenshots for `/dashboard`, `/analysis`, `/simulator`, `/payments`, and `/reports` can be added under `docs/` as the project is showcased.

---

## Tech Stack

All dependencies verified against `package.json`:

| Layer | Technologies |
| --- | --- |
| **Frontend** | Next.js (`14.2.25`, App Router), React.js (`18.3.1`), JavaScript, Tailwind CSS (`3.4.17`), Lucide React (`0.469.0`), Recharts (`2.15.0`) |
| **Backend** | Next.js Route Handlers (REST-style API endpoints), server-side JavaScript, Zod (`3.24.1`) for request validation |
| **Database** | SQLite, Prisma ORM (`5.22.0` / `@prisma/client`) |
| **Authentication** | `bcryptjs` (`2.4.3`) for password hashing, `jose` (`5.9.6`) for signed `HttpOnly` JWT session cookies, Next.js Edge middleware |
| **Development** | npm, Git, GitHub, VS Code |

---

## Architecture

```mermaid
flowchart LR
    U[User] --> N[Next.js Application]
    N --> A[API Route Handlers & Business Logic]
    A --> P[Prisma ORM]
    P --> D[(SQLite Database)]
```

1. **User** interacts with responsive Next.js App Router pages (landing, dashboard, analysis, accounts, payments, improvement plan, simulator, reports, settings).
2. **Next.js Application** enforces route protection through `src/middleware.js` and renders reusable React UI components with Tailwind CSS and Recharts.
3. **API Route Handlers & Business Logic** (`src/app/api/*`, `src/lib/creditEngine.js`, `src/lib/creditService.js`) validate inputs with Zod, verify session ownership, run transparent credit calculations, and generate recommendations and simulations.
4. **Prisma ORM** persists and queries all user-scoped relational models defined in `prisma/schema.prisma`.
5. **SQLite Database** stores accounts, payments, enquiries, credit history snapshots, recommendations, activity logs, profiles, and uploaded document metadata locally.

---

## Installation

### Prerequisites

- Node.js 18+
- npm 9+

### 1. Clone the repository

```bash
git clone https://github.com/ValenSVJ/SecureScore.git
cd SecureScore
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Default `.env` values:

```env
DATABASE_URL="file:./dev.db"
AUTH_SECRET="replace-with-a-secure-random-32-byte-secret"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 4. Set up the database and run schema sync

```bash
npx prisma generate
npx prisma db push
```

> **Note:** This repository uses `prisma db push` (rather than committed migration files) to sync `prisma/schema.prisma` with the local SQLite database.

### 5. Seed demo data

```bash
node prisma/seed.js
```

Or run steps 4 and 5 together using the npm script in `package.json`:

```bash
npm run db:setup
```

### 6. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Optional: Production build

```bash
npm run build
npm start
```

### Demo Account

Use the **Autofill** button on `/login`, or sign in with:

- **Email:** `arjun.mehta@surescore.in`
- **Password:** `Demo@1234`

---

## Demo Disclaimer

All credit scores, account balances, statements, reports, and financial figures shown in **SureScore** are **simulated educational indicators built from synthetic demo data** (or user-entered test records). SureScore does **not** connect to official credit bureaus and does **not** replicate CIBIL's proprietary scoring algorithm. Simulated score outputs should not be treated as official CIBIL, Experian, Equifax, or CRIF bureau scores or as financial advice.

---

<div align="center">
  <sub>Built with SureScore as a full-stack fintech project assignment for Sure Financials.</sub>
</div>
