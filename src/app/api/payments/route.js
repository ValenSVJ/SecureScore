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

export async function GET(request) {
  const { session, error } = await requireAuth(request);
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");

  let where = { userId: session.userId };
  if (type === "upcoming") {
    where.status = "UPCOMING";
  } else if (type === "history") {
    where.status = { in: ["ON_TIME", "LATE", "MISSED"] };
  }

  const payments = await prisma.payment.findMany({
    where,
    orderBy: type === "upcoming" ? { dueDate: "asc" } : { dueDate: "desc" },
  });

  const now = new Date();
  const enriched = payments.map((p) => ({
    ...p,
    isOverdue: p.status === "UPCOMING" && new Date(p.dueDate) < now,
  }));

  return NextResponse.json({ payments: enriched });
}

export async function POST(request) {
  const { session, error } = await requireAuth(request);
  if (error) return error;

  try {
    const body = await request.json();
    const parsed = paymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid payment data" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    // Verify account belongs to user if provided
    if (data.accountId) {
      const owned = await prisma.creditAccount.findFirst({
        where: { id: data.accountId, userId: session.userId },
      });
      if (!owned) {
        return NextResponse.json({ error: "Selected account not found" }, { status: 400 });
      }
    }

    const beforeBundle = await getUserFinancialBundle(session.userId);
    const prevScore = beforeBundle.analysis.simulatedScore;

    const payment = await prisma.payment.create({
      data: {
        userId: session.userId,
        accountId: data.accountId || null,
        accountName: data.accountName,
        title: data.title,
        paymentType: data.paymentType,
        amount: data.amount,
        dueDate: new Date(data.dueDate),
        paidDate: data.paidDate ? new Date(data.paidDate) : data.status === "ON_TIME" ? new Date() : null,
        status: data.status || "UPCOMING",
        notes: data.notes || null,
      },
    });

    const afterBundle = await getUserFinancialBundle(session.userId);
    const delta = afterBundle.analysis.simulatedScore - prevScore;
    await Promise.all([
      syncRecommendations(session.userId, afterBundle.analysis),
      ...(payment.status !== "UPCOMING"
        ? [recordHistorySnapshot(session.userId, afterBundle.analysis, payment.title, delta)]
        : []),
      logActivity(session.userId, {
        type: "PAYMENT",
        title: payment.status === "UPCOMING" ? `Reminder added: ${payment.title}` : `Payment logged: ${payment.title}`,
        description: `₹${Number(payment.amount).toLocaleString("en-IN")} for ${payment.accountName}.`,
        meta: payment.status === "ON_TIME" ? "On Time" : payment.status,
      }),
    ]);

    return NextResponse.json({ payment, analysis: afterBundle.analysis }, { status: 201 });
  } catch (err) {
    console.error("Create payment error:", err);
    return NextResponse.json({ error: "Failed to add payment" }, { status: 500 });
  }
}
