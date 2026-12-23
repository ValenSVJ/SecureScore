import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const SESSION_COOKIE = "surescore_session";

function getSecretKey() {
  const secret =
    process.env.AUTH_SECRET ||
    "surescore-dev-fallback-secret-change-in-production-only";
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(payload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function verifySessionToken(token) {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return payload;
  } catch {
    return null;
  }
}

export async function getSession(request) {
  let token;
  if (request?.cookies?.get) {
    token = request.cookies.get(SESSION_COOKIE)?.value;
  } else {
    try {
      const store = cookies();
      token = store.get(SESSION_COOKIE)?.value;
    } catch {
      return null;
    }
  }
  if (!token) return null;
  const payload = await verifySessionToken(token);
  if (!payload?.userId) return null;
  return {
    userId: payload.userId,
    email: payload.email,
    fullName: payload.fullName,
  };
}

export function setSessionCookie(response, token, request) {
  const proto = request?.headers?.get?.("x-forwarded-proto");
  const isHttps =
    proto === "https" ||
    Boolean(request?.url && request.url.startsWith("https://")) ||
    process.env.COOKIE_SECURE === "true";

  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
  return response;
}

export function clearSessionCookie(response) {
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}

export function unauthorizedResponse(message = "Authentication required") {
  return NextResponse.json({ error: message }, { status: 401 });
}

export async function requireAuth(request) {
  const session = await getSession(request);
  if (!session) {
    return { session: null, error: unauthorizedResponse() };
  }
  return { session, error: null };
}
