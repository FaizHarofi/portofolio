import { NextRequest, NextResponse } from "next/server";
import * as cookie from "cookie";
import {
  AUTH_COOKIE,
  SESSION_TTL_SECONDS,
  checkPassword,
  createAuthToken,
  getLocalPassword,
} from "@/lib/auth";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { password } = body;
  const correctPassword = getLocalPassword();

  if (!correctPassword) {
    console.error("PAGE_ACCESS_PASSWORD environment variable is not set");
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }

  if (!checkPassword(typeof password === "string" ? password : "")) {
    return NextResponse.json({ message: "Incorrect password" }, { status: 401 });
  }

  const response = NextResponse.json({ success: true }, { status: 200 });

  response.headers.set(
    "Set-Cookie",
    cookie.serialize(AUTH_COOKIE, createAuthToken(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: SESSION_TTL_SECONDS,
      sameSite: "strict",
      path: "/",
    }),
  );

  return response;
}
