import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { AUTH_COOKIE, verifyAuthToken } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/service";
import { getSupabaseStatus } from "@/lib/supabase/status";
import type { PostRow, PostStatus, PostType } from "@/types/db.types";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export interface PostPayload {
  type: PostType;
  slug: string;
  title: string;
  subtitle?: string | null;
  summary?: string | null;
  tag?: string | null;
  cover_image?: string | null;
  status: PostStatus;
  content?: Record<string, unknown> | null;
  content_html?: string | null;
  images?: PostRow["images"];
  team?: PostRow["team"];
  link?: string | null;
  published_at?: string | null;
}

export function sanitizePostPayload(input: Partial<PostPayload>): Partial<PostPayload> {
  const payload: Partial<PostPayload> = {};

  if (typeof input.type === "string") {
    payload.type = input.type === "project" ? "project" : "blog";
  }
  if (typeof input.slug === "string") payload.slug = input.slug.trim().toLowerCase();
  if (typeof input.title === "string") payload.title = input.title.trim();
  if (typeof input.subtitle === "string") payload.subtitle = input.subtitle.trim() || null;
  if (typeof input.summary === "string") payload.summary = input.summary.trim() || null;
  if (typeof input.tag === "string") payload.tag = input.tag.trim() || null;
  if (typeof input.cover_image === "string") payload.cover_image = input.cover_image.trim() || null;
  if (typeof input.status === "string")
    payload.status = input.status === "published" ? "published" : "draft";
  if (input.content && typeof input.content === "object") payload.content = input.content;
  if (typeof input.content_html === "string") payload.content_html = input.content_html;
  if (Array.isArray(input.images)) payload.images = input.images;
  if (Array.isArray(input.team)) payload.team = input.team;
  if (typeof input.link === "string") payload.link = input.link.trim() || null;
  if (typeof input.published_at === "string")
    payload.published_at = input.published_at.trim() || null;

  if (payload.status === "published" && !payload.published_at) {
    payload.published_at = new Date().toISOString().slice(0, 10);
  }

  return payload;
}

export function validatePostPayload(payload: Partial<PostPayload>): string | null {
  if (!payload.slug || !SLUG_PATTERN.test(payload.slug)) return "invalid-slug";
  if (!payload.title) return "invalid-title";
  if (payload.type !== "blog" && payload.type !== "project") return "invalid-type";
  return null;
}

export type AdminGuard =
  | { error: NextResponse; mode?: never; supabase?: never }
  | { error?: never; mode: "supabase"; supabase: Supabase }
  | { error?: never; mode: "local"; supabase?: undefined };

type Supabase = ReturnType<typeof createServiceClient>;

export async function requireAdmin(): Promise<AdminGuard> {
  const cookieStore = await cookies();

  if (!verifyAuthToken(cookieStore.get(AUTH_COOKIE)?.value)) {
    return { error: NextResponse.json({ error: "unauthorized" }, { status: 401 }) };
  }

  const status = await getSupabaseStatus();
  if (!status.usable) return { mode: "local" };

  return { mode: "supabase", supabase: createServiceClient() };
}
