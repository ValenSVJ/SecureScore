import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function DELETE(request, { params }) {
  const { session, error } = await requireAuth(request);
  if (error) return error;

  const existing = await prisma.creditEnquiry.findFirst({
    where: { id: params.id, userId: session.userId },
  });
  if (!existing) {
    return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
  }

  await prisma.creditEnquiry.delete({ where: { id: existing.id } });
  return NextResponse.json({ deleted: true });
}
