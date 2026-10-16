export const AUTH_COOKIE = "authToken";

export function hasAuthCookie(token: string | undefined | null): boolean {
  return Boolean(token);
}
