import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  Sparkles,
  SlidersHorizontal,
  Activity,
  CalendarClock,
  CreditCard,
  TrendingUp,
  CheckCircle2,
  Lock,
  IndianRupee,
  BarChart3,
  SunMedium,
} from "lucide-react";
import Logo from "@/components/Logo";
import ScoreGauge from "@/components/ScoreGauge";

const FEATURES = [
  {
    icon: Activity,
    title: "5-Factor Credit Analysis",
    desc: "Break down Payment History, Utilization, Credit Age, Credit Mix, and Hard Enquiries with clear green, amber, and red health statuses.",
    color: "from-blue-500 to-cyan-400",
  },
  {
    icon: Sparkles,
    title: "Personalized Improvement Plan",
    desc: "Explainable rule-based action steps tailored to your actual Indian credit cards, EMIs, and due dates—with progress completion tracking.",
    color: "from-purple-500 to-pink-400",
  },
  {
    icon: SlidersHorizontal,
    title: "Interactive Credit Simulator",
    desc: "Test hypothetical paydowns, limit increases, on-time streaks, and enquiry pauses side-by-side before taking real financial action.",
    color: "from-cyan-500 to-emerald-400",
  },
  {
    icon: CalendarClock,
    title: "EMI & Bill Payment Tracker",
    desc: "Track upcoming HDFC, ICICI, or SBI EMIs and card bills with overdue warnings, payment history, and a monthly streak calendar.",
    color: "from-amber-500 to-orange-400",
  },
  {
    icon: CreditCard,
    title: "Unified Accounts Manager",
    desc: "Manage credit cards, auto loans, home loans, and consumer durables in one secure dashboard with instant utilization recalculations.",
    color: "from-indigo-500 to-blue-400",
  },
  {
    icon: ShieldCheck,
    title: "Transparent & Privacy-First",
    desc: "Synthetic demo profiles, bcrypt-hashed passwords, protected routes, and zero misleading claims about proprietary CIBIL formulas.",
    color: "from-emerald-500 to-teal-400",
  },
];

const STEPS = [
  {
    num: "01",
    question: "What is my current credit health?",
    title: "Connect or load your profile",
    desc: "Add your Indian credit cards, loans, and payment logs—or start instantly with our realistic ₹1,00,000 limit demo profile.",
  },
  {
    num: "02",
    question: "What factors are affecting my score?",
    title: "Pinpoint high-impact levers",
    desc: "Our transparent JS analysis engine evaluates utilization, repayment consistency, history age, mix, and recent hard enquiries.",
  },
  {
    num: "03",
    question: "What actions can I take to improve?",
    title: "Simulate & execute your plan",
    desc: "Preview hypothetical outcomes inside the Credit Simulator, complete personalized checklist items, and track every EMI on time.",
  },
];

const BENEFITS = [
  "Spot high card utilization before statement generation raises reported balances.",
  "Never miss a monthly EMI or credit card bill with visual due-date reminders.",
  "Understand how hard enquiries cluster and when to pause new applications.",
  "Qualify for better home loan and auto loan interest rates over time.",
  "Distinguish simulated health indicators clearly from official bureau scores.",
  "Monitor everything cleanly in dark obsidian mode or crisp light mode.",
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink overflow-x-clip">
      {/* Ambient Hero Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[540px] w-[960px] rounded-full bg-blue-600/18 blur-[120px]" />
        <div className="absolute top-[30%] -right-32 h-[420px] w-[420px] rounded-full bg-purple-600/15 blur-[110px]" />
        <div className="absolute bottom-[10%] -left-24 h-[380px] w-[380px] rounded-full bg-cyan-500/10 blur-[110px]" />
      </div>

      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-canvas/75 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link href="/">
            <Logo />
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-ink-secondary">
            <a href="#features" className="hover:text-ink transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-ink transition-colors">
              How It Works
            </a>
            <a href="#benefits" className="hover:text-ink transition-colors">
              Benefits
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/login" className="btn-secondary !py-2 !px-4 text-xs sm:text-sm">
              Sign In
            </Link>
            <Link href="/register" className="btn-primary !py-2 !px-4 text-xs sm:text-sm">
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-5 sm:px-8 pt-14 sm:pt-20 pb-16 sm:pb-24">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1.5 text-xs font-medium text-blue-300">
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
              Built for Indian Credit Health · INR, EMI & CIBIL-ready
            </div>

            <h1 className="font-display text-4xl sm:text-5xl xl:text-[60px] font-bold leading-[1.08] tracking-tight text-ink">
              Your Credit Journey{" "}
              <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-purple-400 bg-clip-text text-transparent">
                Starts Here.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-ink-secondary leading-relaxed max-w-xl">
              Understand Your Credit. Improve Your Financial Future. SureScore goes beyond a single
              number—diagnosing what impacts your credit profile, recommending clear actions, and
              letting you simulate financial decisions before you make them.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link href="/register" className="btn-primary !px-6 !py-3 text-sm sm:text-base">
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="#features" className="btn-secondary !px-6 !py-3 text-sm sm:text-base">
                Explore Features
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-emerald-400" />
                bcrypt-secured authentication
              </span>
              <span className="inline-flex items-center gap-1.5">
                <IndianRupee className="h-3.5 w-3.5 text-cyan-400" />
                Indian banking examples
              </span>
              <span className="inline-flex items-center gap-1.5">
                <SunMedium className="h-3.5 w-3.5 text-amber-400" />
                Dark & light themes
              </span>
            </div>
          </div>

          {/* Right Product Dashboard Preview */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-[560px]">
              <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-tr from-blue-600/25 via-purple-500/20 to-cyan-400/20 blur-2xl -z-10" />
              <div className="rounded-3xl border border-white/10 bg-[#080b12]/90 p-4 sm:p-5 shadow-2xl backdrop-blur-2xl">
                {/* Mock Window Header */}
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/[0.08]">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
                    <span className="ml-2 text-xs font-medium text-slate-400">
                      SureScore Dashboard Preview
                    </span>
                  </div>
                  <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                    Simulated Demo
                  </span>
                </div>

                {/* Inner Layout */}
                <div className="grid sm:grid-cols-12 gap-4">
                  {/* Gauge Card */}
                  <div className="sm:col-span-7 hero-score-card rounded-2xl p-4">
                    <div className="flex items-center justify-between text-xs text-slate-300 mb-1">
                      <span className="font-medium">Credit Score Overview</span>
                      <span className="text-[10px] text-slate-400">Updated today</span>
                    </div>
                    <ScoreGauge score={730} delta={6} size={240} compact />
                  </div>

                  {/* Mini KPI Column */}
                  <div className="sm:col-span-5 flex flex-col gap-3">
                    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3.5">
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>Payment History</span>
                        <span className="h-2 w-2 rounded-full bg-emerald-400" />
                      </div>
                      <div className="mt-1 font-display text-xl font-bold text-white tabular-nums">
                        98% <span className="text-xs font-medium text-emerald-400">On-Time</span>
                      </div>
                      <div className="mt-2 flex gap-1">
                        {[1, 1, 1, 1, 1, 0, 1, 1, 1, 1].map((ok, i) => (
                          <span
                            key={i}
                            className={`h-1.5 flex-1 rounded-full ${
                              ok ? "bg-emerald-400/90" : "bg-amber-400/90"
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3.5">
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>Credit Utilization</span>
                        <span className="text-cyan-300 font-semibold">30%</span>
                      </div>
                      <div className="mt-1 text-sm font-semibold text-white tabular-nums">
                        ₹30,000 <span className="text-xs font-normal text-slate-400">/ ₹1,00,000</span>
                      </div>
                      <div className="mt-2.5 h-2 w-full rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full w-[30%] rounded-full bg-gradient-to-r from-blue-500 to-cyan-400" />
                      </div>
                    </div>

                    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3.5 flex items-center justify-between">
                      <div>
                        <div className="text-[11px] text-slate-400">Active Accounts</div>
                        <div className="mt-0.5 text-sm font-semibold text-white">2 Cards · 1 Loan</div>
                      </div>
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-500/20 text-purple-300">
                        <TrendingUp className="h-4 w-4" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Mini Recommendation Strip */}
                <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-blue-500/25 bg-blue-500/10 px-4 py-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Sparkles className="h-4 w-4 text-cyan-300 shrink-0" />
                    <span className="text-xs text-slate-200 truncate">
                      <strong className="text-white">Next best action:</strong> Drop card spend by ₹10,000 to hit 20% utilization.
                    </span>
                  </div>
                  <Link
                    href="/register"
                    className="shrink-0 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
                  >
                    Try Demo →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="border-y border-line bg-surface/40 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: "Analysis Factors", val: "5 Core Pillars", sub: "Transparent weighted index" },
            { label: "Interactive Engine", val: "Live Simulator", sub: "Before & after comparisons" },
            { label: "Currency & Format", val: "₹ INR · EMI", sub: "Built for Indian borrowers" },
            { label: "Data Persistence", val: "SQLite + Prisma", sub: "Full-stack real CRUD" },
          ].map((item) => (
            <div key={item.label} className="space-y-1">
              <div className="text-xs uppercase tracking-wider text-ink-muted">{item.label}</div>
              <div className="font-display text-xl sm:text-2xl font-bold text-ink">{item.val}</div>
              <div className="text-xs text-ink-secondary">{item.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="mx-auto max-w-7xl px-5 sm:px-8 py-20 sm:py-24">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-cyan-400">
            <BarChart3 className="h-4 w-4" />
            Platform Capabilities
          </div>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            Everything you need to master your credit health
          </h2>
          <p className="mt-3 text-sm sm:text-base text-ink-secondary">
            Engineered as a complete full-stack fintech product—every chart, insight, and simulation
            reads directly from your database records.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="glass-card-hover p-6 flex flex-col">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${f.color} text-white shadow-lg`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-display text-lg font-semibold text-ink">{f.title}</h3>
                <p className="mt-2 text-sm text-ink-secondary leading-relaxed flex-1">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-t border-line bg-surface/30 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-2xl mb-14">
            <div className="text-xs font-semibold uppercase tracking-widest text-blue-400">
              How SureScore Works
            </div>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
              Three questions. One clear dashboard.
            </h2>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {STEPS.map((s) => (
              <div key={s.num} className="glass-card p-7 relative overflow-hidden">
                <span className="font-display text-5xl font-bold text-blue-500/15 absolute top-4 right-5 select-none">
                  {s.num}
                </span>
                <div className="inline-block rounded-lg border border-blue-500/25 bg-blue-500/10 px-2.5 py-1 text-[11px] font-medium text-blue-300">
                  {s.question}
                </div>
                <h3 className="mt-5 font-display text-xl font-semibold text-ink">{s.title}</h3>
                <p className="mt-2.5 text-sm text-ink-secondary leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="mx-auto max-w-7xl px-5 sm:px-8 py-20 sm:py-24">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-4">
            <div className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
              Why Monitor Credit Health
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
              Build habits that lower your cost of borrowing
            </h2>
            <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
              Healthy credit unlocks lower interest rates, higher card limits, and smoother loan
              approvals. SureScore turns opaque credit advice into weekly, actionable visibility.
            </p>
            <div className="pt-2">
              <Link href="/register" className="btn-primary !px-6 !py-3">
                Launch Your Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
            {BENEFITS.map((b) => (
              <div key={b} className="glass-card p-4 flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                <span className="text-sm text-ink-secondary leading-relaxed">{b}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="mx-auto max-w-7xl px-5 sm:px-8 pb-20">
        <div className="hero-score-card rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden">
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-white">
            Ready to inspect your simulated credit health?
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-xl mx-auto">
            Create an account in seconds with a realistic demo profile—or sign in as our sample user
            to explore every feature right away.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
            <Link href="/register" className="btn-primary !px-6 !py-3">
              Get Started Free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-medium text-white hover:bg-white/10 transition-colors"
            >
              Sign In to Demo Account
            </Link>
          </div>
          <p className="mt-6 text-[11px] text-slate-400">
            Disclaimer: SureScore displays simulated educational credit health indicators using
            synthetic demo data. It is not an official CIBIL, Experian, Equifax, or CRIF bureau score.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-line py-10">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Logo size="sm" />
          <div className="flex flex-wrap items-center gap-6 text-xs text-ink-muted">
            <a href="#features" className="hover:text-ink transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-ink transition-colors">
              How It Works
            </a>
            <Link href="/login" className="hover:text-ink transition-colors">
              Sign In
            </Link>
            <Link href="/register" className="hover:text-ink transition-colors">
              Register
            </Link>
          </div>
          <p className="text-xs text-ink-muted">
            © {new Date().getFullYear()} SureScore · Built for Sure Financials Assignment
          </p>
        </div>
      </footer>
    </div>
  );
}
