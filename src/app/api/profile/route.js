import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { profileSchema } from "@/lib/validators";
import { logActivity } from "@/lib/creditService";

export async function GET(request) {
  const { session, error } = await requireAuth(request);
  if (error) return error;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      fullName: true,
      email: true,
      createdAt: true,
      profile: true,
    },
  });

  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
  return NextResponse.json({ user });
}

export async function PUT(request) {
  const { session, error } = await requireAuth(request);
  if (error) return error;

  try {
    const body = await request.json();
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile details" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    if (d.fullName) {
      await prisma.user.update({
        where: { id: session.userId },
        data: { fullName: d.fullName },
      });
    }

    const profile = await prisma.userProfile.upsert({
      where: { userId: session.userId },
      update: {
        ...(d.phone !== undefined ? { phone: d.phone } : {}),
        ...(d.city !== undefined ? { city: d.city } : {}),
        ...(d.panMasked !== undefined ? { panMasked: d.panMasked } : {}),
        ...(d.monthlyIncome !== undefined ? { monthlyIncome: d.monthlyIncome } : {}),
        ...(d.theme !== undefined ? { theme: d.theme } : {}),
        ...(d.creditGoalScore !== undefined ? { creditGoalScore: d.creditGoalScore } : {}),
        ...(d.notificationsEnabled !== undefined ? { notificationsEnabled: d.notificationsEnabled } : {}),
      },
      create: {
        userId: session.userId,
        phone: d.phone ?? null,
        city: d.city ?? null,
        panMasked: d.panMasked ?? null,
        monthlyIncome: d.monthlyIncome ?? 85000,
        theme: d.theme ?? "dark",
        creditGoalScore: d.creditGoalScore ?? 780,
        notificationsEnabled: d.notificationsEnabled ?? true,
      },
    });

    await logActivity(session.userId, {
      type: "PROFILE",
      title: "Profile settings updated",
      description: "Your SureScore preferences were saved.",
      meta: "Settings",
    });

    return NextResponse.json({ profile });
  } catch (err) {
    console.error("Update profile error:", err);
    return NextResponse.json({ error: "Failed to save settings" }, { status: 500 });
  }
}
