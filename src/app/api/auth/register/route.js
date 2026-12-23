import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { createSessionToken, setSessionCookie } from "@/lib/auth";
import { registerSchema } from "@/lib/validators";
import { seedDemoDataForUser } from "@/lib/demoSeed";
import { getUserFinancialBundle, syncRecommendations } from "@/lib/creditService";

export async function POST(request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || "Invalid input";
      return NextResponse.json(
        { error: firstError, issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const { fullName, email, password, populateDemo } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        fullName,
        email,
        passwordHash,
        profile: {
          create: {
            theme: "dark",
            monthlyIncome: 85000,
            creditGoalScore: 780,
            demoPopulated: Boolean(populateDemo),
          },
        },
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        createdAt: true,
      },
    });

    if (populateDemo) {
      await seedDemoDataForUser(prisma, user.id);
      const bundle = await getUserFinancialBundle(user.id);
      await syncRecommendations(user.id, bundle.analysis);
    } else {
      await prisma.activityLog.create({
        data: {
          userId: user.id,
          type: "PROFILE",
          title: "Welcome to SureScore",
          description: "Your account is ready. Add your credit cards or loans to start tracking.",
          meta: "Account Created",
        },
      });
    }

    const token = await createSessionToken({
      userId: user.id,
      email: user.email,
      fullName: user.fullName,
    });

    const response = NextResponse.json({ user }, { status: 201 });
    return setSessionCookie(response, token, request);
  } catch (err) {
    console.error("Register error:", err?.message);
    return NextResponse.json(
      { error: "Unable to register account. Please try again." },
      { status: 500 }
    );
  }
}
