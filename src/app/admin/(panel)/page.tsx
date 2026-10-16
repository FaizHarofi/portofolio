import { DashboardView } from "@/admin/components/DashboardView";
import { SetupNotice } from "@/admin/components/SetupNotice";
import { buildPublicationTrend } from "@/admin/trends";
import { listLocalPosts } from "@/lib/server/local-posts";
import { createServiceClient } from "@/lib/supabase/service";
import { withSupabaseFallback } from "@/lib/supabase/status";
import type { PostRow } from "@/types/db.types";

type RecentPost = Pick<PostRow, "id" | "title" | "slug" | "status" | "type" | "updated_at">;
type PostListItem = RecentPost & Pick<PostRow, "published_at">;

function recentFrom(rows: PostListItem[]): RecentPost[] {
  return [...rows].sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1)).slice(0, 5);
}

function localDashboard() {
  const rows = listLocalPosts();

  return (
    <DashboardView
      stats={{
        posts: rows.filter((row) => row.type === "blog").length,
        published: rows.filter((row) => row.status === "published").length,
        drafts: rows.filter((row) => row.status === "draft").length,
        projects: rows.filter((row) => row.type === "project").length,
      }}
      recent={recentFrom(rows)}
      posts={rows}
      trend={buildPublicationTrend(rows)}
    />
  );
}

export default async function AdminDashboard() {
  try {
    return await withSupabaseFallback(async () => {
      const supabase = createServiceClient();

      const [posts, published, drafts, projects, postList] = await Promise.all([
        countPosts(supabase, "type", "blog"),
        countPosts(supabase, "status", "published"),
        countPosts(supabase, "status", "draft"),
        countPosts(supabase, "type", "project"),
        supabase
          .from("posts")
          .select("id, title, slug, status, type, published_at, updated_at")
          .order("updated_at", { ascending: false }),
      ]);

      if (postList.error) throw postList.error;

      const rows = (postList.data ?? []) as PostListItem[];

      return (
        <DashboardView
          stats={{ posts, published, drafts, projects }}
          recent={recentFrom(rows)}
          posts={rows}
          trend={buildPublicationTrend(rows)}
        />
      );
    }, localDashboard);
  } catch (error) {
    console.error("[dashboard]", error);
    return <SetupNotice />;
  }
}

async function countPosts(
  supabase: ReturnType<typeof createServiceClient>,
  column: "type" | "status",
  value: string,
) {
  const { count, error } = await supabase
    .from("posts")
    .select("id", { count: "exact", head: true })
    .eq(column, value);

  if (error) throw error;
  return count ?? 0;
}
