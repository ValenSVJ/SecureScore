import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getUserFinancialBundle } from "@/lib/creditService";

export async function GET(request) {
  const { session, error } = await requireAuth(request);
  if (error) return error;

  try {
    const { analysis, accounts, enquiries } = await getUserFinancialBundle(session.userId);
    return NextResponse.json({
      simulatedScore: analysis.simulatedScore,
      weightedIndex: analysis.weightedIndex,
      weights: analysis.weights,
      isSimulated: true,
      disclaimer: analysis.disclaimer,
      factors: analysis.factors,
      utilization: analysis.utilization,
      payment: analysis.payment,
      age: analysis.age,
      mix: analysis.mix,
      enquiries: analysis.enquiries,
      accountCount: accounts.length,
      enquiryList: enquiries.slice(0, 10),
    });
  } catch (err) {
    console.error("Analysis error:", err);
    return NextResponse.json(
      { error: "Failed to compute credit analysis" },
      { status: 500 }
    );
  }
}
