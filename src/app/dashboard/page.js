"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import {
  ArrowUpRight,
  ChevronRight,
  CreditCard,
  Landmark,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  CalendarClock,
  CheckCircle2,
  Search,
  Clock,
  Layers,
  TrendingUp,
  Info,
  X,
  Plus,
  RefreshCw,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import ScoreGauge from "@/components/ScoreGauge";
import { useToast } from "@/components/ToastProvider";
import {
  formatINR,
  formatDateIN,
  ACCOUNT_TYPE_LABELS,
  ENQUIRY_TYPE_LABELS,
  getDaysUntil,
} from "@/lib/utils";

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-xl border border-white/15 bg-[#0b0f19]/95 px-3.5 py-2.5 shadow-2xl backdrop-blur-xl text-xs">
      <div className="font-semibold text-white">{formatDateIN(d.recordedAt)}</div>
      <div className="mt-1 flex items-center gap-2 text-slate-300">
        <span>Simulated Score:</span>
        <span className="font-bold text-cyan-300 tabular-nums">{d.score}</span>
        {d.eventDelta ? (
          <span className={d.eventDelta > 0 ? "text-emerald-400 font-semibold" : "text-rose-400 font-semibold"}>
            ({d.eventDelta > 0 ? `+${d.eventDelta}` : d.eventDelta})
          </span>
        ) : null}
      </div>
      <div className="text-slate-400">Utilization: {d.utilizationPct}% · On-Time: {d.onTimeRate}%</div>
      {d.eventTitle && (
        <div className="mt-1 border-t border-white/10 pt-1 text-[11px] text-blue-300">
          {d.eventTitle}
        </div>
      )}
    </div>
  );
}

function StatusDot({ status }) {
  const map = {
    excellent: "bg-emerald-400",
    good: "bg-blue-400",
    warning: "bg-amber-400",
    risk: "bg-rose-400",
    neutral: "bg-slate-400",
  };
  return <span className={`h-2 w-2 rounded-full ${map[status] || "bg-slate-400"}`} />;
}

export default function DashboardPage() {
  const { toast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [range, setRange] = useState("ALL");
  const [historySeries, setHistorySeries] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [creditTab, setCreditTab] = useState("ACCOUNTS"); // ACCOUNTS | ENQUIRIES
  const [accountFilter, setAccountFilter] = useState("ALL"); // ALL | ACTIVE | CLOSED
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [populating, setPopulating] = useState(false);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/credit/overview");
      if (!res.ok) throw new Error("Could not load dashboard overview.");
      const json = await res.json();
      setData(json);
      setHistorySeries(json.history || []);
    } catch (e) {
      setError(e.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleRangeChange = async (nextRange) => {
    setRange(nextRange);
    setHistoryLoading(true);
    try {
      const res = await fetch(`/api/credit/history?range=${nextRange}`);
      if (res.ok) {
        const json = await res.json();
        setHistorySeries(json.history || []);
      }
    } finally {
      setHistoryLoading(false);
    }
  };

  const handlePopulateDemo = async () => {
    setPopulating(true);
    try {
      const res = await fetch("/api/demo/populate", { method: "POST" });
      if (!res.ok) throw new Error("Failed to load demo profile");
      toast("Sample Indian credit profile loaded!");
      await loadOverview();
    } catch {
      toast("Could not load demo profile.", "error");
    } finally {
      setPopulating(false);
    }
  };

  if (loading) {
    return (
      <AppShell title="Credit Dashboard" subtitle="Loading your credit health profile...">
        <div className="grid lg:grid-cols-12 gap-5 animate-pulse">
          <div className="lg:col-span-5 h-[360px] rounded-2xl bg-surface-elevated" />
          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-[172px] rounded-2xl bg-surface-elevated" />
            ))}
          </div>
          <div className="lg:col-span-4 h-[280px] rounded-2xl bg-surface-elevated" />
          <div className="lg:col-span-8 h-[280px] rounded-2xl bg-surface-elevated" />
        </div>
      </AppShell>
    );
  }

  if (error || !data) {
    return (
      <AppShell title="Credit Dashboard">
        <div className="glass-card p-10 text-center max-w-lg mx-auto my-12">
          <AlertTriangle className="h-10 w-10 text-rose-400 mx-auto" />
          <h2 className="mt-4 font-display text-lg font-semibold text-ink">Unable to load dashboard</h2>
          <p className="mt-1 text-sm text-ink-secondary">{error || "Please try again."}</p>
          <button onClick={loadOverview} className="btn-primary mt-5">
            <RefreshCw className="h-4 w-4" />
            Retry
          </button>
        </div>
      </AppShell>
    );
  }

  if (!data.hasData) {
    return (
      <AppShell title="Credit Dashboard" subtitle="Get started by adding accounts or loading sample data">
        <div className="glass-card p-10 sm:p-14 text-center max-w-2xl mx-auto my-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-glow-blue">
            <Sparkles className="h-7 w-7" />
          </div>
          <h2 className="mt-5 font-display text-2xl font-bold text-ink">
            Welcome to SureScore!
          </h2>
          <p className="mt-2 text-sm text-ink-secondary leading-relaxed">
            You haven&apos;t added any credit cards or loans yet. Add your own financial accounts
            to start tracking, or populate our realistic Indian demo profile (₹1,00,000 limit, 30%
            utilization, 98% on-time payments, ~730 simulated score).
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button onClick={handlePopulateDemo} disabled={populating} className="btn-primary">
              <Sparkles className="h-4 w-4" />
              {populating ? "Populating..." : "Load Sample Demo Profile"}
            </button>
            <Link href="/accounts" className="btn-secondary">
              <Plus className="h-4 w-4" />
              Add First Account
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  const {
    simulatedScore,
    scoreDelta,
    previousScore,
    lastUpdated,
    utilization,
    payment,
    age,
    mix,
    enquiries,
    financialOverview,
    upcomingPayments,
    recentActivities,
    recommendations,
    accounts,
    recentEnquiryList,
    allPaymentsForCalendar,
  } = data;

  const filteredAccounts = accounts.filter((a) => {
    if (accountFilter === "ACTIVE") return a.status === "ACTIVE";
    if (accountFilter === "CLOSED") return a.status === "CLOSED";
    return true;
  });

  const topRecs = recommendations.filter((r) => r.status === "PENDING").slice(0, 3);
  const chartData = historySeries.map((h) => ({
    ...h,
    label: formatDateIN(h.recordedAt, "monthYear"),
  }));

  return (
    <AppShell
      title="Your Credit Dashboard"
      subtitle="Monitor factors, track EMIs, and plan actions to improve your credit health."
    >
      {/* Subtle disclaimer strip */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-500/20 bg-blue-500/[0.06] px-4 py-2 text-xs text-ink-secondary">
        <span className="inline-flex items-center gap-2">
          <Info className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
          <span>
            <strong className="text-ink">Simulated Indicator:</strong> Scores shown on SureScore are
            educational health estimates built from your tracked data — not official CIBIL bureau scores.
          </span>
        </span>
        <Link href="/analysis" className="font-semibold text-blue-400 hover:underline shrink-0">
          How it&apos;s calculated →
        </Link>
      </div>

      {/* ROW 1: Hero Score Gauge + 2x2 Credit Health Summary */}
      <div className="grid lg:grid-cols-12 gap-5">
        {/* Hero Score Card (Primary inspiration: Image 1) */}
        <div className="lg:col-span-5 hero-score-card rounded-3xl p-5 sm:p-6 flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-start justify-between gap-2 z-10">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Credit Score Overview
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Updated {formatDateIN(lastUpdated)}
                {previousScore ? ` · Prev: ${previousScore}` : ""}
              </p>
            </div>
            <span className="rounded-full border border-cyan-400/30 bg-cyan-500/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-200">
              Simulated
            </span>
          </div>

          <div className="my-4 z-10">
            <ScoreGauge score={simulatedScore} delta={scoreDelta} size={295} />
          </div>

          <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/10 z-10">
            <Link
              href="/analysis"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200 hover:text-white transition-colors"
            >
              View Score Breakdown
              <ChevronRight className="h-4 w-4 text-cyan-300" />
            </Link>
            <Link
              href="/simulator"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20 transition-colors"
            >
              Simulate Changes
            </Link>
          </div>
        </div>

        {/* Right 2x2 Summary KPI Cards + Credit Mix Bar */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="grid sm:grid-cols-2 gap-4 flex-1">
            {/* Payment History */}
            <Link href="/analysis" className="glass-card-hover p-5 flex flex-col justify-between group">
              <div className="flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <ArrowUpRight className="h-4 w-4 text-ink-muted group-hover:text-blue-400 transition-colors" />
              </div>
              <div className="mt-4">
                <div className="flex items-center gap-1.5 text-xs text-ink-secondary">
                  <StatusDot status={payment.status} />
                  Payment History
                </div>
                <div className="mt-1 font-display text-2xl font-bold text-ink tabular-nums">
                  {payment.onTimeRate}%{" "}
                  <span className="text-sm font-medium text-emerald-400">On-Time</span>
                </div>
                <div className="mt-2.5 flex items-center gap-1">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <span
                      key={i}
                      className={`h-1.5 flex-1 rounded-full ${
                        i === 4 && payment.lateCount > 0
                          ? "bg-amber-400"
                          : i === 2 && payment.missedCount > 0
                          ? "bg-rose-400"
                          : "bg-emerald-400/90"
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-2 text-[11px] text-ink-muted">
                  {payment.onTimeCount}/{payment.totalRecorded} recorded payments paid on time
                </p>
              </div>
            </Link>

            {/* Credit Utilization */}
            <Link href="/analysis" className="glass-card-hover p-5 flex flex-col justify-between group">
              <div className="flex items-start justify-between">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                    utilization.utilizationPct > 50
                      ? "bg-rose-500/15 text-rose-400"
                      : utilization.utilizationPct > 30
                      ? "bg-amber-500/15 text-amber-400"
                      : "bg-cyan-500/15 text-cyan-400"
                  }`}
                >
                  <CreditCard className="h-5 w-5" />
                </div>
                <ArrowUpRight className="h-4 w-4 text-ink-muted group-hover:text-blue-400 transition-colors" />
              </div>
              <div className="mt-4">
                <div className="flex items-center gap-1.5 text-xs text-ink-secondary">
                  <StatusDot status={utilization.status} />
                  Credit Utilization
                </div>
                <div className="mt-1 font-display text-2xl font-bold text-ink tabular-nums">
                  {utilization.utilizationPct}%{" "}
                  <span className="text-sm font-medium text-ink-secondary">{utilization.label}</span>
                </div>
                <div className="mt-2.5 h-1.5 w-full rounded-full bg-surface-muted overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      utilization.utilizationPct > 50
                        ? "bg-gradient-to-r from-orange-500 to-rose-500"
                        : utilization.utilizationPct > 30
                        ? "bg-gradient-to-r from-amber-400 to-orange-500"
                        : "bg-gradient-to-r from-blue-500 to-cyan-400"
                    }`}
                    style={{ width: `${Math.min(100, utilization.utilizationPct)}%` }}
                  />
                </div>
                <p className="mt-2 text-[11px] text-ink-muted tabular-nums">
                  {formatINR(utilization.totalBalance)} of {formatINR(utilization.totalLimit)} used
                </p>
              </div>
            </Link>

            {/* Credit History Age */}
            <Link href="/analysis" className="glass-card-hover p-5 flex flex-col justify-between group">
              <div className="flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/15 text-purple-400">
                  <Clock className="h-5 w-5" />
                </div>
                <ArrowUpRight className="h-4 w-4 text-ink-muted group-hover:text-blue-400 transition-colors" />
              </div>
              <div className="mt-4">
                <div className="flex items-center gap-1.5 text-xs text-ink-secondary">
                  <StatusDot status={age.status} />
                  Credit History Age
                </div>
                <div className="mt-1 font-display text-2xl font-bold text-ink tabular-nums">
                  {age.displayAge}
                </div>
                <p className="mt-2 text-[11px] text-ink-muted truncate">
                  Average {age.averageYears} yrs · {age.label}
                </p>
              </div>
            </Link>

            {/* Recent Enquiries */}
            <Link href="/analysis" className="glass-card-hover p-5 flex flex-col justify-between group">
              <div className="flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                  <Search className="h-5 w-5" />
                </div>
                <ArrowUpRight className="h-4 w-4 text-ink-muted group-hover:text-blue-400 transition-colors" />
              </div>
              <div className="mt-4">
                <div className="flex items-center gap-1.5 text-xs text-ink-secondary">
                  <StatusDot status={enquiries.status} />
                  Recent Credit Enquiries
                </div>
                <div className="mt-1 font-display text-2xl font-bold text-ink tabular-nums">
                  {enquiries.recentHardCount}{" "}
                  <span className="text-sm font-medium text-ink-secondary">Hard ({enquiries.windowMonths}m)</span>
                </div>
                <p className="mt-2 text-[11px] text-ink-muted">
                  {enquiries.softCount} soft self-check{enquiries.softCount === 1 ? "" : "s"} (zero impact)
                </p>
              </div>
            </Link>
          </div>

          {/* 5th Factor Strip: Credit Mix */}
          <Link
            href="/analysis"
            className="glass-card-hover px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 group"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
                <Layers className="h-4.5 w-4.5" />
              </div>
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-ink-secondary">
                  Credit Mix
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                    {mix.label}
                  </span>
                </div>
                <div className="text-sm font-semibold text-ink">
                  {mix.activeCards} Active Card{mix.activeCards === 1 ? "" : "s"} · {mix.activeLoans} Active Loan{mix.activeLoans === 1 ? "" : "s"} · {mix.closedAccounts} Closed
                </div>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 group-hover:translate-x-0.5 transition-transform">
              Explore all 5 factors
              <ChevronRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </div>

      {/* ROW 2: Personalized Insights + Credit History Chart */}
      <div className="mt-5 grid lg:grid-cols-12 gap-5">
        {/* Personalized Insights */}
        <div className="lg:col-span-4 glass-card p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-base font-semibold text-ink">Personalized Insights</h3>
              <p className="text-[11px] text-ink-muted">Highest-priority actions right now</p>
            </div>
            <Sparkles className="h-4 w-4 text-cyan-400" />
          </div>

          <div className="space-y-3 flex-1">
            {topRecs.length === 0 ? (
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-4 text-center">
                <CheckCircle2 className="h-6 w-6 text-emerald-400 mx-auto" />
                <p className="mt-2 text-xs text-ink-secondary">All current recommendations completed!</p>
              </div>
            ) : (
              topRecs.map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-xl border border-line bg-surface-elevated/70 p-3.5 hover:border-blue-500/30 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        rec.priority === "HIGH"
                          ? "bg-rose-500/15 text-rose-400"
                          : rec.priority === "MEDIUM"
                          ? "bg-amber-500/15 text-amber-400"
                          : "bg-blue-500/15 text-blue-400"
                      }`}
                    >
                      {rec.impactLabel}
                    </span>
                    <span className="text-[10px] text-ink-muted">{rec.targetMetric}</span>
                  </div>
                  <h4 className="text-xs font-semibold text-ink leading-snug">{rec.title}</h4>
                  <p className="mt-1 text-[11px] text-ink-secondary line-clamp-2 leading-relaxed">
                    {rec.explanation}
                  </p>
                </div>
              ))
            )}
          </div>

          <Link href="/improvement" className="btn-primary w-full mt-4 !py-2.5 text-xs">
            Open Improvement Plan
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Credit Timeline Chart */}
        <div className="lg:col-span-8 glass-card p-5 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="font-display text-base font-semibold text-ink flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-cyan-400" />
                Credit Timeline
              </h3>
              <p className="text-[11px] text-ink-muted">
                Historical simulated score trajectory (hover points for event notes)
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-xl bg-surface-elevated p-1 border border-line">
              {["1M", "3M", "6M", "ALL"].map((r) => (
                <button
                  key={r}
                  onClick={() => handleRangeChange(r)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all ${
                    range === r
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {r === "ALL" ? "All" : r}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 min-h-[260px] w-full">
            {historyLoading ? (
              <div className="h-full flex items-center justify-center text-xs text-ink-muted">
                Updating timeline...
              </div>
            ) : chartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-ink-muted">
                No snapshots in this range yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={270}>
                <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="scoreAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.38} />
                      <stop offset="65%" stopColor="#06B6D4" stopOpacity={0.12} />
                      <stop offset="100%" stopColor="#06B6D4" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: "#8b98ad", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={["dataMin - 20", "dataMax + 20"]}
                    tick={{ fill: "#8b98ad", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="#38BDF8"
                    strokeWidth={2.5}
                    fill="url(#scoreAreaGrad)"
                    dot={{ r: 3.5, fill: "#0B132B", stroke: "#38BDF8", strokeWidth: 2 }}
                    activeDot={{ r: 6, fill: "#38BDF8", stroke: "#ffffff", strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* ROW 3: Utilization Detail + Payment Overview + Financial Overview */}
      <div className="mt-5 grid lg:grid-cols-3 gap-5">
        {/* Utilization Card */}
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display text-sm font-semibold text-ink">Credit Utilization</h3>
            {utilization.utilizationPct > 30 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-400">
                <AlertTriangle className="h-3 w-3" /> High
              </span>
            ) : (
              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                Healthy
              </span>
            )}
          </div>

          <div className="flex items-baseline justify-between">
            <div className="font-display text-3xl font-bold text-ink tabular-nums">
              {utilization.utilizationPct}%
            </div>
            <div className="text-right text-xs text-ink-muted tabular-nums">
              <div>{formatINR(utilization.totalBalance)} used</div>
              <div>of {formatINR(utilization.totalLimit)} limit</div>
            </div>
          </div>

          {/* Bar with 30% guideline marker */}
          <div className="relative mt-4 h-3 w-full rounded-full bg-surface-muted overflow-visible">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                utilization.utilizationPct > 50
                  ? "bg-gradient-to-r from-orange-500 to-rose-500"
                  : utilization.utilizationPct > 30
                  ? "bg-gradient-to-r from-amber-400 to-orange-500"
                  : "bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400"
              }`}
              style={{ width: `${Math.min(100, utilization.utilizationPct)}%` }}
            />
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-white/70"
              style={{ left: "30%" }}
              title="30% recommended guideline"
            />
          </div>
          <div className="mt-1.5 flex justify-between text-[10px] text-ink-muted">
            <span>0%</span>
            <span className="text-cyan-400 font-medium">30% guideline</span>
            <span>100%</span>
          </div>

          <div className="mt-4 space-y-2 border-t border-line pt-3">
            {utilization.cardBreakdown.slice(0, 3).map((c) => (
              <div key={c.id} className="flex items-center justify-between text-xs">
                <span className="text-ink-secondary truncate max-w-[160px]">{c.name}</span>
                <span className="font-semibold tabular-nums text-ink">
                  {c.utilizationPct}%{" "}
                  <span className="text-ink-muted font-normal">({formatINR(c.balance)})</span>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Payment Overview Card */}
        <div className="glass-card p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-sm font-semibold text-ink">Payment Overview</h3>
              <Link href="/payments" className="text-[11px] font-medium text-blue-400 hover:underline">
                Tracker →
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-surface-elevated p-3 border border-line">
                <div className="text-[11px] text-ink-muted">Total Recorded</div>
                <div className="mt-1 font-display text-xl font-bold text-ink tabular-nums">
                  {payment.totalRecorded}
                </div>
              </div>
              <div className="rounded-xl bg-emerald-500/10 p-3 border border-emerald-500/20">
                <div className="text-[11px] text-emerald-400">On-Time</div>
                <div className="mt-1 font-display text-xl font-bold text-emerald-400 tabular-nums">
                  {payment.onTimeCount}
                </div>
              </div>
              <div className="rounded-xl bg-amber-500/10 p-3 border border-amber-500/20">
                <div className="text-[11px] text-amber-400">Late / Missed</div>
                <div className="mt-1 font-display text-xl font-bold text-amber-400 tabular-nums">
                  {payment.lateCount + payment.missedCount}
                </div>
              </div>
              <div className="rounded-xl bg-blue-500/10 p-3 border border-blue-500/20">
                <div className="text-[11px] text-blue-400">Upcoming</div>
                <div className="mt-1 font-display text-xl font-bold text-blue-400 tabular-nums">
                  {payment.upcomingCount}
                </div>
              </div>
            </div>
          </div>

          {upcomingPayments[0] && (
            <div className="mt-3 rounded-xl border border-line bg-surface-elevated/80 px-3 py-2.5 flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 font-medium text-ink truncate">
                  <CalendarClock className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                  <span className="truncate">{upcomingPayments[0].title}</span>
                </div>
                <div className="text-[11px] text-ink-muted">
                  Due {formatDateIN(upcomingPayments[0].dueDate, "short")} ({getDaysUntil(upcomingPayments[0].dueDate)}d left)
                </div>
              </div>
              <span className="font-semibold tabular-nums text-ink shrink-0">
                {formatINR(upcomingPayments[0].amount)}
              </span>
            </div>
          )}
        </div>

        {/* Financial Overview Card */}
        <div className="glass-card p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-sm font-semibold text-ink">Financial Overview</h3>
              <Link href="/accounts" className="text-[11px] font-medium text-blue-400 hover:underline">
                Manage →
              </Link>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-xl bg-surface-elevated p-3 border border-line">
                <span className="text-xs text-ink-secondary">Total Outstanding Credit</span>
                <span className="font-display text-base font-bold text-ink tabular-nums">
                  {formatINR(financialOverview.totalOutstanding)}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-surface-elevated p-3 border border-line">
                <span className="text-xs text-ink-secondary">Monthly EMI Obligations</span>
                <span className="font-display text-base font-bold text-cyan-400 tabular-nums">
                  {formatINR(financialOverview.monthlyEmi)}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-surface-elevated p-3 border border-line">
                  <div className="text-[11px] text-ink-muted">Active Cards</div>
                  <div className="mt-0.5 font-display text-lg font-bold text-ink">
                    {financialOverview.activeCards}
                  </div>
                </div>
                <div className="rounded-xl bg-surface-elevated p-3 border border-line">
                  <div className="text-[11px] text-ink-muted">Active Loans</div>
                  <div className="mt-0.5 font-display text-lg font-bold text-ink">
                    {financialOverview.activeLoans}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-3 text-[11px] text-ink-muted flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            Available revolving credit: <strong className="text-ink tabular-nums">{formatINR(utilization.availableCredit)}</strong>
          </div>
        </div>
      </div>

      {/* ROW 4: Tabbed Accounts & Enquiries (inspired by Image 2) + Recent Activity */}
      <div className="mt-5 grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 glass-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-line">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setCreditTab("ACCOUNTS")}
                className={`text-sm font-semibold transition-colors ${
                  creditTab === "ACCOUNTS" ? "text-ink" : "text-ink-muted hover:text-ink-secondary"
                }`}
              >
                Your Credits <span className="ml-1 text-xs text-ink-muted">{accounts.length}</span>
              </button>
              <button
                onClick={() => setCreditTab("ENQUIRIES")}
                className={`text-sm font-semibold transition-colors ${
                  creditTab === "ENQUIRIES" ? "text-ink" : "text-ink-muted hover:text-ink-secondary"
                }`}
              >
                Enquiries <span className="ml-1 text-xs text-ink-muted">{recentEnquiryList.length}</span>
              </button>
            </div>

            {creditTab === "ACCOUNTS" && (
              <div className="flex items-center gap-1 rounded-full bg-surface-elevated p-1 border border-line">
                {["ALL", "ACTIVE", "CLOSED"].map((f) => (
                  <button
                    key={f}
                    onClick={() => setAccountFilter(f)}
                    className={`rounded-full px-3 py-1 text-[11px] font-medium transition-all ${
                      accountFilter === f
                        ? "bg-white/10 text-ink dark:bg-white/15"
                        : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    {f === "ALL" ? "All" : f === "ACTIVE" ? "Active" : "Closed"}
                  </button>
                ))}
              </div>
            )}
          </div>

          {creditTab === "ACCOUNTS" ? (
            <div className="mt-4 grid sm:grid-cols-2 gap-3.5">
              {filteredAccounts.map((acc) => {
                const isCard = acc.accountType === "CREDIT_CARD";
                const pct =
                  isCard && acc.creditLimit > 0
                    ? Math.round((acc.currentBalance / acc.creditLimit) * 100)
                    : null;
                return (
                  <button
                    key={acc.id}
                    onClick={() => setSelectedAccount(acc)}
                    className="text-left rounded-2xl border border-line bg-surface-elevated/70 p-4 hover:border-blue-500/40 transition-all group"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                          isCard
                            ? "bg-cyan-500/15 text-cyan-400"
                            : "bg-purple-500/15 text-purple-400"
                        }`}
                      >
                        {isCard ? <CreditCard className="h-3 w-3" /> : <Landmark className="h-3 w-3" />}
                        {ACCOUNT_TYPE_LABELS[acc.accountType] || acc.accountType}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-ink-muted group-hover:text-blue-400" />
                    </div>
                    <div className="mt-3 text-sm font-semibold text-ink truncate">{acc.name}</div>
                    <div className="text-[11px] text-ink-muted">
                      {acc.lender}
                      {acc.accountNumberLast4 ? ` · •••• ${acc.accountNumberLast4}` : ""}
                    </div>
                    <div className="mt-3 flex items-baseline justify-between">
                      <span className="font-display text-xl font-bold text-ink tabular-nums">
                        {formatINR(acc.currentBalance)}
                      </span>
                      <span className="text-[11px] text-ink-muted">
                        {isCard && pct !== null
                          ? `${pct}% used`
                          : acc.emiAmount
                          ? `EMI ${formatINR(acc.emiAmount)}`
                          : acc.status}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="mt-4 space-y-2.5">
              {recentEnquiryList.map((e) => (
                <div
                  key={e.id}
                  className="flex items-center justify-between rounded-xl border border-line bg-surface-elevated/70 px-4 py-3 text-xs"
                >
                  <div>
                    <div className="font-semibold text-ink">{e.lender}</div>
                    <div className="text-ink-muted mt-0.5">
                      {ENQUIRY_TYPE_LABELS[e.enquiryType] || e.enquiryType} · {formatDateIN(e.enquiryDate)}
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                      e.status === "HARD"
                        ? "bg-amber-500/15 text-amber-400"
                        : "bg-emerald-500/15 text-emerald-400"
                    }`}
                  >
                    {e.status === "HARD" ? "Hard Enquiry" : "Soft Check"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="lg:col-span-4 glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-sm font-semibold text-ink">Recent Activity</h3>
            <span className="text-[11px] text-ink-muted">Live log</span>
          </div>

          <div className="space-y-3 max-h-[310px] overflow-y-auto pr-1">
            {recentActivities.length === 0 ? (
              <p className="text-xs text-ink-muted py-6 text-center">No recent activity yet.</p>
            ) : (
              recentActivities.map((act) => (
                <div key={act.id} className="flex items-start gap-3 text-xs">
                  <div
                    className={`mt-1 h-2.5 w-2.5 rounded-full shrink-0 ${
                      act.type === "PAYMENT"
                        ? "bg-emerald-400"
                        : act.type === "UTILIZATION"
                        ? "bg-cyan-400"
                        : act.type === "ENQUIRY"
                        ? "bg-amber-400"
                        : act.type === "RECOMMENDATION"
                        ? "bg-purple-400"
                        : "bg-blue-400"
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-ink truncate">{act.title}</span>
                      {act.meta && (
                        <span className="text-[10px] font-medium text-cyan-400 shrink-0">
                          {act.meta}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-ink-secondary mt-0.5 leading-snug">
                      {act.description}
                    </p>
                    <p className="text-[10px] text-ink-muted mt-0.5">{formatDateIN(act.createdAt)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Account Detail Slide-Over Panel (inspired by Image 2 right overlay!) */}
      {selectedAccount && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
          <div className="relative h-full w-full max-w-md bg-[#090d18] border-l border-white/10 p-6 overflow-y-auto shadow-2xl flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <span className="rounded-full bg-cyan-500/15 border border-cyan-500/30 px-3 py-1 text-xs font-semibold text-cyan-300">
                {ACCOUNT_TYPE_LABELS[selectedAccount.accountType] || selectedAccount.accountType}
              </span>
              <button
                onClick={() => setSelectedAccount(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="text-sm text-slate-400">{selectedAccount.lender}</div>
            <h3 className="font-display text-2xl font-bold text-white mt-0.5">
              {selectedAccount.name}
            </h3>

            <div className="mt-5 rounded-2xl hero-score-card p-5">
              <div className="text-xs text-slate-400">Current Balance</div>
              <div className="mt-1 font-display text-4xl font-bold text-white tabular-nums">
                {formatINR(selectedAccount.currentBalance)}
              </div>
              {selectedAccount.creditLimit ? (
                <div className="mt-3">
                  <div className="flex justify-between text-[11px] text-slate-300 mb-1.5">
                    <span>Limit: {formatINR(selectedAccount.creditLimit)}</span>
                    <span>
                      {Math.round(
                        (selectedAccount.currentBalance / selectedAccount.creditLimit) * 100
                      )}
                      % used
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-400 via-cyan-400 to-emerald-400 rounded-full"
                      style={{
                        width: `${Math.min(
                          100,
                          (selectedAccount.currentBalance / selectedAccount.creditLimit) * 100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-3 text-xs text-slate-300">
                  <div>
                    <div className="text-slate-400">Monthly EMI</div>
                    <div className="font-semibold text-white mt-0.5">
                      {formatINR(selectedAccount.emiAmount || 0)}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">Interest Rate</div>
                    <div className="font-semibold text-white mt-0.5">
                      {selectedAccount.interestRate ?? "—"}% p.a.
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Monthly Payment Timeline Grid (inspired by Image 2) */}
            <div className="mt-6">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                Payment Timeline
              </h4>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                {allPaymentsForCalendar
                  .filter((p) => p.accountId === selectedAccount.id)
                  .slice(0, 12)
                  .map((p) => (
                    <div
                      key={p.id}
                      className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-center"
                    >
                      <div className="text-[10px] text-slate-400">
                        {formatDateIN(p.dueDate, "monthYear")}
                      </div>
                      <div
                        className={`mx-auto mt-1.5 flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold ${
                          p.status === "ON_TIME"
                            ? "bg-emerald-500/20 text-emerald-400"
                            : p.status === "LATE"
                            ? "bg-amber-500/20 text-amber-400"
                            : p.status === "MISSED"
                            ? "bg-rose-500/20 text-rose-400"
                            : "bg-blue-500/20 text-blue-300"
                        }`}
                      >
                        {p.status === "ON_TIME"
                          ? "✓"
                          : p.status === "LATE"
                          ? "!"
                          : p.status === "MISSED"
                          ? "×"
                          : "•"}
                      </div>
                    </div>
                  ))}
              </div>
              {allPaymentsForCalendar.filter((p) => p.accountId === selectedAccount.id).length ===
                0 && (
                <p className="text-xs text-slate-400">No payments logged for this account yet.</p>
              )}
            </div>

            <div className="mt-auto pt-6 flex gap-3">
              <Link href="/payments" className="btn-primary flex-1 text-xs">
                Log Payment
              </Link>
              <Link href="/accounts" className="btn-secondary flex-1 text-xs">
                Edit Account
              </Link>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
