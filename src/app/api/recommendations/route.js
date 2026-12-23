import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getUserFinancialBundle, syncRecommendations } from "@/lib/creditService";
import { safeJsonParse } from "@/lib/utils";

export async function GET(request) {
  const { session, error } = await requireAuth(request);
  if (error) return error;

  const bundle = await getUserFinancialBundle(session.userId);
  const recs = await syncRecommendations(session.userId, bundle.analysis);
  return NextResponse.json({
    recommendations: recs.map((r) => ({ ...r, actionSteps: safeJsonParse(r.actionSteps, []) })),
    simulatedScore: bundle.analysis.simulatedScore,
  });
}

export async function POST(request) {
  const { session, error } = await requireAuth(request);
  if (error) return error;

  const bundle = await getUserFinancialBundle(session.userId);
  const recs = await syncRecommendations(session.userId, bundle.analysis);
  return NextResponse.json({
    recommendations: recs.map((r) => ({ ...r, actionSteps: safeJsonParse(r.actionSteps, []) })),
    regenerated: true,
  });
}
