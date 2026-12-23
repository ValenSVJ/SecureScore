"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import {
  FileText,
  UploadCloud,
  Printer,
  Trash2,
  ShieldAlert,
  Eye,
  X,
  CheckCircle2,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useToast } from "@/components/ToastProvider";
import {
  formatDateIN,
  formatFileSize,
  formatINR,
  ACCOUNT_TYPE_LABELS,
} from "@/lib/utils";

const DOC_TYPE_LABELS = {
  CREDIT_REPORT: "Credit Report",
  NOC: "Loan NOC",
  STATEMENT: "Card Statement",
  SALARY_SLIP: "Income Proof",
  OTHER: "Supporting Doc",
};

export default function ReportsPage() {
  const { toast } = useToast();
  const fileRef = useRef(null);

  const [documents, setDocuments] = useState([]);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [docForm, setDocForm] = useState({
    title: "",
    docType: "STATEMENT",
    summary: "",
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [dRes, oRes] = await Promise.all([
        fetch("/api/documents"),
        fetch("/api/credit/overview"),
      ]);
      if (dRes.ok) setDocuments((await dRes.json()).documents || []);
      if (oRes.ok) setOverview(await oRes.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      toast("Please choose a file first.", "error");
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", selectedFile);
      fd.append("title", docForm.title.trim() || selectedFile.name);
      fd.append("docType", docForm.docType);
      fd.append("summary", docForm.summary.trim());

      const res = await fetch("/api/documents", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error || "Upload failed", "error");
        return;
      }
      toast("Document uploaded securely!");
      setDocForm({ title: "", docType: "STATEMENT", summary: "" });
      setSelectedFile(null);
      if (fileRef.current) fileRef.current.value = "";
      await loadData();
    } catch {
      toast("Network error uploading file", "error");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/documents/${deleteTarget.id}`, { method: "DELETE" });
      if (res.ok) {
        toast("Document deleted.");
        setDeleteTarget(null);
        await loadData();
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppShell
      title="Credit Reports & Documents"
      subtitle="Review your synthetic demo credit report summary and store supporting financial documents."
    >
      {/* Demo Report Banner */}
      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-blue-500/25 bg-blue-500/10 p-4 text-xs text-ink-secondary">
        <ShieldAlert className="h-5 w-5 text-cyan-400 shrink-0 mt-0.5" />
        <div>
          <strong className="text-ink">Simulated Demo Reports:</strong> All credit reports
          generated inside SureScore are synthetic educational summaries mirroring typical Indian
          credit bureau sections. They are not official CIBIL reports.
        </div>
      </div>

      {/* Featured Demo Report Card */}
      <div className="hero-score-card rounded-3xl p-6 mb-6 flex flex-wrap items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2">
            <span className="rounded-full bg-amber-500/20 border border-amber-400/35 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
              Demo Report
            </span>
            <span className="text-xs text-slate-400">
              Generated {formatDateIN(overview?.lastUpdated || new Date())}
            </span>
          </div>
          <h2 className="font-display text-2xl font-bold text-white">
            SureScore Comprehensive Credit Summary
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            Includes your simulated health index ({overview?.simulatedScore ?? "—"}), 5-factor
            breakdown, active & closed accounts, payment consistency ({overview?.payment?.onTimeRate ?? "—"}%),
            and recent enquiry summary.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setShowReportModal(true)}
            className="btn-primary text-xs"
            disabled={!overview}
          >
            <Eye className="h-4 w-4" />
            View Demo Report
          </button>
          <button
            onClick={() => {
              setShowReportModal(true);
              setTimeout(() => window.print(), 300);
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/15 transition-colors"
            disabled={!overview}
          >
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Document Vault List */}
        <div className="lg:col-span-7 glass-card p-6">
          <h3 className="font-display text-base font-semibold text-ink mb-4">
            Available Documents ({documents.length})
          </h3>

          {loading ? (
            <div className="space-y-3 animate-pulse">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-20 rounded-xl bg-surface-elevated" />
              ))}
            </div>
          ) : documents.length === 0 ? (
            <p className="py-10 text-center text-xs text-ink-muted">No documents stored yet.</p>
          ) : (
            <div className="space-y-3">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className="rounded-xl border border-line bg-surface-elevated/70 p-4 flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm font-semibold text-ink truncate">{doc.title}</h4>
                        <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[10px] font-medium text-ink-secondary">
                          {DOC_TYPE_LABELS[doc.docType] || doc.docType}
                        </span>
                        {doc.isDemo && (
                          <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-400">
                            DEMO
                          </span>
                        )}
                      </div>
                      {doc.summary && (
                        <p className="mt-1 text-xs text-ink-secondary leading-relaxed">
                          {doc.summary}
                        </p>
                      )}
                      <div className="mt-1.5 text-[11px] text-ink-muted">
                        {doc.fileName} · {formatFileSize(doc.fileSize)} · Uploaded{" "}
                        {formatDateIN(doc.uploadedAt)}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setDeleteTarget(doc)}
                    className="rounded-lg p-1.5 text-ink-muted hover:bg-rose-500/10 hover:text-rose-400 shrink-0"
                    aria-label="Delete document"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upload Supporting Document Form */}
        <div className="lg:col-span-5 glass-card p-6 h-fit">
          <div className="flex items-center gap-2 mb-4">
            <UploadCloud className="h-5 w-5 text-cyan-400" />
            <h3 className="font-display text-base font-semibold text-ink">
              Upload Supporting Document
            </h3>
          </div>
          <p className="text-xs text-ink-secondary mb-4">
            Store NOC letters, card statements, or income proofs (PDF, PNG, JPG, TXT, CSV — max 5 MB).
          </p>

          <form onSubmit={handleUpload} className="space-y-3.5">
            <div>
              <label className="label-text">Document Title</label>
              <input
                className="input-field"
                value={docForm.title}
                onChange={(e) => setDocForm({ ...docForm, title: e.target.value })}
                placeholder="e.g., SBI Loan Closure NOC"
              />
            </div>

            <div>
              <label className="label-text">Category</label>
              <select
                className="input-field"
                value={docForm.docType}
                onChange={(e) => setDocForm({ ...docForm, docType: e.target.value })}
              >
                <option value="STATEMENT">Card Statement</option>
                <option value="NOC">Loan NOC / Closure Letter</option>
                <option value="CREDIT_REPORT">Credit Report</option>
                <option value="SALARY_SLIP">Salary Slip / Income Proof</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div>
              <label className="label-text">Summary Note (Optional)</label>
              <input
                className="input-field"
                value={docForm.summary}
                onChange={(e) => setDocForm({ ...docForm, summary: e.target.value })}
                placeholder="Short description..."
              />
            </div>

            <div>
              <label className="label-text">File</label>
              <input
                ref={fileRef}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.csv"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="block w-full text-xs text-ink-secondary file:mr-3 file:rounded-lg file:border-0 file:bg-blue-600/20 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-blue-300 hover:file:bg-blue-600/30 cursor-pointer"
                required
              />
            </div>

            <button type="submit" disabled={uploading} className="btn-primary w-full text-xs">
              {uploading ? "Uploading..." : "Upload Document"}
            </button>
          </form>
        </div>
      </div>

      {/* Live Demo Report Preview Modal */}
      {showReportModal && overview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-surface border border-line rounded-2xl w-full max-w-3xl p-6 sm:p-8 my-8 shadow-2xl">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-line">
              <div>
                <div className="inline-flex items-center gap-2">
                  <span className="font-display text-xl font-bold text-ink">
                    SureScore Credit Report Summary
                  </span>
                  <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-amber-400">
                    SIMULATED DEMO
                  </span>
                </div>
                <p className="text-xs text-ink-muted mt-1">
                  Generated on {formatDateIN(new Date())} · Not an official bureau report
                </p>
              </div>
              <button
                onClick={() => setShowReportModal(false)}
                className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl bg-surface-elevated border border-line p-3">
                <div className="text-[10px] uppercase text-ink-muted">Simulated Index</div>
                <div className="font-display text-2xl font-bold text-cyan-400 tabular-nums">
                  {overview.simulatedScore}
                </div>
              </div>
              <div className="rounded-xl bg-surface-elevated border border-line p-3">
                <div className="text-[10px] uppercase text-ink-muted">Utilization</div>
                <div className="font-display text-2xl font-bold text-ink tabular-nums">
                  {overview.utilization.utilizationPct}%
                </div>
              </div>
              <div className="rounded-xl bg-surface-elevated border border-line p-3">
                <div className="text-[10px] uppercase text-ink-muted">On-Time Rate</div>
                <div className="font-display text-2xl font-bold text-emerald-400 tabular-nums">
                  {overview.payment.onTimeRate}%
                </div>
              </div>
              <div className="rounded-xl bg-surface-elevated border border-line p-3">
                <div className="text-[10px] uppercase text-ink-muted">Total Debt</div>
                <div className="font-display text-lg font-bold text-ink tabular-nums mt-1">
                  {formatINR(overview.financialOverview.totalOutstanding)}
                </div>
              </div>
            </div>

            <h4 className="mt-6 text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Credit Accounts Summary
            </h4>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-ink-muted">
                    <th className="py-2 pr-3">Account</th>
                    <th className="py-2 pr-3">Type</th>
                    <th className="py-2 pr-3">Balance</th>
                    <th className="py-2 pr-3">Limit / EMI</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {overview.accounts.map((a) => (
                    <tr key={a.id}>
                      <td className="py-2.5 pr-3 font-medium text-ink">{a.name}</td>
                      <td className="py-2.5 pr-3 text-ink-secondary">{ACCOUNT_TYPE_LABELS[a.accountType]}</td>
                      <td className="py-2.5 pr-3 tabular-nums text-ink">{formatINR(a.currentBalance)}</td>
                      <td className="py-2.5 pr-3 tabular-nums text-ink-secondary">
                        {a.creditLimit ? formatINR(a.creditLimit) : a.emiAmount ? `${formatINR(a.emiAmount)}/mo` : "—"}
                      </td>
                      <td className="py-2.5">
                        <span className="inline-flex items-center gap-1 text-emerald-400">
                          <CheckCircle2 className="h-3 w-3" />
                          {a.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-6 rounded-xl bg-surface-elevated p-3 text-[11px] text-ink-muted border border-line">
              {overview.disclaimer}
            </p>

            <div className="mt-5 flex justify-end gap-2.5">
              <button onClick={() => window.print()} className="btn-secondary text-xs">
                <Printer className="h-4 w-4" />
                Print Report
              </button>
              <button onClick={() => setShowReportModal(false)} className="btn-primary text-xs">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete document?"
        description={`Remove "${deleteTarget?.title}" from your SureScore vault?`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </AppShell>
  );
}
