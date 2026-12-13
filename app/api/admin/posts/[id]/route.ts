import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin, sanitizePostPayload } from "@/lib/admin-api";
import { revalidatePost } from "@/lib/revalidate";
import { deleteLocalPost, getLocalPost, updateLocalPost } from "@/lib/server/local-posts";
import type { PostRow } from "@/types/db.types";

interface RouteContext {
  params: Promise<{ id: string }>;
}

type Existing = Pick<PostRow, "slug" | "type">;

function errorStatus(message: string) {
  return message === "duplicate-slug" ? 400 : 500;
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  const { id } = await params;
  let existing: Existing | null;

  if (guard.mode === "local") {
    const row = getLocalPost(id);
    existing = row ? { slug: row.slug, type: row.type } : null;
  } else {
    const { data } = await guard.supabase
      .from("posts")
      .select("slug, type")
      .eq("id", id)
      .maybeSingle<Existing>();
    existing = data ?? null;
  }

  if (!existing) return NextResponse.json({ error: "not-found" }, { status: 404 });

  let input: Record<string, unknown>;
  try {
    input = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "invalid-json" }, { status: 400 });
  }

  const payload = sanitizePostPayload(input as object);
  delete payload.type;

  if (guard.mode === "local") {
    let updated: PostRow | null;
    try {
      updated = updateLocalPost(id, payload);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return NextResponse.json({ error: message }, { status: errorStatus(message) });
    }
    if (!updated) return NextResponse.json({ error: "not-found" }, { status: 404 });

    revalidatePost(existing.type, existing.slug);
    if (updated.slug !== existing.slug) revalidatePost(existing.type, updated.slug);

    return NextResponse.json({ post: updated });
  }

  const { data, error } = await guard.supabase
    .from("posts")
    .update(payload)
    .eq("id", id)
    .select("id, slug, type, status, published_at")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  revalidatePost(existing.type, existing.slug);
  if (data.slug !== existing.slug) revalidatePost(existing.type, data.slug);

  return NextResponse.json({ post: data });
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  const { id } = await params;
  let existing: Existing | null;

  if (guard.mode === "local") {
    const row = getLocalPost(id);
    existing = row ? { slug: row.slug, type: row.type } : null;
  } else {
    const { data } = await guard.supabase
      .from("posts")
      .select("slug, type")
      .eq("id", id)
      .maybeSingle<Existing>();
    existing = data ?? null;
  }

  if (!existing) return NextResponse.json({ error: "not-found" }, { status: 404 });

  if (guard.mode === "local") {
    if (!deleteLocalPost(id)) {
      return NextResponse.json({ error: "not-found" }, { status: 404 });
    }
    revalidatePost(existing.type, existing.slug);
    return NextResponse.json({ ok: true });
  }

  const { error } = await guard.supabase.from("posts").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  revalidatePost(existing.type, existing.slug);

  return NextResponse.json({ ok: true });
}
