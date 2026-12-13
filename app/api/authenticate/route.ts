import { NextRequest, NextResponse } from "next/server";
import * as cookie from "cookie";
import {
  AUTH_COOKIE,
  SESSION_TTL_SECONDS,
  checkPassword,
  createAuthToken,
  getLocalPassword,
} from "@/lib/auth";
import {
  checkLoginRateLimit,
  clearLoginRateLimit,
  getClientIp,
  recordFailedLogin,
} from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  const clientIp = getClientIp(request);
  const limit = checkLoginRateLimit(clientIp);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        message: "Too many login attempts. Please try again later.",
        retryAfter: limit.retryAfterSeconds,
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON payload" }, { status: 400 });
  }

  const password =
    typeof body === "object" && body !== null && "password" in body
      ? (body as { password?: unknown }).password
      : undefined;

  const correctPassword = getLocalPassword();
  if (!correctPassword) {
    console.error("PAGE_ACCESS_PASSWORD environment variable is not set");
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }

  if (!checkPassword(typeof password === "string" ? password : "")) {
    recordFailedLogin(clientIp);
    return NextResponse.json({ message: "Incorrect password" }, { status: 401 });
  }

  clearLoginRateLimit(clientIp);

  const response = NextResponse.json({ success: true }, { status: 200 });

  response.headers.set(
    "Set-Cookie",
    cookie.serialize(AUTH_COOKIE, createAuthToken(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: SESSION_TTL_SECONDS,
      sameSite: "lax",
      path: "/",
    }),
  );

  return response;
}
