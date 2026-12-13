import { createHmac, timingSafeEqual } from "node:crypto";

export { AUTH_COOKIE, hasAuthCookie } from "@/lib/auth-cookie";

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const SESSION_TTL_SECONDS = SESSION_TTL_MS / 1000;

export function getLocalPassword(): string {
  const configured = process.env.PAGE_ACCESS_PASSWORD?.trim();
  if (configured) return configured;
  if (process.env.NODE_ENV === "production") return "";
  return "admin123";
}

function getSigningKey(): Buffer | null {
  const password = getLocalPassword();
  if (!password) return null;
  const secret = process.env.AUTH_SECRET?.trim() || password;
  return createHmac("sha256", secret).update("portofolio:session:v1").digest();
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
  const key = getSigningKey();
  if (!key) {
    throw new Error("PAGE_ACCESS_PASSWORD must be configured in production");
  }
  const payload = JSON.stringify({ exp: Date.now() + SESSION_TTL_MS });
  const signature = createHmac("sha256", key).update(payload).digest("hex");
  return `${Buffer.from(payload).toString("base64")}.${signature}`;
}

export function verifyAuthToken(token: string | undefined | null): boolean {
  if (!token) return false;

  const key = getSigningKey();
  if (!key) return false;

  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [encoded, signature] = parts;
  if (!encoded || !signature) return false;

  let payload: string;
  try {
    payload = Buffer.from(encoded, "base64").toString("utf8");
  } catch {
    return false;
  }

  const expected = createHmac("sha256", key).update(payload).digest("hex");
  if (!equal(signature, expected)) return false;

  try {
    const { exp } = JSON.parse(payload) as { exp?: unknown };
    return typeof exp === "number" && exp > Date.now();
  } catch {
    return false;
  }
}
