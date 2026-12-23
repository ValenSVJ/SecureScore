import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getUserFinancialBundle, syncRecommendations } from "@/lib/creditService";
import { getScoreBand, safeJsonParse } from "@/lib/utils";

export async function GET(request) {
  const { session, error } = await requireAuth(request);
  if (error) return error;

  try {
    const bundle = await getUserFinancialBundle(session.userId);
    const { analysis, history, payments, accounts, enquiries, activities, profile } = bundle;
    const recommendations = await syncRecommendations(session.userId, analysis);

    const score = analysis.simulatedScore;
    const band = getScoreBand(score);
    const previousSnapshot = history.length >= 2 ? history[history.length - 2] : null;
    const scoreDelta = previousSnapshot ? score - previousSnapshot.score : 0;

    const upcomingPayments = payments
      .filter((p) => p.status === "UPCOMING")
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 5);

    const parsedRecs = recommendations.map((r) => ({
      ...r,
      actionSteps: safeJsonParse(r.actionSteps, []),
    }));

    return NextResponse.json({
      simulatedScore: score,
      scoreRange: { min: 300, max: 900 },
      band,
      scoreDelta,
      previousScore: previousSnapshot?.score ?? null,
      lastUpdated: history[history.length - 1]?.recordedAt ?? new Date().toISOString(),
      isSimulated: true,
      disclaimer: analysis.disclaimer,
      utilization: analysis.utilization,
      payment: analysis.payment,
      age: analysis.age,
      mix: analysis.mix,
      enquiries: analysis.enquiries,
      financialOverview: analysis.financialOverview,
      history,
      upcomingPayments,
      recentActivities: activities.slice(0, 8),
      recommendations: parsedRecs,
      accounts: accounts.slice(0, 6),
      recentEnquiryList: enquiries.slice(0, 5),
      allPaymentsForCalendar: payments.slice(0, 36),
      profile,
      hasData: accounts.length > 0,
    });
  } catch (err) {
    console.error("Overview error:", err);
    return NextResponse.json(
      { error: "Failed to load credit overview" },
      { status: 500 }
    );
  }
}
