"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Plus,
  CalendarClock,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Trash2,
  X,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useToast } from "@/components/ToastProvider";
import {
  formatINR,
  formatDateIN,
  getDaysUntil,
  PAYMENT_TYPE_LABELS,
} from "@/lib/utils";

export default function PaymentsPage() {
  const { toast } = useToast();
  const [tab, setTab] = useState("upcoming"); // upcoming | history
  const [upcoming, setUpcoming] = useState([]);
  const [history, setHistory] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    accountId: "",
    accountName: "",
    title: "",
    paymentType: "CARD_BILL",
    amount: "",
    dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    status: "UPCOMING",
    notes: "",
  });

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [uRes, hRes, aRes] = await Promise.all([
        fetch("/api/payments?type=upcoming"),
        fetch("/api/payments?type=history"),
        fetch("/api/accounts"),
      ]);
      if (uRes.ok) setUpcoming((await uRes.json()).payments || []);
      if (hRes.ok) setHistory((await hRes.json()).payments || []);
      if (aRes.ok) setAccounts((await aRes.json()).accounts || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleMarkPaid = async (payment, status = "ON_TIME") => {
    try {
      const res = await fetch(`/api/payments/${payment.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, reduceAccountBalance: status === "ON_TIME" }),
      });
      if (!res.ok) {
        toast("Could not update payment status", "error");
        return;
      }
      toast(
        status === "ON_TIME"
          ? `Marked "${payment.title}" as paid on time!`
          : `Updated "${payment.title}" to ${status.replace("_", " ")}.`
      );
      await loadAll();
    } catch {
      toast("Network error updating payment", "error");
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const acc = accounts.find((a) => a.id === form.accountId);
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountId: form.accountId || null,
          accountName: form.accountName || acc?.name || "Manual Account",
          title: form.title.trim(),
          paymentType: form.paymentType,
          amount: Number(form.amount),
          dueDate: form.dueDate,
          status: form.status,
          notes: form.notes || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error || "Could not add payment", "error");
        return;
      }
      toast("Payment reminder saved!");
      setModalOpen(false);
      setForm({
        accountId: "",
        accountName: "",
        title: "",
        paymentType: "CARD_BILL",
        amount: "",
        dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
        status: "UPCOMING",
        notes: "",
      });
      await loadAll();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/payments/${deleteTarget.id}`, { method: "DELETE" });
      if (res.ok) {
        toast("Payment record removed.");
        setDeleteTarget(null);
        await loadAll();
      }
    } finally {
      setDeleting(false);
    }
  };

  const overdueList = upcoming.filter((p) => getDaysUntil(p.dueDate) < 0);
  const totalUpcomingAmt = upcoming.reduce((s, p) => s + Number(p.amount || 0), 0);
  const onTimeCount = history.filter((p) => p.status === "ON_TIME").length;
  const onTimePct = history.length > 0 ? Math.round((onTimeCount / history.length) * 1000) / 10 : 100;

  return (
    <AppShell
      title="Payment Tracker"
      subtitle="Track upcoming EMIs and card bills, log payments, and protect your on-time streak."
    >
      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="glass-card p-4">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Upcoming Dues</span>
            <CalendarClock className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="mt-1.5 font-display text-2xl font-bold text-ink tabular-nums">
            {formatINR(totalUpcomingAmt)}
          </div>
          <div className="mt-1 text-[11px] text-ink-secondary">{upcoming.length} bill(s) scheduled</div>
        </div>

        <div className="glass-card p-4">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Overdue Alerts</span>
            <AlertTriangle className="h-4 w-4 text-rose-400" />
          </div>
          <div className={`mt-1.5 font-display text-2xl font-bold tabular-nums ${overdueList.length > 0 ? "text-rose-400" : "text-emerald-400"}`}>
            {overdueList.length}
          </div>
          <div className="mt-1 text-[11px] text-ink-secondary">
            {overdueList.length > 0 ? "Action needed immediately" : "All caught up!"}
          </div>
        </div>

        <div className="glass-card p-4">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>On-Time Rate</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-1.5 font-display text-2xl font-bold text-emerald-400 tabular-nums">
            {onTimePct}%
          </div>
          <div className="mt-1 text-[11px] text-ink-secondary">
            {onTimeCount} of {history.length} recorded
          </div>
        </div>

        <div className="glass-card p-4">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Late / Missed</span>
            <Clock className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-1.5 font-display text-2xl font-bold text-ink tabular-nums">
            {history.filter((p) => p.status !== "ON_TIME").length}
          </div>
          <div className="mt-1 text-[11px] text-ink-secondary">Historical blemishes</div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-1 rounded-xl bg-surface p-1 border border-line">
          <button
            onClick={() => setTab("upcoming")}
            className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-all ${
              tab === "upcoming" ? "bg-blue-600 text-white shadow-sm" : "text-ink-secondary hover:text-ink"
            }`}
          >
            Upcoming & Reminders ({upcoming.length})
          </button>
          <button
            onClick={() => setTab("history")}
            className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-all ${
              tab === "history" ? "bg-blue-600 text-white shadow-sm" : "text-ink-secondary hover:text-ink"
            }`}
          >
            Payment History ({history.length})
          </button>
        </div>

        <button onClick={() => setModalOpen(true)} className="btn-primary text-xs !py-2">
          <Plus className="h-4 w-4" />
          Add Payment / Reminder
        </button>
      </div>

      {/* List / Table */}
      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 rounded-2xl bg-surface-elevated" />
          ))}
        </div>
      ) : tab === "upcoming" ? (
        upcoming.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <CheckCircle2 className="h-10 w-10 text-emerald-400 mx-auto" />
            <h3 className="mt-3 font-display text-base font-semibold text-ink">
              No upcoming payments due
            </h3>
            <p className="mt-1 text-xs text-ink-secondary">
              Add your next EMI or credit card bill reminder to stay ahead of due dates.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {upcoming.map((p) => {
              const days = getDaysUntil(p.dueDate);
              const isOverdue = days < 0;
              const isSoon = days >= 0 && days <= 7;
              return (
                <div
                  key={p.id}
                  className={`glass-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 ${
                    isOverdue ? "border-rose-500/40" : isSoon ? "border-amber-500/35" : ""
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        isOverdue
                          ? "bg-rose-500/15 text-rose-400"
                          : isSoon
                          ? "bg-amber-500/15 text-amber-400"
                          : "bg-blue-500/15 text-blue-400"
                      }`}
                    >
                      {isOverdue ? <AlertTriangle className="h-5 w-5" /> : <CalendarClock className="h-5 w-5" />}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-ink">{p.title}</h3>
                        <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[10px] font-medium text-ink-secondary">
                          {PAYMENT_TYPE_LABELS[p.paymentType] || p.paymentType}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            isOverdue
                              ? "bg-rose-500/15 text-rose-400"
                              : isSoon
                              ? "bg-amber-500/15 text-amber-400"
                              : "bg-cyan-500/15 text-cyan-400"
                          }`}
                        >
                          {isOverdue
                            ? `${Math.abs(days)}d Overdue`
                            : days === 0
                            ? "Due Today"
                            : `Due in ${days}d`}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-ink-muted">
                        {p.accountName} · Due {formatDateIN(p.dueDate)}
                      </p>
                      {p.notes && <p className="mt-1 text-[11px] text-ink-secondary">{p.notes}</p>}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 ml-auto">
                    <div className="text-right mr-2">
                      <div className="font-display text-lg font-bold text-ink tabular-nums">
                        {formatINR(p.amount)}
                      </div>
                    </div>
                    <button
                      onClick={() => handleMarkPaid(p, isOverdue ? "LATE" : "ON_TIME")}
                      className="btn-primary !py-2 !px-3.5 text-xs"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Mark Paid
                    </button>
                    <button
                      onClick={() => setDeleteTarget(p)}
                      className="rounded-xl p-2 text-ink-muted hover:bg-rose-500/10 hover:text-rose-400 transition-colors"
                      aria-label="Delete payment"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div className="glass-card p-5 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-line text-[10px] uppercase tracking-wider text-ink-muted">
                <th className="pb-3 pr-4">Payment</th>
                <th className="pb-3 pr-4">Account</th>
                <th className="pb-3 pr-4">Type</th>
                <th className="pb-3 pr-4">Due Date</th>
                <th className="pb-3 pr-4">Amount</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {history.slice(0, 40).map((p) => (
                <tr key={p.id} className="hover:bg-surface-elevated/40">
                  <td className="py-3 pr-4 font-semibold text-ink">{p.title}</td>
                  <td className="py-3 pr-4 text-ink-secondary">{p.accountName}</td>
                  <td className="py-3 pr-4 text-ink-muted">{PAYMENT_TYPE_LABELS[p.paymentType]}</td>
                  <td className="py-3 pr-4 text-ink-secondary">{formatDateIN(p.dueDate)}</td>
                  <td className="py-3 pr-4 font-semibold tabular-nums text-ink">{formatINR(p.amount)}</td>
                  <td className="py-3 pr-4">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        p.status === "ON_TIME"
                          ? "bg-emerald-500/15 text-emerald-400"
                          : p.status === "LATE"
                          ? "bg-amber-500/15 text-amber-400"
                          : "bg-rose-500/15 text-rose-400"
                      }`}
                    >
                      {p.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() => setDeleteTarget(p)}
                      className="text-ink-muted hover:text-rose-400 transition-colors"
                      aria-label="Delete payment record"
                    >
                      <Trash2 className="h-3.5 w-3.5 inline" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Payment Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
          <div className="glass-card w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-ink">Add Payment / Reminder</h3>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-ink-muted hover:bg-surface-muted hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAdd} className="space-y-3.5">
              <div>
                <label className="label-text">Linked Account</label>
                <select
                  className="input-field"
                  value={form.accountId}
                  onChange={(e) => {
                    const acc = accounts.find((a) => a.id === e.target.value);
                    setForm({
                      ...form,
                      accountId: e.target.value,
                      accountName: acc?.name || "",
                      paymentType: acc?.accountType === "CREDIT_CARD" ? "CARD_BILL" : "EMI",
                      amount: acc?.emiAmount || form.amount,
                    });
                  }}
                >
                  <option value="">Manual / Custom Account</option>
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.lender})
                    </option>
                  ))}
                </select>
              </div>

              {!form.accountId && (
                <div>
                  <label className="label-text">Account Name</label>
                  <input
                    className="input-field"
                    value={form.accountName}
                    onChange={(e) => setForm({ ...form, accountName: e.target.value })}
                    placeholder="e.g., Axis Bank Card"
                    required
                  />
                </div>
              )}

              <div>
                <label className="label-text">Payment Title</label>
                <input
                  className="input-field"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g., HDFC Millennia Bill — Jan 2027"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-text">Type</label>
                  <select
                    className="input-field"
                    value={form.paymentType}
                    onChange={(e) => setForm({ ...form, paymentType: e.target.value })}
                  >
                    <option value="CARD_BILL">Card Bill</option>
                    <option value="EMI">EMI</option>
                    <option value="EXTRA_PAYMENT">Extra Payment</option>
                  </select>
                </div>
                <div>
                  <label className="label-text">Status</label>
                  <select
                    className="input-field"
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                  >
                    <option value="UPCOMING">Upcoming Reminder</option>
                    <option value="ON_TIME">Paid On Time</option>
                    <option value="LATE">Paid Late</option>
                    <option value="MISSED">Missed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-text">Amount (₹)</label>
                  <input
                    type="number"
                    min="1"
                    className="input-field"
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    placeholder="13450"
                    required
                  />
                </div>
                <div>
                  <label className="label-text">Due Date</label>
                  <input
                    type="date"
                    className="input-field"
                    value={form.dueDate}
                    onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="label-text">Notes (Optional)</label>
                <input
                  className="input-field"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Auto-debit reminder..."
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? "Saving..." : "Save Payment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete payment record?"
        description={`Remove "${deleteTarget?.title}" from your payment tracker?`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </AppShell>
  );
}
