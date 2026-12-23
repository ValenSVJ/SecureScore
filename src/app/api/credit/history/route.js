import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET(request) {
  const { session, error } = await requireAuth(request);
  if (error) return error;

  try {
    const { searchParams } = new URL(request.url);
    const range = searchParams.get("range") || "ALL";

    let dateFilter = {};
    const now = new Date();
    if (range === "1M") {
      const d = new Date(now);
      d.setMonth(d.getMonth() - 1);
      dateFilter = { gte: d };
    } else if (range === "3M") {
      const d = new Date(now);
      d.setMonth(d.getMonth() - 3);
      dateFilter = { gte: d };
    } else if (range === "6M") {
      const d = new Date(now);
      d.setMonth(d.getMonth() - 6);
      dateFilter = { gte: d };
    }

    const history = await prisma.creditHistory.findMany({
      where: {
        userId: session.userId,
        ...(range !== "ALL" ? { recordedAt: dateFilter } : {}),
      },
      orderBy: { recordedAt: "asc" },
    });

    return NextResponse.json({ history });
  } catch (err) {
    console.error("History error:", err);
    return NextResponse.json({ error: "Failed to fetch credit history" }, { status: 500 });
  }
}
