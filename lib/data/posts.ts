import { readLocalPosts } from "@/lib/server/local-posts";
import { getServiceClient } from "@/lib/supabase/service";
import { withSupabaseFallback } from "@/lib/supabase/status";
import {
  type Post,
  type PostBody,
  type PostRow,
  type PostType,
  isMdxContent,
} from "@/types/db.types";
import { cache } from "react";

export type { Post, PostBody };

function fromRow(row: PostRow): Post {
  return {
    id: row.id,
    slug: row.slug,
    type: row.type,
    title: row.title,
    subtitle: row.subtitle,
    summary: row.summary ?? "",
    tag: row.tag,
    coverImage: row.cover_image,
    publishedAt: row.published_at,
    updatedAt: row.updated_at,
    images: row.images ?? [],
    team: row.team ?? [],
    link: row.link,
    body: isMdxContent(row.content)
      ? { kind: "mdx", source: row.content.source }
      : { kind: "html", html: row.content_html ?? "" },
  };
}

function sortByDate(a: Post, b: Post) {
  return (
    new Date(b.publishedAt ?? b.updatedAt).getTime() -
    new Date(a.publishedAt ?? a.updatedAt).getTime()
  );
}

function publishedRows(rows: PostRow[], type: PostType): Post[] {
  return rows
    .filter((row) => row.type === type && row.status === "published")
    .map(fromRow)
    .sort(sortByDate);
}

function localPublished(type: PostType): Post[] {
  const local = readLocalPosts();
  if (!local) return [];
  return publishedRows(local, type);
}

export const getPublishedPosts = cache(
  async (type: PostType): Promise<Post[]> =>
    withSupabaseFallback(
      async () => {
        const supabase = getServiceClient();
        if (!supabase) return localPublished(type);

        const { data, error } = await supabase
          .from("posts")
          .select("*")
          .eq("type", type)
          .eq("status", "published")
          .order("published_at", { ascending: false });

        if (error) throw error;
        return ((data ?? []) as PostRow[]).map(fromRow).sort(sortByDate);
      },
      () => localPublished(type),
    ),
);

export const getPublishedPostSlugs = cache(async (type: PostType): Promise<string[]> => {
  const posts = await getPublishedPosts(type);
  return posts.map((post) => post.slug);
});

export const getPublishedPostBySlug = cache(
  async (type: PostType, slug: string): Promise<Post | null> =>
    withSupabaseFallback(
      async () => {
        const supabase = getServiceClient();
        if (!supabase) return (await getPublishedPosts(type)).find((p) => p.slug === slug) ?? null;

        const { data, error } = await supabase
          .from("posts")
          .select("*")
          .eq("type", type)
          .eq("slug", slug)
          .eq("status", "published")
          .maybeSingle();

        if (error) throw error;
        if (!data) return null;

        return fromRow(data as PostRow);
      },
      async () => (await getPublishedPosts(type)).find((post) => post.slug === slug) ?? null,
    ),
);
