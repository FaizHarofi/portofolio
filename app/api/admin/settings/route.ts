import { requireAdmin } from "@/lib/admin-api";
import { revalidateSite } from "@/lib/revalidate";
import { readLocalSettings, writeLocalSettings } from "@/lib/server/local-settings";
import type { SiteSettingsKey } from "@/types/db.types";
import { type NextRequest, NextResponse } from "next/server";

const WRITABLE_KEYS: SiteSettingsKey[] = [
  "site_language",
  "person",
  "social",
  "home",
  "blog",
  "work",
  "gallery",
  "about",
  "about_flags",
  "media",
];

const WRITABLE_KEY_SET = new Set<string>(WRITABLE_KEYS);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function GET() {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  if (guard.mode === "local") {
    const filtered = Object.fromEntries(
      Object.entries(readLocalSettings()).filter(([key]) => WRITABLE_KEY_SET.has(key)),
    );
    return NextResponse.json({ settings: filtered });
  }

  const { data, error } = await guard.supabase
    .from("site_settings")
    .select("key, value")
    .in("key", WRITABLE_KEYS);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({
    settings: Object.fromEntries((data ?? []).map((row) => [row.key, row.value])),
  });
}

export async function PUT(request: NextRequest) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid-json" }, { status: 400 });
  }

  if (!isPlainObject(body) || !isPlainObject(body.settings)) {
    return NextResponse.json({ error: "invalid-payload" }, { status: 400 });
  }

  const entries = Object.entries(body.settings).filter(([key]) =>
    WRITABLE_KEYS.includes(key as SiteSettingsKey),
  );

  if (entries.length === 0) {
    return NextResponse.json({ error: "no-writable-keys" }, { status: 400 });
  }

  if (guard.mode === "local") {
    writeLocalSettings(Object.fromEntries(entries));
    revalidateSite();
    return NextResponse.json({ ok: true, keys: entries.map(([key]) => key) });
  }

  const { error } = await guard.supabase.from("site_settings").upsert(
    entries.map(([key, value]) => ({ key, value })),
    { onConflict: "key" },
  );

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  revalidateSite();
  return NextResponse.json({ ok: true, keys: entries.map(([key]) => key) });
}
