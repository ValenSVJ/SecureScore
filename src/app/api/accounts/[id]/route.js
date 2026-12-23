import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { accountSchema } from "@/lib/validators";
import {
  getUserFinancialBundle,
  syncRecommendations,
  recordHistorySnapshot,
  logActivity,
} from "@/lib/creditService";

export async function GET(request, { params }) {
  const { session, error } = await requireAuth(request);
  if (error) return error;

  const account = await prisma.creditAccount.findFirst({
    where: { id: params.id, userId: session.userId },
    include: {
      payments: { orderBy: { dueDate: "desc" }, take: 24 },
    },
  });

  if (!account) {
    return NextResponse.json({ error: "Account not found" }, { status: 404 });
  }
  return NextResponse.json({ account });
}

export async function PUT(request, { params }) {
  const { session, error } = await requireAuth(request);
  if (error) return error;

  try {
    const existing = await prisma.creditAccount.findFirst({
      where: { id: params.id, userId: session.userId },
    });
    if (!existing) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    const body = await request.json();
    const parsed = accountSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid account update" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const beforeBundle = await getUserFinancialBundle(session.userId);
    const prevScore = beforeBundle.analysis.simulatedScore;

    const updated = await prisma.creditAccount.update({
      where: { id: existing.id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.lender !== undefined ? { lender: data.lender } : {}),
        ...(data.accountType !== undefined ? { accountType: data.accountType } : {}),
        ...(data.accountNumberLast4 !== undefined ? { accountNumberLast4: data.accountNumberLast4 } : {}),
        ...(data.creditLimit !== undefined ? { creditLimit: data.creditLimit } : {}),
        ...(data.currentBalance !== undefined ? { currentBalance: data.currentBalance } : {}),
        ...(data.originalAmount !== undefined ? { originalAmount: data.originalAmount } : {}),
        ...(data.emiAmount !== undefined ? { emiAmount: data.emiAmount } : {}),
        ...(data.interestRate !== undefined ? { interestRate: data.interestRate } : {}),
        ...(data.tenureMonths !== undefined ? { tenureMonths: data.tenureMonths } : {}),
        ...(data.dueDay !== undefined ? { dueDay: data.dueDay } : {}),
        ...(data.openedAt !== undefined ? { openedAt: new Date(data.openedAt) } : {}),
        ...(data.status !== undefined ? { status: data.status } : {}),
      },
    });

    const afterBundle = await getUserFinancialBundle(session.userId);
    const delta = afterBundle.analysis.simulatedScore - prevScore;
    await Promise.all([
      recordHistorySnapshot(session.userId, afterBundle.analysis, `Updated ${updated.name}`, delta),
      syncRecommendations(session.userId, afterBundle.analysis),
      logActivity(session.userId, {
        type: updated.accountType === "CREDIT_CARD" ? "UTILIZATION" : "ACCOUNT",
        title: `Updated ${updated.name}`,
        description: `Balance is now ₹${Number(updated.currentBalance).toLocaleString("en-IN")}${updated.status === "CLOSED" ? " (Closed)" : ""}.`,
        meta: delta !== 0 ? `${delta > 0 ? "+" : ""}${delta} pts simulated` : "Updated",
      }),
    ]);

    return NextResponse.json({ account: updated, analysis: afterBundle.analysis });
  } catch (err) {
    console.error("Update account error:", err);
    return NextResponse.json({ error: "Failed to update account" }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const { session, error } = await requireAuth(request);
  if (error) return error;

  try {
    const existing = await prisma.creditAccount.findFirst({
      where: { id: params.id, userId: session.userId },
    });
    if (!existing) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    await prisma.creditAccount.delete({ where: { id: existing.id } });
    const afterBundle = await getUserFinancialBundle(session.userId);
    await Promise.all([
      syncRecommendations(session.userId, afterBundle.analysis),
      logActivity(session.userId, {
        type: "ACCOUNT",
        title: `Removed ${existing.name}`,
        description: `${existing.lender} account was removed from SureScore tracking.`,
        meta: "Deleted",
      }),
    ]);

    return NextResponse.json({ deleted: true, analysis: afterBundle.analysis });
  } catch (err) {
    console.error("Delete account error:", err);
    return NextResponse.json({ error: "Failed to delete account" }, { status: 500 });
  }
}
