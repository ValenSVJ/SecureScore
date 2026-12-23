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

export async function GET(request) {
  const { session, error } = await requireAuth(request);
  if (error) return error;

  const accounts = await prisma.creditAccount.findMany({
    where: { userId: session.userId },
    orderBy: [{ status: "asc" }, { openedAt: "desc" }],
  });

  return NextResponse.json({ accounts });
}

export async function POST(request) {
  const { session, error } = await requireAuth(request);
  if (error) return error;

  try {
    const body = await request.json();
    const parsed = accountSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid account data" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const beforeBundle = await getUserFinancialBundle(session.userId);
    const prevScore = beforeBundle.analysis.simulatedScore;

    const account = await prisma.creditAccount.create({
      data: {
        userId: session.userId,
        name: data.name,
        lender: data.lender,
        accountType: data.accountType,
        accountNumberLast4: data.accountNumberLast4 || null,
        creditLimit: data.accountType === "CREDIT_CARD" ? data.creditLimit || 0 : null,
        currentBalance: data.currentBalance,
        originalAmount: data.accountType !== "CREDIT_CARD" ? data.originalAmount || data.currentBalance : null,
        emiAmount: data.accountType !== "CREDIT_CARD" ? data.emiAmount || null : null,
        interestRate: data.interestRate ?? null,
        tenureMonths: data.tenureMonths ?? null,
        dueDay: data.dueDay ?? null,
        openedAt: new Date(data.openedAt),
        status: data.status || "ACTIVE",
      },
    });

    const afterBundle = await getUserFinancialBundle(session.userId);
    const delta = afterBundle.analysis.simulatedScore - prevScore;
    await Promise.all([
      recordHistorySnapshot(session.userId, afterBundle.analysis, `Added ${account.name}`, delta),
      syncRecommendations(session.userId, afterBundle.analysis),
      logActivity(session.userId, {
        type: "ACCOUNT",
        title: `Added ${account.name}`,
        description: `${account.lender} account logged with balance ₹${Number(account.currentBalance).toLocaleString("en-IN")}.`,
        meta: delta !== 0 ? `${delta > 0 ? "+" : ""}${delta} pts simulated` : "New Account",
      }),
    ]);

    return NextResponse.json({ account, analysis: afterBundle.analysis }, { status: 201 });
  } catch (err) {
    console.error("Create account error:", err);
    return NextResponse.json({ error: "Failed to add account" }, { status: 500 });
  }
}
