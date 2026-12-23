"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Plus,
  CreditCard,
  Landmark,
  Pencil,
  Trash2,
  X,
  IndianRupee,
  Wallet,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useToast } from "@/components/ToastProvider";
import { formatINR, formatDateIN, ACCOUNT_TYPE_LABELS } from "@/lib/utils";

const EMPTY_FORM = {
  name: "",
  lender: "",
  accountType: "CREDIT_CARD",
  accountNumberLast4: "",
  creditLimit: "",
  currentBalance: "",
  originalAmount: "",
  emiAmount: "",
  interestRate: "",
  tenureMonths: "",
  dueDay: "5",
  openedAt: new Date().toISOString().slice(0, 10),
  status: "ACTIVE",
};

export default function AccountsPage() {
  const { toast } = useToast();
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL"); // ALL | CREDIT_CARD | LOAN
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadAccounts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/accounts");
      if (res.ok) {
        const json = await res.json();
        setAccounts(json.accounts || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  const openAdd = (defaultType = "CREDIT_CARD") => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, accountType: defaultType });
    setModalOpen(true);
  };

  const openEdit = (acc) => {
    setEditing(acc);
    setForm({
      name: acc.name || "",
      lender: acc.lender || "",
      accountType: acc.accountType || "CREDIT_CARD",
      accountNumberLast4: acc.accountNumberLast4 || "",
      creditLimit: acc.creditLimit ?? "",
      currentBalance: acc.currentBalance ?? "",
      originalAmount: acc.originalAmount ?? "",
      emiAmount: acc.emiAmount ?? "",
      interestRate: acc.interestRate ?? "",
      tenureMonths: acc.tenureMonths ?? "",
      dueDay: acc.dueDay ?? "",
      openedAt: acc.openedAt ? new Date(acc.openedAt).toISOString().slice(0, 10) : "",
      status: acc.status || "ACTIVE",
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const isCard = form.accountType === "CREDIT_CARD";
    const payload = {
      name: form.name.trim(),
      lender: form.lender.trim(),
      accountType: form.accountType,
      accountNumberLast4: form.accountNumberLast4.trim() || null,
      creditLimit: isCard ? Number(form.creditLimit || 0) : null,
      currentBalance: Number(form.currentBalance || 0),
      originalAmount: !isCard && form.originalAmount ? Number(form.originalAmount) : null,
      emiAmount: !isCard && form.emiAmount ? Number(form.emiAmount) : null,
      interestRate: form.interestRate !== "" ? Number(form.interestRate) : null,
      tenureMonths: !isCard && form.tenureMonths ? Number(form.tenureMonths) : null,
      dueDay: form.dueDay ? Number(form.dueDay) : null,
      openedAt: form.openedAt,
      status: form.status,
    };

    try {
      const url = editing ? `/api/accounts/${editing.id}` : "/api/accounts";
      const method = editing ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error || "Failed to save account", "error");
        return;
      }
      toast(
        editing
          ? `Updated ${payload.name}. Credit analysis recalculated!`
          : `Added ${payload.name}. Credit analysis updated!`
      );
      setModalOpen(false);
      await loadAccounts();
    } catch {
      toast("Network error while saving account", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/accounts/${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) {
        toast("Could not delete account", "error");
        return;
      }
      toast(`Removed ${deleteTarget.name}`);
      setDeleteTarget(null);
      await loadAccounts();
    } finally {
      setDeleting(false);
    }
  };

  const activeCards = accounts.filter((a) => a.accountType === "CREDIT_CARD" && a.status === "ACTIVE");
  const activeLoans = accounts.filter((a) => a.accountType !== "CREDIT_CARD" && a.status === "ACTIVE");
  const totalLimit = activeCards.reduce((s, a) => s + Number(a.creditLimit || 0), 0);
  const totalCardBalance = activeCards.reduce((s, a) => s + Number(a.currentBalance || 0), 0);
  const totalEmi = activeLoans.reduce((s, a) => s + Number(a.emiAmount || 0), 0);
  const utilPct = totalLimit > 0 ? Math.round((totalCardBalance / totalLimit) * 1000) / 10 : 0;

  const filtered = accounts.filter((a) => {
    if (filter === "CREDIT_CARD") return a.accountType === "CREDIT_CARD";
    if (filter === "LOAN") return a.accountType !== "CREDIT_CARD";
    return true;
  });

  return (
    <AppShell
      title="Loans & Credit Cards"
      subtitle="Manage active and closed accounts. Every change immediately updates your credit health."
    >
      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="glass-card p-4">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Total Card Limit</span>
            <CreditCard className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="mt-1.5 font-display text-2xl font-bold text-ink tabular-nums">
            {formatINR(totalLimit)}
          </div>
          <div className="mt-1 text-[11px] text-ink-secondary">{activeCards.length} active card(s)</div>
        </div>

        <div className="glass-card p-4">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Card Balance</span>
            <Wallet className="h-4 w-4 text-blue-400" />
          </div>
          <div className="mt-1.5 font-display text-2xl font-bold text-ink tabular-nums">
            {formatINR(totalCardBalance)}
          </div>
          <div className={`mt-1 text-[11px] font-medium ${utilPct > 30 ? "text-amber-400" : "text-emerald-400"}`}>
            {utilPct}% utilization
          </div>
        </div>

        <div className="glass-card p-4">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Active Loans</span>
            <Landmark className="h-4 w-4 text-purple-400" />
          </div>
          <div className="mt-1.5 font-display text-2xl font-bold text-ink tabular-nums">
            {activeLoans.length}
          </div>
          <div className="mt-1 text-[11px] text-ink-secondary">
            {formatINR(activeLoans.reduce((s, a) => s + Number(a.currentBalance || 0), 0))} remaining
          </div>
        </div>

        <div className="glass-card p-4">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Monthly EMI Total</span>
            <IndianRupee className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-1.5 font-display text-2xl font-bold text-ink tabular-nums">
            {formatINR(totalEmi)}
          </div>
          <div className="mt-1 text-[11px] text-ink-secondary">Across active loans</div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-1 rounded-xl bg-surface p-1 border border-line">
          {[
            { id: "ALL", label: `All (${accounts.length})` },
            { id: "CREDIT_CARD", label: "Credit Cards" },
            { id: "LOAN", label: "Loans" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setFilter(t.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
                filter === t.id
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-ink-secondary hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <button onClick={() => openAdd("CREDIT_CARD")} className="btn-primary text-xs !py-2">
            <Plus className="h-4 w-4" />
            Add Credit Card
          </button>
          <button onClick={() => openAdd("PERSONAL_LOAN")} className="btn-secondary text-xs !py-2">
            <Plus className="h-4 w-4" />
            Add Loan
          </button>
        </div>
      </div>

      {/* Account Grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 gap-4 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-48 rounded-2xl bg-surface-elevated" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <CreditCard className="h-10 w-10 text-ink-muted mx-auto" />
          <h3 className="mt-3 font-display text-base font-semibold text-ink">No accounts found</h3>
          <p className="mt-1 text-xs text-ink-secondary">
            Add your credit cards or loans to start analyzing utilization and credit mix.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map((acc) => {
            const isCard = acc.accountType === "CREDIT_CARD";
            const pct =
              isCard && acc.creditLimit > 0
                ? Math.round((acc.currentBalance / acc.creditLimit) * 1000) / 10
                : 0;
            const loanPaidPct =
              !isCard && acc.originalAmount > 0
                ? Math.max(0, Math.min(100, Math.round(((acc.originalAmount - acc.currentBalance) / acc.originalAmount) * 100)))
                : 0;

            return (
              <div key={acc.id} className="glass-card p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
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
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          acc.status === "ACTIVE"
                            ? "bg-emerald-500/15 text-emerald-400"
                            : "bg-slate-500/20 text-slate-400"
                        }`}
                      >
                        {acc.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEdit(acc)}
                        className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-muted hover:text-blue-400 transition-colors"
                        title="Edit account"
                        aria-label={`Edit ${acc.name}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(acc)}
                        className="rounded-lg p-1.5 text-ink-muted hover:bg-rose-500/10 hover:text-rose-400 transition-colors"
                        title="Delete account"
                        aria-label={`Delete ${acc.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <h3 className="mt-3 font-display text-lg font-bold text-ink">{acc.name}</h3>
                  <p className="text-xs text-ink-muted">
                    {acc.lender}
                    {acc.accountNumberLast4 ? ` · •••• ${acc.accountNumberLast4}` : ""} · Opened{" "}
                    {formatDateIN(acc.openedAt, "monthYear")}
                  </p>

                  <div className="mt-4 flex items-baseline justify-between">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-ink-muted">
                        Outstanding Balance
                      </div>
                      <div className="font-display text-2xl font-bold text-ink tabular-nums">
                        {formatINR(acc.currentBalance)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] uppercase tracking-wider text-ink-muted">
                        {isCard ? "Credit Limit" : "Monthly EMI"}
                      </div>
                      <div className="font-display text-base font-semibold text-ink-secondary tabular-nums">
                        {isCard
                          ? formatINR(acc.creditLimit || 0)
                          : acc.emiAmount
                          ? formatINR(acc.emiAmount)
                          : "—"}
                      </div>
                    </div>
                  </div>

                  {/* Progress bar */}
                  {isCard && acc.creditLimit > 0 ? (
                    <div className="mt-3.5">
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="text-ink-muted">Utilization</span>
                        <span className={pct > 30 ? "text-amber-400 font-semibold" : "text-emerald-400 font-semibold"}>
                          {pct}%
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-surface-muted overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            pct > 50
                              ? "bg-gradient-to-r from-orange-500 to-rose-500"
                              : pct > 30
                              ? "bg-gradient-to-r from-amber-400 to-orange-500"
                              : "bg-gradient-to-r from-blue-500 to-cyan-400"
                          }`}
                          style={{ width: `${Math.min(100, pct)}%` }}
                        />
                      </div>
                    </div>
                  ) : !isCard && acc.originalAmount > 0 ? (
                    <div className="mt-3.5">
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="text-ink-muted">Principal Repaid</span>
                        <span className="text-cyan-400 font-semibold">{loanPaidPct}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-surface-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-purple-500 to-cyan-400"
                          style={{ width: `${loanPaidPct}%` }}
                        />
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="mt-4 pt-3 border-t border-line flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
                  <span>Due day: {acc.dueDay ? `${acc.dueDay}th of month` : "—"}</span>
                  <span>Interest: {acc.interestRate !== null && acc.interestRate !== undefined ? `${acc.interestRate}% p.a.` : "—"}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="glass-card w-full max-w-lg p-6 my-8">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display text-lg font-bold text-ink">
                {editing ? "Edit Credit Account" : "Add Credit Account"}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-ink-muted hover:bg-surface-muted hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="label-text">Account Type</label>
                  <select
                    className="input-field"
                    value={form.accountType}
                    onChange={(e) => setForm({ ...form, accountType: e.target.value })}
                  >
                    <option value="CREDIT_CARD">Credit Card</option>
                    <option value="PERSONAL_LOAN">Personal Loan</option>
                    <option value="AUTO_LOAN">Auto Loan</option>
                    <option value="HOME_LOAN">Home Loan</option>
                    <option value="EDUCATION_LOAN">Education Loan</option>
                    <option value="CONSUMER_LOAN">Consumer Loan</option>
                  </select>
                </div>
                <div>
                  <label className="label-text">Status</label>
                  <select
                    className="input-field"
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="label-text">Account Name</label>
                  <input
                    className="input-field"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder={form.accountType === "CREDIT_CARD" ? "HDFC Regalia Gold" : "ICICI Home Loan"}
                    required
                  />
                </div>
                <div>
                  <label className="label-text">Bank / Lender</label>
                  <input
                    className="input-field"
                    value={form.lender}
                    onChange={(e) => setForm({ ...form, lender: e.target.value })}
                    placeholder="HDFC Bank"
                    required
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="label-text">Current Balance (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="input-field"
                    value={form.currentBalance}
                    onChange={(e) => setForm({ ...form, currentBalance: e.target.value })}
                    placeholder="15000"
                    required
                  />
                </div>
                {form.accountType === "CREDIT_CARD" ? (
                  <div>
                    <label className="label-text">Credit Limit (₹)</label>
                    <input
                      type="number"
                      min="0"
                      className="input-field"
                      value={form.creditLimit}
                      onChange={(e) => setForm({ ...form, creditLimit: e.target.value })}
                      placeholder="100000"
                      required
                    />
                  </div>
                ) : (
                  <div>
                    <label className="label-text">Original Loan Amount (₹)</label>
                    <input
                      type="number"
                      min="0"
                      className="input-field"
                      value={form.originalAmount}
                      onChange={(e) => setForm({ ...form, originalAmount: e.target.value })}
                      placeholder="500000"
                    />
                  </div>
                )}
              </div>

              {form.accountType !== "CREDIT_CARD" && (
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="label-text">Monthly EMI (₹)</label>
                    <input
                      type="number"
                      min="0"
                      className="input-field"
                      value={form.emiAmount}
                      onChange={(e) => setForm({ ...form, emiAmount: e.target.value })}
                      placeholder="12500"
                    />
                  </div>
                  <div>
                    <label className="label-text">Tenure (Months)</label>
                    <input
                      type="number"
                      min="1"
                      className="input-field"
                      value={form.tenureMonths}
                      onChange={(e) => setForm({ ...form, tenureMonths: e.target.value })}
                      placeholder="60"
                    />
                  </div>
                </div>
              )}

              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="label-text">Opening Date</label>
                  <input
                    type="date"
                    className="input-field"
                    value={form.openedAt}
                    onChange={(e) => setForm({ ...form, openedAt: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="label-text">Due Day (1–31)</label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    className="input-field"
                    value={form.dueDay}
                    onChange={(e) => setForm({ ...form, dueDay: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label-text">Interest % p.a.</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    className="input-field"
                    value={form.interestRate}
                    onChange={(e) => setForm({ ...form, interestRate: e.target.value })}
                    placeholder="9.5"
                  />
                </div>
              </div>

              <div>
                <label className="label-text">Last 4 Digits (Optional)</label>
                <input
                  maxLength={4}
                  className="input-field"
                  value={form.accountNumberLast4}
                  onChange={(e) => setForm({ ...form, accountNumberLast4: e.target.value })}
                  placeholder="4821"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-3">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? "Saving..." : editing ? "Save Changes" : "Add Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.name || "account"}?`}
        description="This removes the account from your SureScore tracking and recalculates utilization and credit mix immediately."
        confirmLabel="Delete Account"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </AppShell>
  );
}
