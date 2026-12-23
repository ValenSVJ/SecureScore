"use client";

import { useEffect, useState, useCallback } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";
import {
  SlidersHorizontal,
  RotateCcw,
  ArrowRight,
  ShieldAlert,
  TrendingUp,
  TrendingDown,
  Minus,
  Sparkles,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import ScoreGauge from "@/components/ScoreGauge";
import { formatINR } from "@/lib/utils";

const INITIAL_INPUT = {
  paydownAmount: 10000,
  newCardLimitIncrease: 0,
  onTimeMonthsStreak: 6,
  avoidNewEnquiries: true,
  additionalHardEnquiries: 0,
  extraLoanPayment: 0,
};

export default function SimulatorPage() {
  const [input, setInput] = useState(INITIAL_INPUT);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [simulating, setSimulating] = useState(false);

  const runSimulation = useCallback(async (params) => {
    setSimulating(true);
    try {
      const res = await fetch("/api/credit/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
      if (res.ok) {
        const json = await res.json();
        setResult(json);
      }
    } finally {
      setSimulating(false);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      runSimulation(input);
    }, 180);
    return () => clearTimeout(t);
  }, [input, runSimulation]);

  const maxPaydown = Math.max(50000, result?.before?.cardBalance || 50000);

  return (
    <AppShell
      title="Credit Simulator"
      subtitle="Explore hypothetical financial scenarios and inspect how your credit health indicators respond."
    >
      {/* Clear Non-CIBIL Disclaimer */}
      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200 leading-relaxed">
        <ShieldAlert className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <strong className="text-amber-100">Important Simulation Notice:</strong> SureScore does
          not predict exact official CIBIL, Experian, Equifax, or CRIF bureau scores. Indicators
          below show transparent, educational before-and-after estimates based on your stored
          accounts and industry-recognized financial habits.
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left Controls */}
        <div className="lg:col-span-5 glass-card p-6 space-y-6 h-fit">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4.5 w-4.5 text-cyan-400" />
              <h2 className="font-display text-base font-semibold text-ink">Adjust Scenario Levers</h2>
            </div>
            <button
              onClick={() =>
                setInput({
                  paydownAmount: 0,
                  newCardLimitIncrease: 0,
                  onTimeMonthsStreak: 0,
                  avoidNewEnquiries: true,
                  additionalHardEnquiries: 0,
                  extraLoanPayment: 0,
                })
              }
              className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-ink transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>

          {/* Preset Buttons */}
          <div className="flex flex-wrap gap-2">
            {[
              {
                label: "Hit 10% Util",
                apply: () =>
                  setInput({
                    paydownAmount: Math.max(
                      0,
                      Math.round((result?.before?.cardBalance || 30000) - (result?.before?.cardLimit || 100000) * 0.1)
                    ),
                    newCardLimitIncrease: 0,
                    onTimeMonthsStreak: 0,
                    avoidNewEnquiries: true,
                    additionalHardEnquiries: 0,
                    extraLoanPayment: 0,
                  }),
              },
              {
                label: "6m Perfect Streak",
                apply: () =>
                  setInput({
                    paydownAmount: 10000,
                    newCardLimitIncrease: 0,
                    onTimeMonthsStreak: 6,
                    avoidNewEnquiries: true,
                    additionalHardEnquiries: 0,
                    extraLoanPayment: 0,
                  }),
              },
              {
                label: "Risk: 3 New Cards",
                apply: () =>
                  setInput({
                    paydownAmount: 0,
                    newCardLimitIncrease: 0,
                    onTimeMonthsStreak: 0,
                    avoidNewEnquiries: false,
                    additionalHardEnquiries: 3,
                    extraLoanPayment: 0,
                  }),
              },
            ].map((p) => (
              <button
                key={p.label}
                onClick={p.apply}
                className="rounded-full border border-blue-500/25 bg-blue-500/10 px-3 py-1 text-[11px] font-medium text-blue-300 hover:bg-blue-500/20 transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Slider 1: Pay down credit card balance */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-ink">Pay down credit card balance</span>
              <span className="font-bold text-cyan-400 tabular-nums">{formatINR(input.paydownAmount)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={maxPaydown}
              step={1000}
              value={input.paydownAmount}
              onChange={(e) => setInput({ ...input, paydownAmount: Number(e.target.value) })}
              className="sure-slider"
            />
            <div className="flex justify-between text-[10px] text-ink-muted">
              <span>₹0</span>
              <span>Current balance: {formatINR(result?.before?.cardBalance || 0)}</span>
            </div>
          </div>

          {/* Slider 2: Credit limit increase */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-ink">Increase total credit limit</span>
              <span className="font-bold text-blue-400 tabular-nums">+{formatINR(input.newCardLimitIncrease)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={150000}
              step={5000}
              value={input.newCardLimitIncrease}
              onChange={(e) => setInput({ ...input, newCardLimitIncrease: Number(e.target.value) })}
              className="sure-slider"
            />
          </div>

          {/* Slider 3: Timely payment streak */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-ink">Maintain timely payments</span>
              <span className="font-bold text-emerald-400 tabular-nums">{input.onTimeMonthsStreak} months</span>
            </div>
            <input
              type="range"
              min={0}
              max={24}
              step={1}
              value={input.onTimeMonthsStreak}
              onChange={(e) => setInput({ ...input, onTimeMonthsStreak: Number(e.target.value) })}
              className="sure-slider"
            />
          </div>

          {/* Slider 4: Extra loan payment */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-ink">Extra loan principal payment</span>
              <span className="font-bold text-purple-400 tabular-nums">{formatINR(input.extraLoanPayment)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={200000}
              step={5000}
              value={input.extraLoanPayment}
              onChange={(e) => setInput({ ...input, extraLoanPayment: Number(e.target.value) })}
              className="sure-slider"
            />
          </div>

          {/* Enquiries toggle + count */}
          <div className="rounded-xl border border-line bg-surface-elevated/70 p-4 space-y-3">
            <label className="flex items-center justify-between gap-2 text-xs font-medium text-ink cursor-pointer">
              <span>Avoid unnecessary new credit applications</span>
              <input
                type="checkbox"
                checked={input.avoidNewEnquiries}
                onChange={(e) =>
                  setInput({
                    ...input,
                    avoidNewEnquiries: e.target.checked,
                    additionalHardEnquiries: e.target.checked ? 0 : input.additionalHardEnquiries,
                  })
                }
                className="h-4 w-4 accent-cyan-500"
              />
            </label>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-ink-secondary">
                <span>Add hypothetical hard enquiries</span>
                <span className="font-semibold text-amber-400">{input.additionalHardEnquiries}</span>
              </div>
              <input
                type="range"
                min={0}
                max={6}
                step={1}
                value={input.additionalHardEnquiries}
                onChange={(e) =>
                  setInput({
                    ...input,
                    additionalHardEnquiries: Number(e.target.value),
                    avoidNewEnquiries: Number(e.target.value) === 0 ? input.avoidNewEnquiries : false,
                  })
                }
                className="sure-slider"
              />
            </div>
          </div>
        </div>

        {/* Right Outcome View */}
        <div className="lg:col-span-7 space-y-5">
          {loading || !result ? (
            <div className="h-[420px] glass-card animate-pulse" />
          ) : (
            <>
              {/* Hero Before vs After */}
              <div className="hero-score-card rounded-3xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                      Simulated Outcome
                    </span>
                    <h3 className="font-display text-lg font-bold text-white">
                      {result.indicatorChangeLabel}
                    </h3>
                  </div>
                  <div
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tabular-nums ${
                      result.delta > 0
                        ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30"
                        : result.delta < 0
                        ? "bg-rose-500/20 text-rose-300 ring-1 ring-rose-400/30"
                        : "bg-white/10 text-slate-300"
                    }`}
                  >
                    {result.delta > 0 ? (
                      <TrendingUp className="h-3.5 w-3.5" />
                    ) : result.delta < 0 ? (
                      <TrendingDown className="h-3.5 w-3.5" />
                    ) : (
                      <Minus className="h-3.5 w-3.5" />
                    )}
                    {result.delta > 0 ? `+${result.delta} pts` : `${result.delta} pts`} simulated
                    {simulating ? " ..." : ""}
                  </div>
                </div>

                <div className="grid sm:grid-cols-12 gap-4 items-center">
                  <div className="sm:col-span-7">
                    <ScoreGauge score={result.after.score} delta={result.delta} size={270} />
                  </div>
                  <div className="sm:col-span-5 space-y-2.5 text-xs">
                    {[
                      {
                        label: "Utilization",
                        before: `${result.before.utilizationPct}%`,
                        after: `${result.after.utilizationPct}%`,
                      },
                      {
                        label: "Card Balance",
                        before: formatINR(result.before.cardBalance),
                        after: formatINR(result.after.cardBalance),
                      },
                      {
                        label: "On-Time Rate",
                        before: `${result.before.onTimeRate}%`,
                        after: `${result.after.onTimeRate}%`,
                      },
                      {
                        label: "Hard Enquiries",
                        before: `${result.before.recentEnquiries}`,
                        after: `${result.after.recentEnquiries}`,
                      },
                      {
                        label: "Total Debt",
                        before: formatINR(result.before.totalDebt),
                        after: formatINR(result.after.totalDebt),
                      },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="flex items-center justify-between rounded-xl bg-white/[0.06] border border-white/10 px-3 py-2"
                      >
                        <span className="text-slate-400">{row.label}</span>
                        <span className="inline-flex items-center gap-1.5 font-semibold tabular-nums">
                          <span className="text-slate-400">{row.before}</span>
                          <ArrowRight className="h-3 w-3 text-cyan-400" />
                          <span className="text-white">{row.after}</span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Factor Sub-score Comparison Chart */}
              <div className="glass-card p-5">
                <h3 className="font-display text-sm font-semibold text-ink mb-3">
                  Before vs. After Sub-Scores (0–100)
                </h3>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={result.factorChanges} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                    <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0b0f19",
                        border: "1px solid rgba(255,255,255,0.12)",
                        borderRadius: "12px",
                        fontSize: "12px",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "11px" }} />
                    <Bar dataKey="before" name="Current" fill="#475569" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="after" name="Simulated" fill="#06B6D4" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Explanations */}
              <div className="glass-card p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-ink mb-3">
                  <Sparkles className="h-4 w-4 text-cyan-400" />
                  Why this outcome happens
                </div>
                <ul className="space-y-2 text-xs text-ink-secondary leading-relaxed">
                  {result.explanations.map((line, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-cyan-400 shrink-0" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>
      </div>
    </AppShell>
  );
}
