export const RECENT_WINDOW_OPTIONS = [7, 30, 90, 180, 365, 0] as const;

export type RecentWindowDays = (typeof RECENT_WINDOW_OPTIONS)[number];

export const DEFAULT_RECENT_WINDOW_DAYS: RecentWindowDays = 7;

export function normalizeRecentWindowDays(value: unknown): RecentWindowDays {
  const num = Number(value);
  return (RECENT_WINDOW_OPTIONS as readonly number[]).includes(num)
    ? (num as RecentWindowDays)
    : DEFAULT_RECENT_WINDOW_DAYS;
}

/**
 * Parse YYYY-MM-DD, YYYY-MM, or ISO timestamp into an epoch ms value.
 * Date-only strings are anchored to the end of that day in UTC so items
 * dated today or exactly `windowDays` ago stay included across time zones.
 */
function parseDateMs(value: string | null | undefined): number | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  const fullDate = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (fullDate) {
    const [, y, m, d] = fullDate.map(Number);
    return Date.UTC(y, m - 1, d, 23, 59, 59, 999);
  }

  const monthOnly = /^(\d{4})-(\d{2})$/.exec(trimmed);
  if (monthOnly) {
    const [, y, m] = monthOnly.map(Number);
    return Date.UTC(y, m, 0, 23, 59, 59, 999);
  }

  const parsed = Date.parse(trimmed);
  return Number.isNaN(parsed) ? null : parsed;
}

export function isWithinRecentWindow(
  dateValue: string | null | undefined,
  windowDays: RecentWindowDays,
  nowMs: number = Date.now(),
): boolean {
  if (windowDays === 0) return true;
  const itemMs = parseDateMs(dateValue);
  if (itemMs === null) return false;
  const cutoffMs = nowMs - windowDays * 24 * 60 * 60 * 1000;
  return itemMs >= cutoffMs;
}
