"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  User,
  Moon,
  Sun,
  Bell,
  Save,
  LogOut,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import { useTheme } from "@/components/ThemeProvider";
import { useToast } from "@/components/ToastProvider";

export default function SettingsPage() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    city: "",
    panMasked: "",
    monthlyIncome: 85000,
    creditGoalScore: 780,
    notificationsEnabled: true,
  });

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.user) {
          setUserEmail(json.user.email || "");
          setForm({
            fullName: json.user.fullName || "",
            phone: json.user.profile?.phone || "",
            city: json.user.profile?.city || "",
            panMasked: json.user.profile?.panMasked || "",
            monthlyIncome: json.user.profile?.monthlyIncome ?? 85000,
            creditGoalScore: json.user.profile?.creditGoalScore ?? 780,
            notificationsEnabled: json.user.profile?.notificationsEnabled ?? true,
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName,
          phone: form.phone || null,
          city: form.city || null,
          panMasked: form.panMasked || null,
          monthlyIncome: Number(form.monthlyIncome || 0),
          creditGoalScore: Number(form.creditGoalScore || 780),
          notificationsEnabled: form.notificationsEnabled,
          theme,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error || "Could not save settings", "error");
        return;
      }
      toast("Profile & preferences saved!");
    } catch {
      toast("Network error saving settings", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleThemeSwitch = async (nextTheme) => {
    setTheme(nextTheme);
    try {
      await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: nextTheme }),
      });
      toast(`Switched to ${nextTheme === "dark" ? "Dark Obsidian" : "Clean Light"} theme.`, "info");
    } catch {}
  };

  const handlePopulateDemo = async () => {
    try {
      const res = await fetch("/api/demo/populate", { method: "POST" });
      const json = await res.json();
      if (json.seeded) {
        toast("Sample Indian demo profile populated!");
      } else {
        toast("Your account already has financial data loaded.", "info");
      }
    } catch {
      toast("Failed to populate demo data", "error");
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    toast("Signed out securely.", "info");
    router.push("/login");
    router.refresh();
  };

  return (
    <AppShell
      title="Profile & Settings"
      subtitle="Manage your personal information, appearance preference, and credit goals."
    >
      {loading ? (
        <div className="h-96 glass-card animate-pulse" />
      ) : (
        <div className="grid lg:grid-cols-12 gap-6 max-w-5xl">
          {/* Personal Details Form */}
          <form onSubmit={handleSave} className="lg:col-span-7 glass-card p-6 space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-line">
              <User className="h-5 w-5 text-blue-400" />
              <h2 className="font-display text-base font-semibold text-ink">Personal Details</h2>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label-text">Full Name</label>
                <input
                  className="input-field"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="label-text">Email Address</label>
                <input className="input-field opacity-65 cursor-not-allowed" value={userEmail} disabled />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label-text">Phone Number</label>
                <input
                  className="input-field"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                />
              </div>
              <div>
                <label className="label-text">City</label>
                <input
                  className="input-field"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="Bengaluru"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="label-text">Masked PAN (Demo)</label>
                <input
                  className="input-field"
                  value={form.panMasked}
                  onChange={(e) => setForm({ ...form, panMasked: e.target.value })}
                  placeholder="ABCDE****F"
                />
              </div>
              <div>
                <label className="label-text">Monthly Income (₹)</label>
                <input
                  type="number"
                  min="0"
                  className="input-field"
                  value={form.monthlyIncome}
                  onChange={(e) => setForm({ ...form, monthlyIncome: e.target.value })}
                />
              </div>
              <div>
                <label className="label-text">Target Score Goal</label>
                <input
                  type="number"
                  min="600"
                  max="900"
                  className="input-field"
                  value={form.creditGoalScore}
                  onChange={(e) => setForm({ ...form, creditGoalScore: e.target.value })}
                />
              </div>
            </div>

            <label className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface-elevated/70 p-3.5 cursor-pointer">
              <div className="flex items-center gap-2.5 text-xs">
                <Bell className="h-4 w-4 text-cyan-400" />
                <div>
                  <div className="font-semibold text-ink">In-App Payment Reminders</div>
                  <div className="text-ink-muted">Highlight upcoming EMI and card bill alerts in the top bar.</div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={form.notificationsEnabled}
                onChange={(e) => setForm({ ...form, notificationsEnabled: e.target.checked })}
                className="h-4 w-4 accent-blue-500"
              />
            </label>

            <div className="pt-2">
              <button type="submit" disabled={saving} className="btn-primary text-xs !px-6">
                <Save className="h-4 w-4" />
                {saving ? "Saving..." : "Save Profile Changes"}
              </button>
            </div>
          </form>

          {/* Theme + Security Panel */}
          <div className="lg:col-span-5 space-y-5">
            <div className="glass-card p-6 space-y-4">
              <h2 className="font-display text-base font-semibold text-ink">Appearance Theme</h2>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleThemeSwitch("dark")}
                  className={`rounded-xl border p-4 text-left transition-all ${
                    theme === "dark"
                      ? "border-blue-500 bg-blue-500/15 ring-1 ring-blue-500/30"
                      : "border-line bg-surface-elevated hover:border-blue-500/40"
                  }`}
                >
                  <Moon className="h-5 w-5 text-cyan-400" />
                  <div className="mt-2 text-xs font-semibold text-ink">Dark Obsidian</div>
                  <div className="text-[10px] text-ink-muted">Default fintech theme</div>
                </button>
                <button
                  type="button"
                  onClick={() => handleThemeSwitch("light")}
                  className={`rounded-xl border p-4 text-left transition-all ${
                    theme === "light"
                      ? "border-blue-500 bg-blue-500/15 ring-1 ring-blue-500/30"
                      : "border-line bg-surface-elevated hover:border-blue-500/40"
                  }`}
                >
                  <Sun className="h-5 w-5 text-amber-400" />
                  <div className="mt-2 text-xs font-semibold text-ink">Crisp Light</div>
                  <div className="text-[10px] text-ink-muted">Bright daytime view</div>
                </button>
              </div>
            </div>

            <div className="glass-card p-6 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                <ShieldCheck className="h-4.5 w-4.5 text-emerald-400" />
                Privacy & Demo Controls
              </div>
              <p className="text-xs text-ink-secondary leading-relaxed">
                Passwords are stored with bcrypt hashing. Never enter real PAN numbers or sensitive
                card digits in this prototype.
              </p>
              <button type="button" onClick={handlePopulateDemo} className="btn-secondary w-full text-xs">
                <Sparkles className="h-4 w-4 text-cyan-400" />
                Populate Sample Demo Data (if empty)
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-400 hover:bg-rose-500/20 transition-colors"
              >
                <LogOut className="h-4 w-4" />
                Sign Out Securely
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
