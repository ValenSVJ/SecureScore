/**
 * SureScore Credit Health Analysis Engine
 *
 * Transparent, explainable, rule-based financial health assessment.
 * NOTE: This does NOT replicate or claim to be CIBIL's proprietary scoring algorithm.
 * All score indicators produced here are simulated educational metrics (300–900 scale)
 * derived from user-provided financial accounts, payment logs, and enquiries.
 */

const SECURED_TYPES = new Set(["HOME_LOAN", "AUTO_LOAN"]);
const LOAN_TYPES = new Set([
  "PERSONAL_LOAN",
  "AUTO_LOAN",
  "HOME_LOAN",
  "EDUCATION_LOAN",
  "CONSUMER_LOAN",
]);

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function round1(n) {
  return Math.round(n * 10) / 10;
}

export function calculateCreditUtilization(accounts = []) {
  const activeCards = accounts.filter(
    (a) => a.accountType === "CREDIT_CARD" && a.status === "ACTIVE"
  );
  const totalLimit = activeCards.reduce((sum, c) => sum + Number(c.creditLimit || 0), 0);
  const totalBalance = activeCards.reduce((sum, c) => sum + Number(c.currentBalance || 0), 0);
  const utilizationPct = totalLimit > 0 ? (totalBalance / totalLimit) * 100 : 0;

  let status = "excellent";
  let label = "Excellent";
  let subScore = 98;

  if (totalLimit === 0) {
    status = "neutral";
    label = "No Active Cards";
    subScore = 60;
  } else if (utilizationPct <= 10) {
    status = "excellent";
    label = "Optimal";
    subScore = 98;
  } else if (utilizationPct <= 30) {
    status = "good";
    label = "Healthy";
    // 10% -> 95, 30% -> 72
    subScore = Math.round(95 - ((utilizationPct - 10) / 20) * 23);
  } else if (utilizationPct <= 50) {
    status = "warning";
    label = "Elevated";
    // 30% -> 72, 50% -> 46
    subScore = Math.round(72 - ((utilizationPct - 30) / 20) * 26);
  } else if (utilizationPct <= 75) {
    status = "warning";
    label = "High";
    subScore = Math.round(46 - ((utilizationPct - 50) / 25) * 24);
  } else {
    status = "risk";
    label = "Critical";
    subScore = Math.max(10, Math.round(22 - ((utilizationPct - 75) / 25) * 12));
  }

  // Per-card utilization breakdown
  const cardBreakdown = activeCards.map((c) => {
    const limit = Number(c.creditLimit || 0);
    const bal = Number(c.currentBalance || 0);
    const pct = limit > 0 ? (bal / limit) * 100 : 0;
    return {
      id: c.id,
      name: c.name,
      lender: c.lender,
      balance: bal,
      limit,
      utilizationPct: round1(pct),
      isHigh: pct > 30,
      recommendedPaydown: limit > 0 ? Math.max(0, Math.round(bal - limit * 0.2)) : 0,
    };
  });

  return {
    totalLimit: Math.round(totalLimit),
    totalBalance: Math.round(totalBalance),
    availableCredit: Math.max(0, Math.round(totalLimit - totalBalance)),
    utilizationPct: round1(utilizationPct),
    activeCardCount: activeCards.length,
    status,
    label,
    subScore,
    cardBreakdown,
    target30Amount: Math.round(totalLimit * 0.3),
    target10Amount: Math.round(totalLimit * 0.1),
    paydownTo30: Math.max(0, Math.round(totalBalance - totalLimit * 0.3)),
    paydownTo10: Math.max(0, Math.round(totalBalance - totalLimit * 0.1)),
  };
}

export function calculatePaymentPerformance(payments = []) {
  const now = new Date();
  const recorded = payments.filter((p) =>
    ["ON_TIME", "LATE", "MISSED"].includes(p.status)
  );
  const upcoming = payments.filter((p) => p.status === "UPCOMING");
  const overdue = upcoming.filter((p) => new Date(p.dueDate) < now);

  const onTimeCount = recorded.filter((p) => p.status === "ON_TIME").length;
  const lateCount = recorded.filter((p) => p.status === "LATE").length;
  const missedCount = recorded.filter((p) => p.status === "MISSED").length;
  const totalRecorded = recorded.length;

  const onTimeRate =
    totalRecorded > 0 ? (onTimeCount / totalRecorded) * 100 : 100;

  let status = "excellent";
  let label = "Strong";
  let subScore = 95;

  if (totalRecorded === 0) {
    status = "neutral";
    label = "No History";
    subScore = 62;
  } else {
    // Penalize missed more than late
    const penalty = lateCount * 11 + missedCount * 22 + overdue.length * 10;
    const base = onTimeRate >= 98 ? 96 : onTimeRate >= 95 ? 88 : onTimeRate >= 90 ? 74 : onTimeRate >= 80 ? 55 : 32;
    subScore = clamp(Math.round((base + (100 - penalty)) / 2), 12, 99);
    // For 1 late out of 48 => onTimeRate 97.9%, base 88, 100-11=89 => subScore ~88
    if (missedCount === 0 && lateCount <= 1 && onTimeRate >= 96) {
      status = "good";
      label = onTimeRate === 100 ? "Perfect" : "Excellent";
    } else if (onTimeRate >= 92 && missedCount === 0) {
      status = "good";
      label = "Good";
    } else if (onTimeRate >= 85) {
      status = "warning";
      label = "Needs Attention";
    } else {
      status = "risk";
      label = "At Risk";
    }
  }

  return {
    totalRecorded,
    onTimeCount,
    lateCount,
    missedCount,
    upcomingCount: upcoming.length,
    overdueCount: overdue.length,
    onTimeRate: round1(onTimeRate),
    status,
    label,
    subScore,
  };
}

export function calculateCreditHistoryAge(accounts = []) {
  if (!accounts.length) {
    return {
      oldestYears: 0,
      averageYears: 0,
      displayAge: "0 Yrs",
      oldestAccountName: null,
      status: "neutral",
      label: "New to Credit",
      subScore: 40,
    };
  }

  const now = Date.now();
  const msPerYear = 1000 * 60 * 60 * 24 * 365.25;
  let oldestMs = Infinity;
  let oldestAccountName = null;
  let sumYears = 0;

  for (const acc of accounts) {
    const opened = new Date(acc.openedAt).getTime();
    if (Number.isNaN(opened)) continue;
    const years = Math.max(0, (now - opened) / msPerYear);
    sumYears += years;
    if (opened < oldestMs) {
      oldestMs = opened;
      oldestAccountName = acc.name;
    }
  }

  const oldestYears = oldestMs < Infinity ? (now - oldestMs) / msPerYear : 0;
  const averageYears = sumYears / accounts.length;

  let status = "warning";
  let label = "Short";
  let subScore = 40;

  if (oldestYears >= 7) {
    status = "excellent";
    label = "Mature";
    subScore = 92;
  } else if (oldestYears >= 5) {
    status = "good";
    label = "Established";
    subScore = 72;
  } else if (oldestYears >= 3) {
    status = "good";
    label = "Growing";
    subScore = 58;
  } else if (oldestYears >= 1) {
    status = "warning";
    label = "Developing";
    subScore = 42;
  } else {
    status = "risk";
    label = "Very Young";
    subScore = 28;
  }

  return {
    oldestYears: round1(oldestYears),
    averageYears: round1(averageYears),
    displayAge: `${round1(oldestYears)} Yrs`,
    oldestAccountName,
    status,
    label,
    subScore,
  };
}

export function calculateCreditMix(accounts = []) {
  const active = accounts.filter((a) => a.status === "ACTIVE");
  const activeCards = active.filter((a) => a.accountType === "CREDIT_CARD").length;
  const activeLoans = active.filter((a) => LOAN_TYPES.has(a.accountType)).length;
  const securedCount = accounts.filter((a) => SECURED_TYPES.has(a.accountType)).length;
  const unsecuredCount = accounts.filter((a) => !SECURED_TYPES.has(a.accountType)).length;
  const distinctTypes = new Set(accounts.map((a) => a.accountType)).size;

  let status = "warning";
  let label = "Limited";
  let subScore = 48;

  if (active.length === 0 && accounts.length === 0) {
    status = "neutral";
    label = "No Accounts";
    subScore = 30;
  } else if (securedCount >= 1 && unsecuredCount >= 1 && distinctTypes >= 3) {
    status = "excellent";
    label = "Well Balanced";
    subScore = 88;
  } else if (activeCards >= 1 && activeLoans >= 1) {
    status = "good";
    label = "Balanced";
    subScore = 74;
  } else if (distinctTypes >= 2) {
    status = "good";
    label = "Moderate";
    subScore = 62;
  } else {
    status = "warning";
    label = "Single Type";
    subScore = 44;
  }

  return {
    totalAccounts: accounts.length,
    activeAccounts: active.length,
    closedAccounts: accounts.length - active.length,
    activeCards,
    activeLoans,
    securedCount,
    unsecuredCount,
    distinctTypes,
    status,
    label,
    subScore,
  };
}

export function calculateRecentEnquiries(enquiries = [], windowDays = 180) {
  const cutoff = Date.now() - windowDays * 24 * 60 * 60 * 1000;
  const hardEnquiries = enquiries.filter((e) => e.status === "HARD");
  const softEnquiries = enquiries.filter((e) => e.status === "SOFT");
  const recentHard = hardEnquiries.filter(
    (e) => new Date(e.enquiryDate).getTime() >= cutoff
  );

  const count = recentHard.length;
  let status = "excellent";
  let label = "Low";
  let subScore = 95;

  if (count === 0) {
    status = "excellent";
    label = "Minimal";
    subScore = 95;
  } else if (count === 1) {
    status = "good";
    label = "Low";
    subScore = 82;
  } else if (count === 2) {
    status = "good";
    label = "Moderate";
    subScore = 66;
  } else if (count <= 4) {
    status = "warning";
    label = "Elevated";
    subScore = 42;
  } else {
    status = "risk";
    label = "High";
    subScore = 20;
  }

  return {
    recentHardCount: count,
    totalHardCount: hardEnquiries.length,
    softCount: softEnquiries.length,
    windowMonths: Math.round(windowDays / 30),
    status,
    label,
    subScore,
  };
}

/**
 * Generates an explainable simulated credit health score on a 300-900 scale.
 * Transparent weighted formula (NOT official CIBIL):
 *   35% Payment History + 30% Credit Utilization + 15% Credit Age + 10% Credit Mix + 10% Enquiries
 */
export function computeSimulatedScore(factors) {
  const weighted =
    factors.payment.subScore * 0.35 +
    factors.utilization.subScore * 0.3 +
    factors.age.subScore * 0.15 +
    factors.mix.subScore * 0.1 +
    factors.enquiries.subScore * 0.1;

  // Map 0..100 subScore average to 300..900 scale with smooth ceiling calibration
  // Demo profile weighted ≈ 88*0.35 + 72*0.30 + 72*0.15 + 88*0.10 + 66*0.10 = 78.6 -> ~730
  // Wait: let's map 0..100 linearly on [300, 880] adjusted by factor balance:
  // If weighted = 78.6 => 300 + (78.6/100)*547 ≈ 730. Let's make formula clean & documented:
  // score = round(300 + (weighted / 100) * 550) -> 78.6 gives 732! Perfect, responsive across 300-850.
  const raw = Math.round(300 + (weighted / 100) * 548);
  return {
    score: clamp(raw, 300, 900),
    weightedIndex: round1(weighted),
    weights: {
      paymentHistory: 35,
      creditUtilization: 30,
      creditAge: 15,
      creditMix: 10,
      recentEnquiries: 10,
    },
    isSimulated: true,
    disclaimer:
      "Simulated educational credit health indicator based on your SureScore data. It is not an official CIBIL, Experian, Equifax, or CRIF bureau score.",
  };
}

export function generateRecommendationsFromAnalysis(analysis) {
  const recs = [];
  const { utilization, payment, age, mix, enquiries } = analysis;

  // 1. Credit Utilization rules
  if (utilization.totalLimit > 0 && utilization.utilizationPct > 30) {
    recs.push({
      ruleKey: "util-above-30",
      category: "UTILIZATION",
      priority: utilization.utilizationPct > 50 ? "HIGH" : "MEDIUM",
      title: `Reduce credit utilization below 30%`,
      explanation: `Your credit card utilization is currently ${utilization.utilizationPct}% (₹${utilization.totalBalance.toLocaleString("en-IN")} of ₹${utilization.totalLimit.toLocaleString("en-IN")}). Keeping balances above 30% signals heavier reliance on revolving credit and can weigh down your credit health.`,
      actionSteps: [
        `Pay down approximately ₹${utilization.paydownTo30.toLocaleString("en-IN")} across active cards to reach the 30% benchmark.`,
        "Make an extra payment 3–5 days before your statement generation date so a lower balance is reported.",
        "Avoid shifting everyday expenses onto your highest-utilized card until its balance falls.",
      ],
      impactLabel: utilization.utilizationPct > 50 ? "High Impact" : "Medium Impact",
      targetMetric: `Target: ≤ 30% (currently ${utilization.utilizationPct}%)`,
    });
  } else if (utilization.totalLimit > 0 && utilization.utilizationPct > 10) {
    recs.push({
      ruleKey: "util-optimize-10",
      category: "UTILIZATION",
      priority: "MEDIUM",
      title: "Optimize card utilization toward the 10% zone",
      explanation: `You are right at the healthy ${utilization.utilizationPct}% threshold (₹${utilization.totalBalance.toLocaleString("en-IN")} of ₹${utilization.totalLimit.toLocaleString("en-IN")}). Lowering usage closer to 10–15% before statement closing can further strengthen this high-weight factor.`,
      actionSteps: [
        `Paying an extra ₹${utilization.paydownTo10.toLocaleString("en-IN")} before your HDFC/ICICI statement date drops utilization to ~10%.`,
        "Request a credit limit increase only if you do not have recent hard enquiries.",
        "Distribute recurring bills evenly across cards to keep per-card utilization low.",
      ],
      impactLabel: "Medium Impact",
      targetMetric: `Target: 10%–20% (currently ${utilization.utilizationPct}%)`,
    });
  }

  // 2. Payment History rules
  if (payment.missedCount > 0 || payment.overdueCount > 0) {
    recs.push({
      ruleKey: "payment-missed",
      category: "PAYMENT_HISTORY",
      priority: "HIGH",
      title: "Eliminate missed and overdue payments immediately",
      explanation: `Your record shows ${payment.missedCount} missed and ${payment.overdueCount} overdue payment(s). Payment consistency carries the single largest weight in credit health assessments.`,
      actionSteps: [
        "Clear any overdue EMI or card bill immediately to stop further late marks.",
        "Enable NACH auto-debit or standing instructions for minimum due plus full balance reminders.",
        "Build a 6-month uninterrupted on-time payment streak to rebuild lender confidence.",
      ],
      impactLabel: "High Impact",
      targetMetric: `Target: 100% on-time (currently ${payment.onTimeRate}%)`,
    });
  } else if (payment.lateCount > 0) {
    recs.push({
      ruleKey: "payment-late-streak",
      category: "PAYMENT_HISTORY",
      priority: "MEDIUM",
      title: "Maintain a clean on-time payment streak",
      explanation: `You have ${payment.onTimeRate}% on-time payments (${payment.onTimeCount}/${payment.totalRecorded}), with ${payment.lateCount} delayed payment on record. Even a single delay takes time to age off; keeping every upcoming EMI and card bill punctual strengthens your profile steadily.`,
      actionSteps: [
        "Keep auto-debit active for your SBI/bank loan EMIs and credit card Total Amount Due.",
        "Review your SureScore Payment Tracker 5 days ahead of each due date.",
        "Maintain at least 1 month of EMI buffer inside your primary bank account.",
      ],
      impactLabel: "High Impact",
      targetMetric: `Target: 99%+ on-time (currently ${payment.onTimeRate}%)`,
    });
  }

  // 3. Recent Enquiries rules
  if (enquiries.recentHardCount >= 3) {
    recs.push({
      ruleKey: "enquiries-high",
      category: "ENQUIRIES",
      priority: "HIGH",
      title: "Pause new credit applications for 6 months",
      explanation: `You logged ${enquiries.recentHardCount} hard enquiries in the last ${enquiries.windowMonths} months. Frequent applications in a short window can signal credit hunger to Indian lenders and temporarily reduce your health indicator.`,
      actionSteps: [
        "Avoid applying for new credit cards, personal loans, or BNPL lines for at least 6 months.",
        "Use pre-approved or soft-check eligibility tools before submitting formal applications.",
        "Let existing enquiries age while keeping balances low.",
      ],
      impactLabel: "Medium Impact",
      targetMetric: `Target: ≤ 1 enquiry / 6 mo (currently ${enquiries.recentHardCount})`,
    });
  } else if (enquiries.recentHardCount === 2) {
    recs.push({
      ruleKey: "enquiries-moderate",
      category: "ENQUIRIES",
      priority: "LOW",
      title: "Space out upcoming credit card or loan applications",
      explanation: `You have ${enquiries.recentHardCount} hard enquiries in the past ${enquiries.windowMonths} months. That is manageable, but adding another application right now could push you into an elevated enquiry zone.`,
      actionSteps: [
        "Wait 3–4 months before applying for another credit line unless necessary.",
        "Keep monitoring enquiries via your SureScore profile.",
      ],
      impactLabel: "Low Impact",
      targetMetric: `Target: 0–1 enquiry / 6 mo (currently ${enquiries.recentHardCount})`,
    });
  }

  // 4. Credit Age rules
  if (age.oldestYears < 5) {
    recs.push({
      ruleKey: "age-grow",
      category: "CREDIT_AGE",
      priority: age.oldestYears < 2 ? "MEDIUM" : "LOW",
      title: "Protect your oldest active credit account",
      explanation: `Your oldest account is ${age.oldestYears} years old. Closing older zero-fee credit cards can shorten your effective credit history and simultaneously reduce your total credit limit.`,
      actionSteps: [
        "Keep your oldest lifetime-free credit card open and active with one small recurring bill.",
        "Set auto-pay for that card so it builds positive age effortlessly.",
      ],
      impactLabel: "Low Impact",
      targetMetric: `Target: 7+ yrs maturity (currently ${age.displayAge})`,
    });
  } else {
    recs.push({
      ruleKey: "age-preserve",
      category: "CREDIT_AGE",
      priority: "LOW",
      title: "Keep your flagship 5+ year card open",
      explanation: `${age.oldestAccountName || "Your oldest account"} anchors your ${age.displayAge} credit history. Retaining it preserves both credit age and total available limit.`,
      actionSteps: [
        "Put one small monthly subscription on your oldest card and enable auto-pay.",
        "Avoid closing older accounts even if you upgrade to a newer rewards card.",
      ],
      impactLabel: "Low Impact",
      targetMetric: `Maintain: ${age.displayAge} history`,
    });
  }

  // 5. Credit Mix rules
  if (mix.activeAccounts > 0 && (mix.activeCards === 0 || mix.activeLoans === 0) && mix.distinctTypes < 2) {
    recs.push({
      ruleKey: "mix-diversify",
      category: "CREDIT_MIX",
      priority: "LOW",
      title: "Understand your credit mix balance",
      explanation: `Your profile currently contains only ${mix.activeCards > 0 ? "revolving credit cards" : "installment loans"}. You should never take unnecessary debt solely for credit mix, but over time managing diverse account types responsibly demonstrates broader repayment discipline.`,
      actionSteps: [
        "Prioritize low utilization and on-time payments first — they matter far more than mix.",
        "Only add a new credit type when backed by a real financial goal (e.g., planned auto/home purchase).",
      ],
      impactLabel: "Low Impact",
      targetMetric: `${mix.distinctTypes} distinct account type(s)`,
    });
  }

  // Fallback positive habit recommendation if very few triggered
  if (recs.length === 0) {
    recs.push({
      ruleKey: "habit-sustain",
      category: "PAYMENT_HISTORY",
      priority: "LOW",
      title: "Keep your strong financial habits consistent",
      explanation: "All core credit health indicators are in great shape. Continue monitoring your monthly statements and keep utilization low.",
      actionSteps: [
        "Review your credit report quarterly for unexpected accounts or errors.",
        "Maintain automated bill payments before statement due dates.",
      ],
      impactLabel: "Low Impact",
      targetMetric: "Sustain current health",
    });
  }

  return recs;
}

export function analyzeCreditProfile({ accounts = [], payments = [], enquiries = [] }) {
  const utilization = calculateCreditUtilization(accounts);
  const payment = calculatePaymentPerformance(payments);
  const age = calculateCreditHistoryAge(accounts);
  const mix = calculateCreditMix(accounts);
  const recentEnquiries = calculateRecentEnquiries(enquiries, 180);

  const simulated = computeSimulatedScore({
    utilization,
    payment,
    age,
    mix,
    enquiries: recentEnquiries,
  });

  const activeAccounts = accounts.filter((a) => a.status === "ACTIVE");
  const totalOutstanding = activeAccounts.reduce(
    (sum, a) => sum + Number(a.currentBalance || 0),
    0
  );
  const monthlyEmi = activeAccounts
    .filter((a) => LOAN_TYPES.has(a.accountType))
    .reduce((sum, a) => sum + Number(a.emiAmount || 0), 0);

  const factors = [
    {
      key: "PAYMENT_HISTORY",
      title: "Payment History",
      metric: `${payment.onTimeRate}% On-Time`,
      shortValue: `${payment.onTimeRate}%`,
      status: payment.status,
      label: payment.label,
      weight: "High Impact (35% weight)",
      subScore: payment.subScore,
      whyItMatters:
        "Lenders look at past repayment consistency as the strongest indicator of whether future EMIs and card bills will be paid on time.",
      risks:
        payment.missedCount > 0 || payment.lateCount > 0
          ? "Delayed or missed payments can leave lasting marks on a credit report and lower borrowing eligibility."
          : "No missed payments detected. Even a single 30+ day delay can undo months of steady progress.",
      actions: [
        "Set up auto-debit (NACH) for loan EMIs and at least minimum card dues.",
        "Pay Total Amount Due 3 days before the due date to avoid settlement lag.",
      ],
      stats: {
        "Recorded Payments": payment.totalRecorded,
        "On-Time": payment.onTimeCount,
        "Late / Missed": payment.lateCount + payment.missedCount,
        Upcoming: payment.upcomingCount,
      },
    },
    {
      key: "UTILIZATION",
      title: "Credit Utilization",
      metric: `${utilization.utilizationPct}% Used`,
      shortValue: `${utilization.utilizationPct}%`,
      status: utilization.status,
      label: utilization.label,
      weight: "High Impact (30% weight)",
      subScore: utilization.subScore,
      whyItMatters:
        "Credit utilization compares your revolving credit card balances against your total credit limits. Lower utilization suggests you manage credit comfortably without over-relying on debt.",
      risks:
        utilization.utilizationPct > 30
          ? "Utilization above 30% can weigh down credit health and signal short-term liquidity stress."
          : "Spiking card usage right before the statement date can temporarily raise reported utilization even if you pay in full later.",
      actions: [
        "Aim to keep combined and per-card balances below 30% (ideally ~10%).",
        "Make a partial mid-cycle payment before statement generation when spending rises.",
      ],
      stats: {
        "Current Used": utilization.totalBalance,
        "Total Limit": utilization.totalLimit,
        "Available Credit": utilization.availableCredit,
        "Active Cards": utilization.activeCardCount,
      },
    },
    {
      key: "CREDIT_AGE",
      title: "Length of Credit History",
      metric: age.displayAge,
      shortValue: age.displayAge,
      status: age.status,
      label: age.label,
      weight: "Medium Impact (15% weight)",
      subScore: age.subScore,
      whyItMatters:
        "A longer, responsibly managed credit history gives lenders more data points to assess your long-term financial reliability.",
      risks:
        age.oldestYears < 3
          ? "A shorter history makes your profile more sensitive to utilization spikes and new enquiries."
          : "Closing your oldest credit card reduces both your account age over time and total available credit limit.",
      actions: [
        "Keep your oldest zero-annual-fee credit card open and active with small recurring spend.",
        "Avoid churning multiple new cards in a single year.",
      ],
      stats: {
        "Oldest Account": age.displayAge,
        "Average Age": `${age.averageYears} Yrs`,
        "Anchor Card": age.oldestAccountName || "—",
      },
    },
    {
      key: "CREDIT_MIX",
      title: "Credit Mix",
      metric: `${mix.activeCards} Cards · ${mix.activeLoans} Loan${mix.activeLoans === 1 ? "" : "s"}`,
      shortValue: `${mix.distinctTypes} Types`,
      status: mix.status,
      label: mix.label,
      weight: "Low Impact (10% weight)",
      subScore: mix.subScore,
      whyItMatters:
        "Successfully handling both revolving credit (credit cards) and installment loans (auto, home, or personal loans) signals broader repayment discipline.",
      risks:
        mix.distinctTypes <= 1
          ? "Relying strictly on one credit type provides limited evidence of repayment versatility."
          : "Taking unnecessary loans purely to improve mix adds interest cost — avoid debt you don't need.",
      actions: [
        "Maintain your existing mix naturally with timely repayments.",
        "Prioritize low-interest secured credit when major financing is needed.",
      ],
      stats: {
        "Active Accounts": mix.activeAccounts,
        "Closed Accounts": mix.closedAccounts,
        Secured: mix.securedCount,
        Unsecured: mix.unsecuredCount,
      },
    },
    {
      key: "ENQUIRIES",
      title: "New Credit Enquiries",
      metric: `${recentEnquiries.recentHardCount} Hard (${recentEnquiries.windowMonths}m)`,
      shortValue: `${recentEnquiries.recentHardCount}`,
      status: recentEnquiries.status,
      label: recentEnquiries.label,
      weight: "Low Impact (10% weight)",
      subScore: recentEnquiries.subScore,
      whyItMatters:
        "Each formal loan or card application triggers a hard enquiry. Several hard enquiries clustered close together can indicate urgent borrowing demand.",
      risks:
        recentEnquiries.recentHardCount >= 3
          ? "Multiple recent applications can temporarily suppress your profile and trigger stricter underwriting checks."
          : "Applying for several cards back-to-back can quickly shift enquiries into a warning range.",
      actions: [
        "Space formal credit applications at least 3–6 months apart.",
        "Soft self-checks (like SureScore) never negatively affect your credit health.",
      ],
      stats: {
        "Recent Hard (6m)": recentEnquiries.recentHardCount,
        "Total Hard": recentEnquiries.totalHardCount,
        "Soft Checks": recentEnquiries.softCount,
      },
    },
  ];

  const analysis = {
    simulatedScore: simulated.score,
    weightedIndex: simulated.weightedIndex,
    weights: simulated.weights,
    isSimulated: true,
    disclaimer: simulated.disclaimer,
    utilization,
    payment,
    age,
    mix,
    enquiries: recentEnquiries,
    financialOverview: {
      totalOutstanding: Math.round(totalOutstanding),
      activeCards: mix.activeCards,
      activeLoans: mix.activeLoans,
      totalLimit: utilization.totalLimit,
      monthlyEmi: Math.round(monthlyEmi),
    },
    factors,
  };

  analysis.generatedRecommendations = generateRecommendationsFromAnalysis(analysis);
  return analysis;
}

export function simulateCreditScenario(currentAnalysis, input = {}) {
  const {
    paydownAmount = 0, // INR paid down on credit cards
    newCardLimitIncrease = 0, // INR limit increase or new limit
    onTimeMonthsStreak = 0, // Additional months of 100% on-time payments
    avoidNewEnquiries = true,
    additionalHardEnquiries = 0,
    extraLoanPayment = 0, // INR paid toward loan principal
  } = input;

  const curUtil = currentAnalysis.utilization;
  const curPay = currentAnalysis.payment;
  const curAge = currentAnalysis.age;
  const curMix = currentAnalysis.mix;
  const curEnq = currentAnalysis.enquiries;

  // Compute simulated utilization
  const newLimit = Math.max(0, curUtil.totalLimit + Number(newCardLimitIncrease || 0));
  const newCardBalance = Math.max(0, curUtil.totalBalance - Number(paydownAmount || 0));
  const newUtilPct = newLimit > 0 ? round1((newCardBalance / newLimit) * 100) : 0;

  let simUtilSubScore = 98;
  if (newLimit === 0) simUtilSubScore = 60;
  else if (newUtilPct <= 10) simUtilSubScore = 98;
  else if (newUtilPct <= 30) simUtilSubScore = Math.round(95 - ((newUtilPct - 10) / 20) * 23);
  else if (newUtilPct <= 50) simUtilSubScore = Math.round(72 - ((newUtilPct - 30) / 20) * 26);
  else if (newUtilPct <= 75) simUtilSubScore = Math.round(46 - ((newUtilPct - 50) / 25) * 24);
  else simUtilSubScore = Math.max(10, Math.round(22 - ((newUtilPct - 75) / 25) * 12));

  // Compute simulated payment performance
  const addedPayments = Math.max(0, Number(onTimeMonthsStreak || 0)) * Math.max(1, curMix.activeAccounts || 1);
  const simTotalRecorded = curPay.totalRecorded + addedPayments;
  const simOnTimeCount = curPay.onTimeCount + addedPayments;
  const simOnTimeRate = simTotalRecorded > 0 ? round1((simOnTimeCount / simTotalRecorded) * 100) : 100;
  // Bonus recovery for sustained on-time streak
  const streakBonus = Math.min(12, Math.floor(Number(onTimeMonthsStreak || 0) / 2) * 3);
  const simPaySubScore = clamp(
    Math.round(curPay.subScore + (simOnTimeRate - curPay.onTimeRate) * 2 + streakBonus),
    12,
    99
  );

  // Compute simulated enquiries
  const agedOut = Number(onTimeMonthsStreak || 0) >= 6 && avoidNewEnquiries ? curEnq.recentHardCount : 0;
  const simRecentHard = Math.max(
    0,
    curEnq.recentHardCount - agedOut + Number(additionalHardEnquiries || 0)
  );
  let simEnqSubScore = 95;
  if (simRecentHard === 0) simEnqSubScore = 95;
  else if (simRecentHard === 1) simEnqSubScore = 82;
  else if (simRecentHard === 2) simEnqSubScore = 66;
  else if (simRecentHard <= 4) simEnqSubScore = 42;
  else simEnqSubScore = 20;

  // Age gently grows with streak months
  const simOldestYears = round1(curAge.oldestYears + Number(onTimeMonthsStreak || 0) / 12);
  let simAgeSubScore = curAge.subScore;
  if (simOldestYears >= 7) simAgeSubScore = 92;
  else if (simOldestYears >= 5) simAgeSubScore = Math.max(curAge.subScore, 74);

  const simScoreObj = computeSimulatedScore({
    utilization: { subScore: simUtilSubScore },
    payment: { subScore: simPaySubScore },
    age: { subScore: simAgeSubScore },
    mix: { subScore: curMix.subScore },
    enquiries: { subScore: simEnqSubScore },
  });

  const currentScore = currentAnalysis.simulatedScore;
  const delta = simScoreObj.score - currentScore;

  const newTotalDebt = Math.max(
    0,
    currentAnalysis.financialOverview.totalOutstanding -
      Number(paydownAmount || 0) -
      Number(extraLoanPayment || 0)
  );

  const explanations = [];
  if (Number(paydownAmount || 0) > 0 || Number(newCardLimitIncrease || 0) > 0) {
    explanations.push(
      `Card utilization shifts from ${curUtil.utilizationPct}% to ${newUtilPct}% (balance ₹${newCardBalance.toLocaleString("en-IN")} on ₹${newLimit.toLocaleString("en-IN")} limit).`
    );
  }
  if (Number(onTimeMonthsStreak || 0) > 0) {
    explanations.push(
      `${onTimeMonthsStreak} additional month(s) of timely payments improves your on-time rate to ${simOnTimeRate}% and grows credit age to ${simOldestYears} years.`
    );
  }
  if (Number(additionalHardEnquiries || 0) > 0) {
    explanations.push(
      `Adding ${additionalHardEnquiries} new hard enquiry/enquiries raises recent enquiries to ${simRecentHard}, which may temporarily dip your indicator.`
    );
  } else if (avoidNewEnquiries && agedOut > 0) {
    explanations.push(
      `Avoiding new credit applications for ${onTimeMonthsStreak}+ months lets ${agedOut} recent hard enquiry/enquiries age past the 6-month window.`
    );
  }
  if (Number(extraLoanPayment || 0) > 0) {
    explanations.push(
      `Extra loan repayment of ₹${Number(extraLoanPayment).toLocaleString("en-IN")} lowers overall debt burden (indirectly strengthens lender affordability ratios).`
    );
  }
  if (explanations.length === 0) {
    explanations.push("Adjust any lever on the left to preview how your credit health indicators respond.");
  }

  return {
    isSimulated: true,
    disclaimer:
      "Hypothetical indicator only — NOT a guaranteed CIBIL score prediction. Real bureau scores depend on lender reporting cycles and proprietary algorithms.",
    before: {
      score: currentScore,
      utilizationPct: curUtil.utilizationPct,
      cardBalance: curUtil.totalBalance,
      cardLimit: curUtil.totalLimit,
      onTimeRate: curPay.onTimeRate,
      recentEnquiries: curEnq.recentHardCount,
      creditAgeYears: curAge.oldestYears,
      totalDebt: currentAnalysis.financialOverview.totalOutstanding,
    },
    after: {
      score: simScoreObj.score,
      utilizationPct: newUtilPct,
      cardBalance: newCardBalance,
      cardLimit: newLimit,
      onTimeRate: simOnTimeRate,
      recentEnquiries: simRecentHard,
      creditAgeYears: simOldestYears,
      totalDebt: Math.round(newTotalDebt),
    },
    delta,
    indicatorChangeLabel:
      delta > 15
        ? "Meaningful Positive Shift"
        : delta > 0
        ? "Mild Positive Shift"
        : delta === 0
        ? "Neutral / No Change"
        : delta > -15
        ? "Mild Negative Impact"
        : "Significant Negative Risk",
    factorChanges: [
      { name: "Payment History", before: curPay.subScore, after: simPaySubScore },
      { name: "Utilization", before: curUtil.subScore, after: simUtilSubScore },
      { name: "Credit Age", before: curAge.subScore, after: simAgeSubScore },
      { name: "Credit Mix", before: curMix.subScore, after: curMix.subScore },
      { name: "Enquiries", before: curEnq.subScore, after: simEnqSubScore },
    ],
    explanations,
  };
}
