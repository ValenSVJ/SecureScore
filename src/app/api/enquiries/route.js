import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { enquirySchema } from "@/lib/validators";
import { getUserFinancialBundle, syncRecommendations, logActivity, recordHistorySnapshot } from "@/lib/creditService";

export async function GET(request) {
  const { session, error } = await requireAuth(request);
  if (error) return error;

  const enquiries = await prisma.creditEnquiry.findMany({
    where: { userId: session.userId },
    orderBy: { enquiryDate: "desc" },
  });

  return NextResponse.json({ enquiries });
}

export async function POST(request) {
  const { session, error } = await requireAuth(request);
  if (error) return error;

  try {
    const body = await request.json();
    const parsed = enquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid enquiry data" },
        { status: 400 }
      );
    }

    const beforeBundle = await getUserFinancialBundle(session.userId);
    const prevScore = beforeBundle.analysis.simulatedScore;

    const enquiry = await prisma.creditEnquiry.create({
      data: {
        userId: session.userId,
        lender: parsed.data.lender,
        enquiryType: parsed.data.enquiryType,
        amountRequested: parsed.data.amountRequested ?? null,
        enquiryDate: new Date(parsed.data.enquiryDate),
        status: parsed.data.status,
        notes: parsed.data.notes || null,
      },
    });

    const afterBundle = await getUserFinancialBundle(session.userId);
    const delta = afterBundle.analysis.simulatedScore - prevScore;
    await Promise.all([
      syncRecommendations(session.userId, afterBundle.analysis),
      ...(enquiry.status === "HARD"
        ? [recordHistorySnapshot(session.userId, afterBundle.analysis, `Hard enquiry: ${enquiry.lender}`, delta)]
        : []),
      logActivity(session.userId, {
        type: "ENQUIRY",
        title: `${enquiry.status === "HARD" ? "Hard" : "Soft"} enquiry: ${enquiry.lender}`,
        description: `Logged enquiry for ${enquiry.enquiryType.replace("_", " ").toLowerCase()}.`,
        meta: enquiry.status === "HARD" ? "Hard Enquiry" : "Soft Enquiry",
      }),
    ]);

    return NextResponse.json({ enquiry, analysis: afterBundle.analysis }, { status: 201 });
  } catch (err) {
    console.error("Create enquiry error:", err);
    return NextResponse.json({ error: "Failed to log enquiry" }, { status: 500 });
  }
}
