import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatINR(value, options = {}) {
  const num = Number(value || 0);
  if (Number.isNaN(num)) return "₹0";
  const { decimals = 0, showSign = false } = options;
  const formatted = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Math.abs(num));
  if (num < 0) return `-${formatted}`;
  if (showSign && num > 0) return `+${formatted}`;
  return formatted;
}

export function formatINRCompact(value) {
  const num = Number(value || 0);
  const abs = Math.abs(num);
  const sign = num < 0 ? "-" : "";
  if (abs >= 10000000) return `${sign}₹${(abs / 10000000).toFixed(2)} Cr`;
  if (abs >= 100000) return `${sign}₹${(abs / 100000).toFixed(2)} L`;
  if (abs >= 1000) return `${sign}₹${(abs / 1000).toFixed(1)}K`;
  return formatINR(num);
}

export function formatDateIN(dateInput, style = "medium") {
  if (!dateInput) return "—";
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "—";
  if (style === "short") {
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
  }
  if (style === "monthYear") {
    return d.toLocaleDateString("en-IN", { month: "short", year: "numeric" });
  }
  if (style === "numeric") {
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function safeJsonParse(str, fallback = []) {
  try {
    return typeof str === "string" ? JSON.parse(str) : str ?? fallback;
  } catch {
    return fallback;
  }
}

export function formatFileSize(bytes) {
  const n = Number(bytes || 0);
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

export const ACCOUNT_TYPE_LABELS = {
  CREDIT_CARD: "Credit Card",
  PERSONAL_LOAN: "Personal Loan",
  AUTO_LOAN: "Auto Loan",
  HOME_LOAN: "Home Loan",
  EDUCATION_LOAN: "Education Loan",
  CONSUMER_LOAN: "Consumer Loan",
};

export const PAYMENT_TYPE_LABELS = {
  CARD_BILL: "Card Bill",
  EMI: "EMI",
  EXTRA_PAYMENT: "Extra Payment",
};

export const ENQUIRY_TYPE_LABELS = {
  CREDIT_CARD: "Credit Card",
  PERSONAL_LOAN: "Personal Loan",
  AUTO_LOAN: "Auto Loan",
  HOME_LOAN: "Home Loan",
  BNPL: "BNPL / Pay Later",
};

export function getDaysUntil(dateInput) {
  const target = new Date(dateInput);
  const now = new Date();
  target.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function getScoreBand(score) {
  if (score >= 780) {
    return {
      label: "Excellent",
      color: "#10B981",
      badgeClass: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
      nextTarget: null,
      nextLabel: null,
      ptsToNext: 0,
    };
  }
  if (score >= 750) {
    return {
      label: "Very Good",
      color: "#22C55E",
      badgeClass: "bg-green-500/15 text-green-400 border-green-500/30",
      nextTarget: 780,
      nextLabel: "Excellent",
      ptsToNext: 780 - score,
    };
  }
  if (score >= 700) {
    return {
      label: "Good",
      color: "#3B82F6",
      badgeClass: "bg-blue-500/20 text-blue-300 border-blue-500/35",
      nextTarget: 750,
      nextLabel: "Very Good",
      ptsToNext: 750 - score,
    };
  }
  if (score >= 650) {
    return {
      label: "Fair",
      color: "#F59E0B",
      badgeClass: "bg-amber-500/15 text-amber-400 border-amber-500/30",
      nextTarget: 700,
      nextLabel: "Good",
      ptsToNext: 700 - score,
    };
  }
  return {
    label: "Needs Work",
    color: "#F43F5E",
    badgeClass: "bg-rose-500/15 text-rose-400 border-rose-500/30",
    nextTarget: 650,
    nextLabel: "Fair",
    ptsToNext: Math.max(0, 650 - score),
  };
}
