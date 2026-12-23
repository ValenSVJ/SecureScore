import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

const SESSION_COOKIE = "surescore_session";
const PROTECTED_PREFIXES = [
  "/dashboard",
  "/analysis",
  "/accounts",
  "/payments",
  "/improvement",
  "/simulator",
  "/reports",
  "/settings",
];

function getSecretKey() {
  const secret =
    process.env.AUTH_SECRET ||
    "surescore-dev-fallback-secret-change-in-production-only";
  return new TextEncoder().encode(secret);
}

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  const isAuthPage = pathname === "/login" || pathname === "/register";

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  let valid = false;

  if (token) {
    try {
      await jwtVerify(token, getSecretKey());
      valid = true;
    } catch {
      valid = false;
    }
  }

  if (isProtected && !valid) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthPage && valid) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/analysis/:path*",
    "/accounts/:path*",
    "/payments/:path*",
    "/improvement/:path*",
    "/simulator/:path*",
    "/reports/:path*",
    "/settings/:path*",
    "/login",
    "/register",
  ],
};
