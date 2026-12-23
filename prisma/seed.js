const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

function monthsAgo(n, day = 15) {
  const d = new Date();
  d.setHours(10, 0, 0, 0);
  d.setDate(1);
  d.setMonth(d.getMonth() - n);
  const maxDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, maxDay));
  return d;
}

function daysFromNow(n) {
  const d = new Date();
  d.setHours(10, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return d;
}

async function seedDemoDataForUser(prismaClient, userId) {
  // Check existing accounts so we don't duplicate
  const existing = await prismaClient.creditAccount.count({ where: { userId } });
  if (existing > 0) return { seeded: false, reason: "already_has_data" };

  // Accounts matching the prompt's realistic Indian demo profile:
  // Total credit limit: ₹1,00,000 | Outstanding card balance: ₹30,000 (30% utilization)
  // Active credit cards: 2 | Active loans: 1 | Credit history: ~5 years
  const hdfcCard = await prismaClient.creditAccount.create({
    data: {
      userId,
      name: "HDFC Millennia Credit Card",
      lender: "HDFC Bank",
      accountType: "CREDIT_CARD",
      accountNumberLast4: "4821",
      creditLimit: 60000,
      currentBalance: 19500,
      interestRate: 42.0,
      dueDay: 5,
      openedAt: monthsAgo(62, 12), // ~5.1 years
      status: "ACTIVE",
    },
  });

  const iciciCard = await prismaClient.creditAccount.create({
    data: {
      userId,
      name: "ICICI Amazon Pay Credit Card",
      lender: "ICICI Bank",
      accountType: "CREDIT_CARD",
      accountNumberLast4: "9034",
      creditLimit: 40000,
      currentBalance: 10500,
      interestRate: 41.4,
      dueDay: 18,
      openedAt: monthsAgo(34, 8),
      status: "ACTIVE",
    },
  });

  const autoLoan = await prismaClient.creditAccount.create({
    data: {
      userId,
      name: "SBI Auto Loan",
      lender: "State Bank of India",
      accountType: "AUTO_LOAN",
      accountNumberLast4: "7156",
      originalAmount: 650000,
      currentBalance: 284500,
      emiAmount: 13450,
      interestRate: 8.85,
      tenureMonths: 60,
      dueDay: 10,
      openedAt: monthsAgo(28, 10),
      status: "ACTIVE",
    },
  });

  // Closed consumer durable loan for richer credit mix & history
  await prismaClient.creditAccount.create({
    data: {
      userId,
      name: "Bajaj Finserv Consumer Loan",
      lender: "Bajaj Finserv",
      accountType: "CONSUMER_LOAN",
      accountNumberLast4: "3309",
      originalAmount: 60000,
      currentBalance: 0,
      emiAmount: 5000,
      interestRate: 0,
      tenureMonths: 12,
      dueDay: 2,
      openedAt: monthsAgo(46, 2),
      status: "CLOSED",
    },
  });

  // Payments — 48 recorded historical payments (47 ON_TIME, 1 LATE => ~97.9% ≈ 98% on-time!)
  // Plus 3 upcoming reminders & 1 overdue demo? No, keep upcoming clean and 1 late in past.
  const paymentRows = [];
  for (let m = 1; m <= 16; m++) {
    // HDFC monthly bill
    paymentRows.push({
      userId,
      accountId: hdfcCard.id,
      accountName: hdfcCard.name,
      title: `HDFC Card Bill — ${monthsAgo(m, 5).toLocaleString("en-IN", { month: "short", year: "numeric" })}`,
      paymentType: "CARD_BILL",
      amount: 14500 + ((m * 950) % 7500),
      dueDate: monthsAgo(m, 5),
      paidDate: monthsAgo(m, 3),
      status: "ON_TIME",
    });

    // ICICI monthly bill
    paymentRows.push({
      userId,
      accountId: iciciCard.id,
      accountName: iciciCard.name,
      title: `ICICI Card Bill — ${monthsAgo(m, 18).toLocaleString("en-IN", { month: "short", year: "numeric" })}`,
      paymentType: "CARD_BILL",
      amount: 7200 + ((m * 600) % 4500),
      dueDate: monthsAgo(m, 18),
      paidDate: m === 9 ? monthsAgo(m, 22) : monthsAgo(m, 15),
      status: m === 9 ? "LATE" : "ON_TIME",
      notes: m === 9 ? "Paid 4 days after due date due to travel." : null,
    });

    // SBI Auto Loan EMI
    paymentRows.push({
      userId,
      accountId: autoLoan.id,
      accountName: autoLoan.name,
      title: `SBI Auto Loan EMI — ${monthsAgo(m, 10).toLocaleString("en-IN", { month: "short", year: "numeric" })}`,
      paymentType: "EMI",
      amount: 13450,
      dueDate: monthsAgo(m, 10),
      paidDate: monthsAgo(m, 9),
      status: "ON_TIME",
    });
  }

  // Upcoming payments
  paymentRows.push(
    {
      userId,
      accountId: hdfcCard.id,
      accountName: hdfcCard.name,
      title: "HDFC Millennia Card Bill",
      paymentType: "CARD_BILL",
      amount: 19500,
      dueDate: daysFromNow(6),
      status: "UPCOMING",
      notes: "Statement closing balance. Paying early helps lower reported utilization.",
    },
    {
      userId,
      accountId: autoLoan.id,
      accountName: autoLoan.name,
      title: "SBI Auto Loan Monthly EMI",
      paymentType: "EMI",
      amount: 13450,
      dueDate: daysFromNow(11),
      status: "UPCOMING",
      notes: "Auto-debit enabled from HDFC savings account.",
    },
    {
      userId,
      accountId: iciciCard.id,
      accountName: iciciCard.name,
      title: "ICICI Amazon Pay Card Bill",
      paymentType: "CARD_BILL",
      amount: 10500,
      dueDate: daysFromNow(19),
      status: "UPCOMING",
      notes: "Pay in full to avoid 41.4% p.a. revolving interest.",
    }
  );

  await prismaClient.payment.createMany({ data: paymentRows });

  // Recent credit enquiries (2 within last 6 months)
  await prismaClient.creditEnquiry.createMany({
    data: [
      {
        userId,
        lender: "Axis Bank",
        enquiryType: "CREDIT_CARD",
        amountRequested: 100000,
        enquiryDate: monthsAgo(2, 14),
        status: "HARD",
        notes: "Axis Atlas travel card eligibility application",
      },
      {
        userId,
        lender: "HDFC Bank",
        enquiryType: "CREDIT_CARD",
        amountRequested: 75000,
        enquiryDate: monthsAgo(5, 6),
        status: "HARD",
        notes: "Credit limit enhancement review",
      },
      {
        userId,
        lender: "SureScore Check",
        enquiryType: "CREDIT_CARD",
        enquiryDate: monthsAgo(1, 2),
        status: "SOFT",
        notes: "Monthly self-check — zero impact on credit health",
      },
    ],
  });

  // Historical Credit Score snapshots (last 12 months trending up to 730)
  const historySnapshots = [
    { m: 11, score: 668, util: 54, onTime: 94.2, debt: 392000, eventTitle: "High festive card spend", delta: -12 },
    { m: 10, score: 676, util: 49, onTime: 94.8, debt: 378000, eventTitle: "EMI paid on time", delta: 8 },
    { m: 9, score: 669, util: 52, onTime: 93.1, debt: 371000, eventTitle: "1 delayed card payment", delta: -7 },
    { m: 8, score: 681, util: 44, onTime: 94.5, debt: 358000, eventTitle: "Partial balance paid down", delta: 12 },
    { m: 7, score: 690, util: 41, onTime: 95.3, debt: 349000, eventTitle: "Consistent EMI streak", delta: 9 },
    { m: 6, score: 696, util: 38, onTime: 96.0, debt: 341000, eventTitle: "Card utilization dropped <40%", delta: 6 },
    { m: 5, score: 691, util: 40, onTime: 96.4, debt: 336000, eventTitle: "Hard enquiry: HDFC Bank", delta: -5 },
    { m: 4, score: 704, util: 35, onTime: 96.8, debt: 329000, eventTitle: "Cleared ICICI balance", delta: 13 },
    { m: 3, score: 712, util: 33, onTime: 97.1, debt: 322000, eventTitle: "3-month on-time streak", delta: 8 },
    { m: 2, score: 718, util: 32, onTime: 97.5, debt: 318000, eventTitle: "Axis Bank card enquiry", delta: 6 },
    { m: 1, score: 724, util: 31, onTime: 97.7, debt: 316000, eventTitle: "Card balance reduced", delta: 6 },
    { m: 0, score: 730, util: 30, onTime: 97.9, debt: 314500, eventTitle: "Reached 30% utilization", delta: 6 },
  ];

  await prismaClient.creditHistory.createMany({
    data: historySnapshots.map((h) => ({
      userId,
      score: h.score,
      utilizationPct: h.util,
      onTimeRate: h.onTime,
      totalDebt: h.debt,
      eventTitle: h.eventTitle,
      eventDelta: h.delta,
      recordedAt: h.m === 0 ? new Date() : monthsAgo(h.m, 20),
    })),
  });

  // Recent Activity Log
  await prismaClient.activityLog.createMany({
    data: [
      {
        userId,
        type: "UTILIZATION",
        title: "Utilization dropped to 30%",
        description: "Combined credit card utilization decreased from 32% to 30% (₹30,000 of ₹1,00,000).",
        meta: "+6 pts simulated",
        createdAt: daysFromNow(-2),
      },
      {
        userId,
        type: "PAYMENT",
        title: "SBI Auto Loan EMI recorded",
        description: "On-time payment of ₹13,450 recorded for SBI Auto Loan.",
        meta: "On Time",
        createdAt: daysFromNow(-7),
      },
      {
        userId,
        type: "PAYMENT",
        title: "HDFC Millennia bill paid",
        description: "Cleared ₹18,200 before the due date.",
        meta: "On Time",
        createdAt: daysFromNow(-15),
      },
      {
        userId,
        type: "ENQUIRY",
        title: "Soft self-check logged",
        description: "Monthly SureScore health review (no negative impact).",
        meta: "Soft Enquiry",
        createdAt: daysFromNow(-30),
      },
      {
        userId,
        type: "ENQUIRY",
        title: "Hard enquiry: Axis Bank",
        description: "Credit card eligibility enquiry recorded on your profile.",
        meta: "Hard Enquiry",
        createdAt: daysFromNow(-60),
      },
    ],
  });

  // Demo Credit Documents
  await prismaClient.creditDocument.createMany({
    data: [
      {
        userId,
        title: "SureScore Monthly Demo Credit Report",
        docType: "CREDIT_REPORT",
        fileName: "SureScore-Demo-Report-Dec-2026.pdf",
        fileSize: 284120,
        mimeType: "application/pdf",
        summary: "Synthetic demo report mirroring CIBIL-style summary sections: 4 accounts (3 active, 1 closed), 2 recent hard enquiries, 98% on-time payments.",
        isDemo: true,
        uploadedAt: daysFromNow(-2),
      },
      {
        userId,
        title: "Bajaj Finserv Loan Closure NOC (Demo)",
        docType: "NOC",
        fileName: "Bajaj-Consumer-Loan-NOC-3309.pdf",
        fileSize: 142800,
        mimeType: "application/pdf",
        summary: "Synthetic No Objection Certificate confirming zero balance on Consumer Durable Loan ending 3309.",
        isDemo: true,
        uploadedAt: monthsAgo(34, 10),
      },
      {
        userId,
        title: "HDFC Millennia Statement — Nov 2026 (Demo)",
        docType: "STATEMENT",
        fileName: "HDFC-Millennia-Nov2026-Statement.pdf",
        fileSize: 198450,
        mimeType: "application/pdf",
        summary: "Synthetic monthly credit card statement showing ₹19,500 closing balance out of ₹60,000 limit.",
        isDemo: true,
        uploadedAt: daysFromNow(-18),
      },
    ],
  });

  await prismaClient.userProfile.upsert({
    where: { userId },
    update: { demoPopulated: true },
    create: {
      userId,
      city: "Bengaluru",
      phone: "+91 98765 43210",
      panMasked: "ABCDE****F",
      monthlyIncome: 85000,
      theme: "dark",
      creditGoalScore: 780,
      demoPopulated: true,
    },
  });

  return { seeded: true };
}

async function main() {
  const email = "arjun.mehta@surescore.in";
  const passwordHash = await bcrypt.hash("Demo@1234", 10);

  let user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    user = await prisma.user.create({
      data: {
        fullName: "Arjun Mehta",
        email,
        passwordHash,
      },
    });
    console.log("Created demo user:", email);
  } else {
    console.log("Demo user already exists:", email);
  }

  const res = await seedDemoDataForUser(prisma, user.id);
  console.log("Demo data seed result:", res);
}

if (require.main === module) {
  main()
    .catch((e) => {
      console.error(e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}

module.exports = { seedDemoDataForUser };
