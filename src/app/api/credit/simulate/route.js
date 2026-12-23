import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getUserFinancialBundle } from "@/lib/creditService";
import { simulateCreditScenario } from "@/lib/creditEngine";
import { simulateSchema } from "@/lib/validators";

export async function POST(request) {
  const { session, error } = await requireAuth(request);
  if (error) return error;

  try {
    const body = await request.json();
    const parsed = simulateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid simulation parameters" },
        { status: 400 }
      );
    }

    const { analysis } = await getUserFinancialBundle(session.userId);
    const result = simulateCreditScenario(analysis, parsed.data);
    return NextResponse.json(result);
  } catch (err) {
    console.error("Simulate error:", err);
    return NextResponse.json({ error: "Failed to run simulation" }, { status: 500 });
  }
}
