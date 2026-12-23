"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Sparkles,
  CheckCircle2,
  Circle,
  RefreshCw,
  SlidersHorizontal,
  Target,
  ChevronRight,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import { useToast } from "@/components/ToastProvider";

const PRIORITY_STYLES = {
  HIGH: "bg-rose-500/15 text-rose-400 border-rose-500/30",
  MEDIUM: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  LOW: "bg-blue-500/15 text-blue-400 border-blue-500/30",
};

export default function ImprovementPage() {
  const { toast } = useToast();
  const [recs, setRecs] = useState([]);
  const [score, setScore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadRecs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/recommendations");
      if (res.ok) {
        const json = await res.json();
        setRecs(json.recommendations || []);
        setScore(json.simulatedScore);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRecs();
  }, [loadRecs]);

  const handleToggleStatus = async (rec) => {
    const nextStatus = rec.status === "COMPLETED" ? "PENDING" : "COMPLETED";
    try {
      const res = await fetch(`/api/recommendations/${rec.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) {
        toast("Could not update action status", "error");
        return;
      }
      toast(
        nextStatus === "COMPLETED"
          ? `Great job! Marked "${rec.title}" as completed.`
          : "Action reopened."
      );
      setRecs((prev) =>
        prev.map((item) =>
          item.id === rec.id
            ? { ...item, status: nextStatus, completedAt: nextStatus === "COMPLETED" ? new Date().toISOString() : null }
            : item
        )
      );
    } catch {
      toast("Network error", "error");
    }
  };

  const handleRegenerate = async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/recommendations", { method: "POST" });
      if (res.ok) {
        const json = await res.json();
        setRecs(json.recommendations || []);
        toast("Improvement plan refreshed from your latest account data.");
      }
    } finally {
      setRefreshing(false);
    }
  };

  const completedCount = recs.filter((r) => r.status === "COMPLETED").length;
  const totalCount = recs.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <AppShell
      title="Personalized Improvement Plan"
      subtitle="Transparent, data-driven action items generated from your actual credit profile."
    >
      {/* Hero Progress Banner */}
      <div className="hero-score-card rounded-3xl p-6 mb-6 flex flex-wrap items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 px-3 py-0.5 text-[11px] font-semibold text-cyan-200">
            <Sparkles className="h-3.5 w-3.5" />
            Adaptive Action Plan
          </div>
          <h2 className="font-display text-2xl font-bold text-white">
            {completedCount} of {totalCount} actions completed
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            Your recommendations update dynamically whenever you modify account balances, log
            payments, or record new enquiries. Current simulated index:{" "}
            <strong className="text-white tabular-nums">{score ?? "—"}</strong>.
          </p>
          <div className="pt-2">
            <div className="h-2.5 w-full max-w-sm rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400 transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="mt-1 text-[11px] text-cyan-300 font-medium">{progressPct}% complete</div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            onClick={handleRegenerate}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/15 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
            Refresh Plan
          </button>
          <Link href="/simulator" className="btn-primary text-xs">
            <SlidersHorizontal className="h-4 w-4" />
            Simulate Impact
          </Link>
        </div>
      </div>

      {/* Recommendations List */}
      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-44 rounded-2xl bg-surface-elevated" />
          ))}
        </div>
      ) : recs.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Target className="h-10 w-10 text-cyan-400 mx-auto" />
          <h3 className="mt-3 font-display text-lg font-semibold text-ink">No recommendations yet</h3>
          <p className="mt-1 text-xs text-ink-secondary">Add credit accounts to generate personalized guidance.</p>
          <Link href="/accounts" className="btn-primary mt-4 text-xs">
            Manage Accounts
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {recs.map((rec) => {
            const isDone = rec.status === "COMPLETED";
            return (
              <div
                key={rec.id}
                className={`glass-card p-5 sm:p-6 transition-all ${
                  isDone ? "opacity-75 border-emerald-500/25" : ""
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <button
                      onClick={() => handleToggleStatus(rec)}
                      className="mt-0.5 shrink-0 transition-transform active:scale-90"
                      aria-label={isDone ? "Mark as pending" : "Mark as completed"}
                    >
                      {isDone ? (
                        <CheckCircle2 className="h-6 w-6 text-emerald-400" />
                      ) : (
                        <Circle className="h-6 w-6 text-ink-muted hover:text-blue-400" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                            PRIORITY_STYLES[rec.priority] || PRIORITY_STYLES.LOW
                          }`}
                        >
                          {rec.priority} Priority
                        </span>
                        <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-[10px] font-medium text-ink-secondary">
                          {rec.impactLabel}
                        </span>
                        {rec.targetMetric && (
                          <span className="text-[11px] text-cyan-400 font-medium">
                            {rec.targetMetric}
                          </span>
                        )}
                      </div>

                      <h3
                        className={`font-display text-lg font-bold ${
                          isDone ? "line-through text-ink-secondary" : "text-ink"
                        }`}
                      >
                        {rec.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">
                        {rec.explanation}
                      </p>

                      {Array.isArray(rec.actionSteps) && rec.actionSteps.length > 0 && (
                        <div className="mt-4 rounded-xl border border-line bg-surface-elevated/70 p-4">
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted mb-2">
                            Actionable Steps
                          </div>
                          <ul className="space-y-1.5 text-xs text-ink-secondary">
                            {rec.actionSteps.map((step, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <ChevronRight className="h-3.5 w-3.5 text-blue-400 shrink-0 mt-0.5" />
                                <span>{step}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => handleToggleStatus(rec)}
                    className={`shrink-0 text-xs ${isDone ? "btn-secondary" : "btn-primary"} !py-2 !px-4`}
                  >
                    {isDone ? "Reopen" : "Mark Complete"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
