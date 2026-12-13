import type { PostRow } from "@/types/db.types";

export interface TrendPoint {
  date: string;
  published: number;
}

export interface PublicationTrend {
  data: TrendPoint[];
}

const WINDOW_MONTHS = 6;

function monthKeyOf(value: string | null | undefined): string | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})/.exec(value);
  return match ? `${match[1]}-${match[2]}` : null;
}

function shiftMonth(key: string, delta: number): string {
  const [year, month] = key.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1 + delta, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

/**
 * Hitung jumlah tulisan terbit per bulan untuk 6 bulan terakhir. Kalau semua
 * tulisan terbit lebih tua dari jendela itu, jendelanya digeser supaya
 * mengakhiri di bulan terakhir yang benar-benar ada tulisan.
 */
export function buildPublicationTrend(
  rows: Pick<PostRow, "published_at" | "updated_at" | "status">[],
): PublicationTrend {
  const counts = new Map<string, number>();
  let latest = "";

  for (const row of rows) {
    if (row.status !== "published") continue;
    const key = monthKeyOf(row.published_at ?? row.updated_at);
    if (!key) continue;
    counts.set(key, (counts.get(key) ?? 0) + 1);
    if (key > latest) latest = key;
  }

  if (counts.size === 0) return { data: [] };

  const current = monthKeyOf(new Date().toISOString()) ?? "";
  const windowStart = shiftMonth(current, -(WINDOW_MONTHS - 1));
  const anchor = latest && latest < windowStart ? latest : current;

  const data: TrendPoint[] = [];
  for (let index = WINDOW_MONTHS - 1; index >= 0; index--) {
    const key = shiftMonth(anchor, -index);
    data.push({ date: `${key}-01`, published: counts.get(key) ?? 0 });
  }

  return { data };
}
