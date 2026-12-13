import { createHmac, timingSafeEqual } from "node:crypto";

export { AUTH_COOKIE, hasAuthCookie } from "@/lib/auth-cookie";

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const SESSION_TTL_SECONDS = SESSION_TTL_MS / 1000;

export function getLocalPassword(): string {
  if (process.env.PAGE_ACCESS_PASSWORD) return process.env.PAGE_ACCESS_PASSWORD;
  return "admin123";
}

function equal(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function checkPassword(input: string): boolean {
  const expected = getLocalPassword();
  return expected.length > 0 && equal(expected, input);
}

export function createAuthToken(): string {
  const payload = JSON.stringify({ exp: Date.now() + SESSION_TTL_MS });
  const signature = createHmac("sha256", getLocalPassword()).update(payload).digest("hex");
  return `${Buffer.from(payload).toString("base64")}.${signature}`;
}

export function verifyAuthToken(token: string | undefined | null): boolean {
  if (!token) return false;

  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return false;

  const payload = Buffer.from(encoded, "base64").toString("utf8");
  const expected = createHmac("sha256", getLocalPassword()).update(payload).digest("hex");
  if (!equal(signature, expected)) return false;

  try {
    const { exp } = JSON.parse(payload) as { exp?: unknown };
    return typeof exp === "number" && exp > Date.now();
  } catch {
    return false;
  }
}
