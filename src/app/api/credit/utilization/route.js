import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { calculateCreditUtilization } from "@/lib/creditEngine";

export async function GET(request) {
  const { session, error } = await requireAuth(request);
  if (error) return error;

  const accounts = await prisma.creditAccount.findMany({
    where: { userId: session.userId },
  });

  const utilization = calculateCreditUtilization(accounts);
  return NextResponse.json({ utilization });
}
