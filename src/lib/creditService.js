import prisma from "@/lib/prisma";
import { analyzeCreditProfile } from "@/lib/creditEngine";

export async function getUserFinancialBundle(userId) {
  const [accounts, payments, enquiries, history, profile, activities, documents] =
    await Promise.all([
      prisma.creditAccount.findMany({
        where: { userId },
        orderBy: [{ status: "asc" }, { openedAt: "asc" }],
      }),
      prisma.payment.findMany({
        where: { userId },
        orderBy: { dueDate: "desc" },
      }),
      prisma.creditEnquiry.findMany({
        where: { userId },
        orderBy: { enquiryDate: "desc" },
      }),
      prisma.creditHistory.findMany({
        where: { userId },
        orderBy: { recordedAt: "asc" },
      }),
      prisma.userProfile.findUnique({ where: { userId } }),
      prisma.activityLog.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 15,
      }),
      prisma.creditDocument.findMany({
        where: { userId },
        orderBy: { uploadedAt: "desc" },
      }),
    ]);

  const analysis = analyzeCreditProfile({ accounts, payments, enquiries });
  return {
    accounts,
    payments,
    enquiries,
    history,
    profile,
    activities,
    documents,
    analysis,
  };
}

export async function syncRecommendations(userId, analysis) {
  const recs = analysis.generatedRecommendations || [];
  const results = [];

  for (const r of recs) {
    const upserted = await prisma.recommendation.upsert({
      where: {
        userId_ruleKey: {
          userId,
          ruleKey: r.ruleKey,
        },
      },
      update: {
        category: r.category,
        priority: r.priority,
        title: r.title,
        explanation: r.explanation,
        actionSteps: JSON.stringify(r.actionSteps),
        impactLabel: r.impactLabel,
        targetMetric: r.targetMetric,
      },
      create: {
        userId,
        ruleKey: r.ruleKey,
        category: r.category,
        priority: r.priority,
        title: r.title,
        explanation: r.explanation,
        actionSteps: JSON.stringify(r.actionSteps),
        impactLabel: r.impactLabel,
        targetMetric: r.targetMetric,
        status: "PENDING",
      },
    });
    results.push(upserted);
  }

  // Return all user recommendations sorted by priority & status
  const all = await prisma.recommendation.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
  });

  const priorityRank = { HIGH: 0, MEDIUM: 1, LOW: 2 };
  const statusRank = { PENDING: 0, COMPLETED: 1, DISMISSED: 2 };

  return all.sort((a, b) => {
    const s = (statusRank[a.status] ?? 9) - (statusRank[b.status] ?? 9);
    if (s !== 0) return s;
    return (priorityRank[a.priority] ?? 9) - (priorityRank[b.priority] ?? 9);
  });
}

export async function recordHistorySnapshot(userId, analysis, eventTitle = null, eventDelta = null) {
  return prisma.creditHistory.create({
    data: {
      userId,
      score: analysis.simulatedScore,
      utilizationPct: analysis.utilization.utilizationPct,
      onTimeRate: analysis.payment.onTimeRate,
      totalDebt: analysis.financialOverview.totalOutstanding,
      eventTitle,
      eventDelta,
      recordedAt: new Date(),
    },
  });
}

export async function logActivity(userId, { type, title, description, meta = null }) {
  return prisma.activityLog.create({
    data: { userId, type, title, description, meta },
  });
}
