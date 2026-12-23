"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from "recharts";
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Info,
  Sparkles,
  SlidersHorizontal,
  ShieldAlert,
  ArrowRight,
  Plus,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import { formatINR, formatDateIN, ENQUIRY_TYPE_LABELS } from "@/lib/utils";
import { useToast } from "@/components/ToastProvider";

const STATUS_META = {
  excellent: { label: "Strong", badge: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30", color: "#10B981", Icon: CheckCircle2 },
  good: { label: "Healthy", badge: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30", color: "#22C55E", Icon: CheckCircle2 },
  warning: { label: "Needs Attention", badge: "bg-amber-500/15 text-amber-400 border-amber-500/30", color: "#F59E0B", Icon: AlertTriangle },
  risk: { label: "High Risk", badge: "bg-rose-500/15 text-rose-400 border-rose-500/30", color: "#F43F5E", Icon: XCircle },
  neutral: { label: "Limited Data", badge: "bg-slate-500/15 text-slate-300 border-slate-500/30", color: "#64748B", Icon: Info },
};

export default function AnalysisPage() {
  const { toast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showEnqModal, setShowEnqModal] = useState(false);
  const [enqForm, setEnqForm] = useState({
    lender: "",
    enquiryType: "CREDIT_CARD",
    amountRequested: "",
    enquiryDate: new Date().toISOString().slice(0, 10),
    status: "HARD",
    notes: "",
  });

  const fetchAnalysis = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/credit/analysis");
      if (res.ok) setData(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalysis();
  }, []);

  const handleLogEnquiry = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...enqForm,
          amountRequested: enqForm.amountRequested ? Number(enqForm.amountRequested) : null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error || "Could not log enquiry", "error");
        return;
      }
      toast("Credit enquiry logged and analysis refreshed.");
      setShowEnqModal(false);
      setEnqForm({
        lender: "",
        enquiryType: "CREDIT_CARD",
        amountRequested: "",
        enquiryDate: new Date().toISOString().slice(0, 10),
        status: "HARD",
        notes: "",
      });
      fetchAnalysis();
    } catch {
      toast("Failed to log enquiry", "error");
    }
  };

  return (
    <AppShell
      title="Credit Analysis"
      subtitle="Transparent five-pillar breakdown of your credit health indicators."
    >
      {loading || !data ? (
        <div className="space-y-4 animate-pulse">
          <div className="h-44 rounded-2xl bg-surface-elevated" />
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-48 rounded-2xl bg-surface-elevated" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Disclaimer + Summary Bar */}
          <div className="grid lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 hero-score-card rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <span className="rounded-full border border-cyan-400/30 bg-cyan-500/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-200">
                  Simulated Weighted Index
                </span>
                <div className="mt-3 flex items-baseline gap-3">
                  <span className="font-display text-5xl font-bold text-white tabular-nums">
                    {data.simulatedScore}
                  </span>
                  <span className="text-sm text-slate-400">/ 900</span>
                </div>
                <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                  SureScore combines 5 explainable sub-scores ({data.weights.paymentHistory}%
                  Payment · {data.weights.creditUtilization}% Utilization · {data.weights.creditAge}%
                  Age · {data.weights.creditMix}% Mix · {data.weights.recentEnquiries}% Enquiries).
                </p>
              </div>
              <div className="mt-5 flex items-start gap-2 rounded-xl bg-white/[0.06] border border-white/10 p-3 text-[11px] text-slate-300">
                <ShieldAlert className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" />
                <span>
                  This formula is educational and does <strong className="text-white">not</strong>{" "}
                  represent CIBIL&apos;s proprietary scoring algorithm.
                </span>
              </div>
            </div>

            <div className="lg:col-span-7 glass-card p-6">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-base font-semibold text-ink">
                  Factor Sub-Scores (0–100)
                </h2>
                <Link href="/simulator" className="text-xs font-medium text-blue-400 hover:underline inline-flex items-center gap-1">
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Test scenarios
                </Link>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart
                  data={data.factors.map((f) => ({
                    name: f.title.replace("Length of Credit History", "Credit Age").replace("New Credit Enquiries", "Enquiries"),
                    score: f.subScore,
                    status: f.status,
                  }))}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 20, bottom: 4 }}
                >
                  <XAxis type="number" domain={[0, 100]} tick={{ fill: "#8b98ad", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" width={115} tick={{ fill: "#cbd5e1", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    cursor={{ fill: "rgba(255,255,255,0.04)" }}
                    contentStyle={{
                      backgroundColor: "#0b0f19",
                      border: "1px solid rgba(255,255,255,0.12)",
                      borderRadius: "12px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="score" radius={[0, 8, 8, 0]} barSize={20}>
                    {data.factors.map((f) => (
                      <Cell key={f.key} fill={(STATUS_META[f.status] || STATUS_META.neutral).color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Detailed 5 Category Cards */}
          <div className="space-y-4">
            {data.factors.map((factor) => {
              const meta = STATUS_META[factor.status] || STATUS_META.neutral;
              const Icon = meta.Icon;
              return (
                <div key={factor.key} className="glass-card p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-line">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="font-display text-lg font-bold text-ink">{factor.title}</h3>
                        <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badge}`}>
                          <Icon className="h-3.5 w-3.5" />
                          {factor.label}
                        </span>
                        <span className="text-xs text-ink-muted">{factor.weight}</span>
                      </div>
                      <div className="mt-1.5 font-display text-2xl font-bold text-ink tabular-nums">
                        {factor.metric}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-[11px] uppercase tracking-wider text-ink-muted">Sub-score</div>
                      <div className="font-display text-2xl font-bold tabular-nums" style={{ color: meta.color }}>
                        {factor.subScore}<span className="text-sm text-ink-muted">/100</span>
                      </div>
                    </div>
                  </div>

                  {/* Stats Chips */}
                  <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {Object.entries(factor.stats).map(([k, v]) => (
                      <div key={k} className="rounded-xl bg-surface-elevated border border-line px-3.5 py-2.5">
                        <div className="text-[10px] uppercase tracking-wider text-ink-muted">{k}</div>
                        <div className="mt-0.5 text-sm font-semibold text-ink tabular-nums truncate">
                          {typeof v === "number" && (k.includes("Used") || k.includes("Limit") || k.includes("Credit"))
                            ? formatINR(v)
                            : String(v)}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Explanations Grid */}
                  <div className="mt-4 grid md:grid-cols-3 gap-4 text-xs leading-relaxed">
                    <div className="rounded-xl bg-surface-elevated/60 p-3.5 border border-line">
                      <div className="font-semibold text-blue-400 mb-1">Why it matters</div>
                      <p className="text-ink-secondary">{factor.whyItMatters}</p>
                    </div>
                    <div className="rounded-xl bg-surface-elevated/60 p-3.5 border border-line">
                      <div className="font-semibold text-amber-400 mb-1">Potential risks</div>
                      <p className="text-ink-secondary">{factor.risks}</p>
                    </div>
                    <div className="rounded-xl bg-surface-elevated/60 p-3.5 border border-line">
                      <div className="font-semibold text-emerald-400 mb-1">Recommended actions</div>
                      <ul className="space-y-1 text-ink-secondary list-disc list-inside">
                        {factor.actions.map((a) => (
                          <li key={a}>{a}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Credit Enquiries Log */}
          <div className="glass-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="font-display text-base font-semibold text-ink">Credit Enquiries Log</h3>
                <p className="text-xs text-ink-muted">Track hard vs. soft enquiries affecting your 6-month window</p>
              </div>
              <button onClick={() => setShowEnqModal(true)} className="btn-secondary text-xs !py-2">
                <Plus className="h-3.5 w-3.5" />
                Log Enquiry
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-ink-muted uppercase tracking-wider text-[10px]">
                    <th className="pb-2.5 pr-4">Lender</th>
                    <th className="pb-2.5 pr-4">Type</th>
                    <th className="pb-2.5 pr-4">Date</th>
                    <th className="pb-2.5 pr-4">Amount</th>
                    <th className="pb-2.5">Enquiry Kind</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {data.enquiryList.map((e) => (
                    <tr key={e.id}>
                      <td className="py-3 pr-4 font-semibold text-ink">{e.lender}</td>
                      <td className="py-3 pr-4 text-ink-secondary">{ENQUIRY_TYPE_LABELS[e.enquiryType] || e.enquiryType}</td>
                      <td className="py-3 pr-4 text-ink-secondary">{formatDateIN(e.enquiryDate)}</td>
                      <td className="py-3 pr-4 tabular-nums text-ink">{e.amountRequested ? formatINR(e.amountRequested) : "—"}</td>
                      <td className="py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                            e.status === "HARD"
                              ? "bg-amber-500/15 text-amber-400"
                              : "bg-emerald-500/15 text-emerald-400"
                          }`}
                        >
                          {e.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* CTA */}
          <div className="flex flex-wrap items-center justify-between gap-4 glass-card p-5">
            <div className="flex items-center gap-3">
              <Sparkles className="h-5 w-5 text-cyan-400" />
              <div className="text-sm font-medium text-ink">
                Ready to act on these insights? View your personalized improvement plan.
              </div>
            </div>
            <Link href="/improvement" className="btn-primary text-xs">
              View Improvement Plan
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}

      {/* Add Enquiry Modal */}
      {showEnqModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
          <div className="glass-card w-full max-w-md p-6">
            <h3 className="font-display text-lg font-semibold text-ink mb-4">Log Credit Enquiry</h3>
            <form onSubmit={handleLogEnquiry} className="space-y-3.5">
              <div>
                <label className="label-text">Lender / Bank</label>
                <input
                  className="input-field"
                  value={enqForm.lender}
                  onChange={(e) => setEnqForm({ ...enqForm, lender: e.target.value })}
                  placeholder="e.g., Axis Bank"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-text">Product Type</label>
                  <select
                    className="input-field"
                    value={enqForm.enquiryType}
                    onChange={(e) => setEnqForm({ ...enqForm, enquiryType: e.target.value })}
                  >
                    <option value="CREDIT_CARD">Credit Card</option>
                    <option value="PERSONAL_LOAN">Personal Loan</option>
                    <option value="AUTO_LOAN">Auto Loan</option>
                    <option value="HOME_LOAN">Home Loan</option>
                    <option value="BNPL">BNPL</option>
                  </select>
                </div>
                <div>
                  <label className="label-text">Enquiry Type</label>
                  <select
                    className="input-field"
                    value={enqForm.status}
                    onChange={(e) => setEnqForm({ ...enqForm, status: e.target.value })}
                  >
                    <option value="HARD">Hard Enquiry</option>
                    <option value="SOFT">Soft Check</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-text">Date</label>
                  <input
                    type="date"
                    className="input-field"
                    value={enqForm.enquiryDate}
                    onChange={(e) => setEnqForm({ ...enqForm, enquiryDate: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="label-text">Amount (₹)</label>
                  <input
                    type="number"
                    className="input-field"
                    value={enqForm.amountRequested}
                    onChange={(e) => setEnqForm({ ...enqForm, amountRequested: e.target.value })}
                    placeholder="Optional"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowEnqModal(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save Enquiry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
