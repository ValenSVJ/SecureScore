import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { logActivity } from "@/lib/creditService";
import { safeJsonParse } from "@/lib/utils";

export async function PATCH(request, { params }) {
  const { session, error } = await requireAuth(request);
  if (error) return error;

  const existing = await prisma.recommendation.findFirst({
    where: { id: params.id, userId: session.userId },
  });
  if (!existing) {
    return NextResponse.json({ error: "Recommendation not found" }, { status: 404 });
  }

  const body = await request.json();
  const status = ["PENDING", "COMPLETED", "DISMISSED"].includes(body.status)
    ? body.status
    : "PENDING";

  const updated = await prisma.recommendation.update({
    where: { id: existing.id },
    data: {
      status,
      completedAt: status === "COMPLETED" ? new Date() : null,
    },
  });

  if (status === "COMPLETED") {
    await logActivity(session.userId, {
      type: "RECOMMENDATION",
      title: `Completed action: ${updated.title}`,
      description: `Marked "${updated.title}" complete in your Improvement Plan.`,
      meta: "Completed",
    });
  }

  return NextResponse.json({
    recommendation: { ...updated, actionSteps: safeJsonParse(updated.actionSteps, []) },
  });
}
