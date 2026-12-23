import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { paymentSchema } from "@/lib/validators";
import {
  getUserFinancialBundle,
  syncRecommendations,
  recordHistorySnapshot,
  logActivity,
} from "@/lib/creditService";

export async function PUT(request, { params }) {
  const { session, error } = await requireAuth(request);
  if (error) return error;

  try {
    const existing = await prisma.payment.findFirst({
      where: { id: params.id, userId: session.userId },
    });
    if (!existing) {
      return NextResponse.json({ error: "Payment not found" }, { status: 404 });
    }

    const body = await request.json();
    const parsed = paymentSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid payment update" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const reduceBalance = Boolean(body.reduceAccountBalance);

    const beforeBundle = await getUserFinancialBundle(session.userId);
    const prevScore = beforeBundle.analysis.simulatedScore;

    const updated = await prisma.payment.update({
      where: { id: existing.id },
      data: {
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.amount !== undefined ? { amount: data.amount } : {}),
        ...(data.dueDate !== undefined ? { dueDate: new Date(data.dueDate) } : {}),
        ...(data.status !== undefined ? { status: data.status } : {}),
        ...(data.notes !== undefined ? { notes: data.notes } : {}),
        paidDate:
          data.paidDate !== undefined
            ? data.paidDate
              ? new Date(data.paidDate)
              : null
            : data.status && data.status !== "UPCOMING" && data.status !== "MISSED"
            ? new Date()
            : existing.paidDate,
      },
    });

    // Optional: if marking a card bill / EMI paid from tracker, reduce linked account balance
    if (
      reduceBalance &&
      existing.status === "UPCOMING" &&
      (updated.status === "ON_TIME" || updated.status === "LATE") &&
      existing.accountId
    ) {
      const acc = await prisma.creditAccount.findFirst({
        where: { id: existing.accountId, userId: session.userId },
      });
      if (acc) {
        await prisma.creditAccount.update({
          where: { id: acc.id },
          data: {
            currentBalance: Math.max(0, Number(acc.currentBalance) - Number(updated.amount)),
          },
        });
      }
    }

    const afterBundle = await getUserFinancialBundle(session.userId);
    const delta = afterBundle.analysis.simulatedScore - prevScore;
    await Promise.all([
      recordHistorySnapshot(session.userId, afterBundle.analysis, `${updated.title} (${updated.status})`, delta),
      syncRecommendations(session.userId, afterBundle.analysis),
      logActivity(session.userId, {
        type: "PAYMENT",
        title:
          updated.status === "ON_TIME"
            ? `Paid on time: ${updated.title}`
            : `Updated payment: ${updated.title}`,
        description: `₹${Number(updated.amount).toLocaleString("en-IN")} marked as ${updated.status.replace("_", " ")}.`,
        meta: delta !== 0 ? `${delta > 0 ? "+" : ""}${delta} pts simulated` : updated.status.replace("_", " "),
      }),
    ]);

    return NextResponse.json({ payment: updated, analysis: afterBundle.analysis });
  } catch (err) {
    console.error("Update payment error:", err);
    return NextResponse.json({ error: "Failed to update payment" }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const { session, error } = await requireAuth(request);
  if (error) return error;

  const existing = await prisma.payment.findFirst({
    where: { id: params.id, userId: session.userId },
  });
  if (!existing) {
    return NextResponse.json({ error: "Payment not found" }, { status: 404 });
  }

  await prisma.payment.delete({ where: { id: existing.id } });
  return NextResponse.json({ deleted: true });
}
