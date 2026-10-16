import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin, sanitizePostPayload, validatePostPayload } from "@/lib/admin-api";
import { revalidatePost } from "@/lib/revalidate";
import { insertLocalPost } from "@/lib/server/local-posts";
import type { PostType } from "@/types/db.types";

function errorStatus(message: string) {
  return message === "duplicate-slug" ? 400 : 500;
}

export async function POST(request: NextRequest) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  let input: Record<string, unknown>;
  try {
    input = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "invalid-json" }, { status: 400 });
  }

  const payload = sanitizePostPayload({
    ...(input as object),
    type: (input.type as PostType) ?? "blog",
  });
  const validation = validatePostPayload(payload);
  if (validation) return NextResponse.json({ error: validation }, { status: 400 });

  if (guard.mode === "local") {
    try {
      const post = insertLocalPost(payload);
      revalidatePost(payload.type as PostType, payload.slug);
      return NextResponse.json({ post }, { status: 201 });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return NextResponse.json({ error: message }, { status: errorStatus(message) });
    }
  }

  const { data, error } = await guard.supabase
    .from("posts")
    .insert({ ...payload })
    .select("id, slug, type, status")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  revalidatePost(payload.type as PostType, payload.slug);

  return NextResponse.json({ post: data }, { status: 201 });
}
