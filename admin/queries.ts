import { withSupabaseFallback } from "@/lib/supabase/status";
import { createServiceClient } from "@/lib/supabase/service";
import { readLocalSettings } from "@/lib/server/local-settings";
import { getLocalPost, listLocalPosts } from "@/lib/server/local-posts";
import type { PostRow, PostType, SiteSettingsKey } from "@/types/db.types";

export type AdminPostListItem = Pick<
  PostRow,
  "id" | "slug" | "title" | "status" | "type" | "published_at" | "updated_at"
>;

function toListItem(row: PostRow): AdminPostListItem {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    status: row.status,
    type: row.type,
    published_at: row.published_at,
    updated_at: row.updated_at,
  };
}

function localList(type: PostType): AdminPostListItem[] {
  return listLocalPosts(type)
    .map(toListItem)
    .sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1));
}

export async function listAdminPosts(type: PostType): Promise<AdminPostListItem[]> {
  return withSupabaseFallback(
    async () => {
      const { data, error } = await createServiceClient()
        .from("posts")
        .select("id, slug, title, status, type, published_at, updated_at")
        .eq("type", type)
        .order("updated_at", { ascending: false });

      if (error) throw error;
      return (data ?? []) as AdminPostListItem[];
    },
    () => localList(type),
  );
}

export async function getAdminPost(id: string): Promise<PostRow | null> {
  return withSupabaseFallback(
    async () => {
      const { data, error } = await createServiceClient()
        .from("posts")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error) throw error;
      return (data as PostRow | null) ?? null;
    },
    () => getLocalPost(id),
  );
}

export async function getAdminSettings(): Promise<Partial<Record<SiteSettingsKey, unknown>>> {
  return withSupabaseFallback(
    async () => {
      const { data, error } = await createServiceClient()
        .from("site_settings")
        .select("key, value");

      if (error) throw error;
      return Object.fromEntries((data ?? []).map((row) => [row.key, row.value]));
    },
    () => readLocalSettings() as Partial<Record<SiteSettingsKey, unknown>>,
  );
}
