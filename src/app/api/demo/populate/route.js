import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { seedDemoDataForUser } from "@/lib/demoSeed";
import { getUserFinancialBundle, syncRecommendations } from "@/lib/creditService";

export async function POST(request) {
  const { session, error } = await requireAuth(request);
  if (error) return error;

  try {
    const res = await seedDemoDataForUser(prisma, session.userId);
    const bundle = await getUserFinancialBundle(session.userId);
    await syncRecommendations(session.userId, bundle.analysis);
    return NextResponse.json({
      ...res,
      simulatedScore: bundle.analysis.simulatedScore,
    });
  } catch (err) {
    console.error("Demo populate error:", err);
    return NextResponse.json({ error: "Failed to populate demo profile" }, { status: 500 });
  }
}
