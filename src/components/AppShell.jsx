"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Activity,
  CreditCard,
  CalendarClock,
  Sparkles,
  SlidersHorizontal,
  FileText,
  Settings,
  Search,
  Bell,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  AlertCircle,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import Logo from "@/components/Logo";
import { useTheme } from "@/components/ThemeProvider";
import { useToast } from "@/components/ToastProvider";
import { cn, formatDateIN, formatINR, getDaysUntil } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/analysis", label: "Credit Analysis", icon: Activity },
  { href: "/accounts", label: "My Accounts", icon: CreditCard },
  { href: "/payments", label: "Payment Tracker", icon: CalendarClock },
  { href: "/improvement", label: "Improvement Plan", icon: Sparkles },
  { href: "/simulator", label: "Credit Simulator", icon: SlidersHorizontal },
  { href: "/reports", label: "Credit Reports", icon: FileText },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function AppShell({ children, title, subtitle }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [upcoming, setUpcoming] = useState([]);
  const searchRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d?.user) setUser(d.user);
      })
      .catch(() => {});

    fetch("/api/payments?type=upcoming")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d?.payments) setUpcoming(d.payments.slice(0, 5));
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      toast("Signed out securely.", "info");
      router.push("/login");
      router.refresh();
    } catch {
      toast("Could not sign out. Please retry.", "error");
    }
  };

  const filteredNav = searchQuery.trim()
    ? NAV_ITEMS.filter((n) =>
        n.label.toLowerCase().includes(searchQuery.trim().toLowerCase())
      )
    : NAV_ITEMS;

  const initials = (user?.fullName || "SS")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const dueSoonCount = upcoming.filter((p) => getDaysUntil(p.dueDate) <= 14).length;

  return (
    <div className="min-h-screen flex bg-canvas text-ink">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-[258px] lg:shrink-0 lg:flex-col border-r border-line bg-surface/80 backdrop-blur-2xl sticky top-0 h-screen">
        <div className="px-5 pt-6 pb-5">
          <Link href="/dashboard" className="inline-flex">
            <Logo showTagline />
          </Link>
        </div>

        <nav className="flex-1 px-3.5 space-y-1 overflow-y-auto">
          <div className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-ink-muted">
            Menu
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150",
                  active
                    ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-glow-blue ring-1 ring-white/15"
                    : "text-ink-secondary hover:bg-surface-muted hover:text-ink"
                )}
              >
                <Icon
                  className={cn(
                    "h-[18px] w-[18px] shrink-0 transition-transform",
                    active ? "text-white" : "text-ink-muted group-hover:text-blue-400"
                  )}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom Simulated Badge & Logout */}
        <div className="p-3.5 space-y-2.5 border-t border-line">
          <div className="rounded-xl border border-blue-500/20 bg-gradient-to-br from-blue-600/12 via-purple-600/10 to-cyan-500/10 p-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-400">
              <ShieldCheck className="h-4 w-4" />
              Simulated Analytics
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-ink-secondary">
              Educational credit insights built with Indian banking conventions (INR, EMI).
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-400 hover:bg-rose-500/10 transition-colors"
          >
            <LogOut className="h-[18px] w-[18px]" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[82vw] flex-col bg-surface border-r border-line h-full">
            <div className="flex items-center justify-between px-5 py-5 border-b border-line">
              <Logo showTagline size="sm" />
              <button
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-ink-muted hover:text-ink hover:bg-surface-muted"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all",
                      active
                        ? "bg-blue-600 text-white shadow-glow-blue"
                        : "text-ink-secondary hover:bg-surface-muted hover:text-ink"
                    )}
                  >
                    <Icon className="h-[18px] w-[18px]" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="p-3 border-t border-line">
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-400 hover:bg-rose-500/10"
              >
                <LogOut className="h-[18px] w-[18px]" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-line bg-canvas/80 backdrop-blur-xl px-4 sm:px-6 lg:px-8 h-[68px]">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-xl border border-line bg-surface p-2 text-ink-secondary hover:text-ink"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              {title ? (
                <h1 className="font-display text-lg sm:text-xl font-bold tracking-tight text-ink truncate">
                  {title}
                </h1>
              ) : (
                <div className="lg:hidden">
                  <Logo size="sm" />
                </div>
              )}
              {subtitle && (
                <p className="hidden sm:block text-xs text-ink-muted truncate">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Quick Search */}
            <div className="relative hidden md:block" ref={searchRef}>
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Jump to page or feature..."
                className="w-56 xl:w-64 rounded-xl border border-line bg-surface/90 pl-9 pr-3 py-2 text-xs text-ink placeholder:text-ink-muted focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
              />
              {searchOpen && (
                <div className="absolute right-0 mt-2 w-64 glass-card p-1.5 z-50 border border-line">
                  {filteredNav.length === 0 ? (
                    <div className="px-3 py-2 text-xs text-ink-muted">No matching pages</div>
                  ) : (
                    filteredNav.map((n) => {
                      const Icon = n.icon;
                      return (
                        <button
                          key={n.href}
                          onClick={() => {
                            router.push(n.href);
                            setSearchOpen(false);
                            setSearchQuery("");
                          }}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-ink-secondary hover:bg-surface-muted hover:text-ink transition-colors"
                        >
                          <span className="flex items-center gap-2">
                            <Icon className="h-3.5 w-3.5 text-blue-400" />
                            {n.label}
                          </span>
                          <ChevronRight className="h-3.5 w-3.5 opacity-50" />
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            {/* Notifications Dropdown */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setNotifOpen((v) => !v)}
                className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface text-ink-secondary hover:text-ink hover:border-blue-500/40 transition-colors"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {dueSoonCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-canvas">
                    {dueSoonCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 glass-card p-3 z-50 border border-line">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-line">
                    <span className="text-xs font-semibold text-ink">Payment Reminders</span>
                    <Link
                      href="/payments"
                      onClick={() => setNotifOpen(false)}
                      className="text-[11px] font-medium text-blue-400 hover:underline"
                    >
                      View all
                    </Link>
                  </div>
                  {upcoming.length === 0 ? (
                    <p className="py-4 text-center text-xs text-ink-muted">
                      You're all caught up! No upcoming reminders.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {upcoming.map((p) => {
                        const days = getDaysUntil(p.dueDate);
                        const overdue = days < 0;
                        return (
                          <Link
                            key={p.id}
                            href="/payments"
                            onClick={() => setNotifOpen(false)}
                            className="flex items-start justify-between gap-2 rounded-xl bg-surface-elevated/80 p-2.5 hover:bg-surface-muted transition-colors"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 text-xs font-medium text-ink truncate">
                                {overdue && <AlertCircle className="h-3.5 w-3.5 text-rose-400 shrink-0" />}
                                <span className="truncate">{p.title}</span>
                              </div>
                              <div className="mt-0.5 text-[11px] text-ink-muted">
                                Due {formatDateIN(p.dueDate, "short")} ·{" "}
                                <span className={overdue ? "text-rose-400 font-medium" : days <= 7 ? "text-amber-400 font-medium" : ""}>
                                  {overdue
                                    ? `${Math.abs(days)}d overdue`
                                    : days === 0
                                    ? "Due today"
                                    : `In ${days}d`}
                                </span>
                              </div>
                            </div>
                            <span className="text-xs font-semibold tabular-nums text-ink shrink-0">
                              {formatINR(p.amount)}
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface text-ink-secondary hover:text-ink hover:border-blue-500/40 transition-colors"
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
              {theme === "dark" ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4 text-indigo-500" />}
            </button>

            {/* User Profile Link */}
            <Link
              href="/settings"
              className="flex items-center gap-2.5 rounded-xl border border-line bg-surface pl-1.5 pr-3 py-1 hover:border-blue-500/40 transition-colors"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 text-[11px] font-bold text-white">
                {initials}
              </div>
              <div className="hidden sm:block leading-tight">
                <div className="text-xs font-semibold text-ink max-w-[110px] truncate">
                  {user?.fullName || "Loading..."}
                </div>
                <div className="text-[10px] text-ink-muted">Profile</div>
              </div>
            </Link>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
