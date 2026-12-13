import {
  type DashboardOverview,
  type DashboardStats,
  DashboardView,
} from "@/admin/components/DashboardView";
import { SetupNotice } from "@/admin/components/SetupNotice";
import { buildPublicationTrend } from "@/admin/trends";
import { getAbout, getGallery, getSocial } from "@/lib/data/content";
import { listLocalPosts } from "@/lib/server/local-posts";
import { isSupabaseEnabled } from "@/lib/supabase/config";
import { createServiceClient } from "@/lib/supabase/service";
import { querySupabaseStrict } from "@/lib/supabase/status";
import type { PostRow } from "@/types/db.types";

type RecentPost = Pick<PostRow, "id" | "title" | "slug" | "status" | "type" | "updated_at">;
type PostListItem = RecentPost & Pick<PostRow, "published_at">;

function recentFrom(rows: PostListItem[]): RecentPost[] {
  return [...rows].sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1)).slice(0, 5);
}

function statsFrom(rows: PostListItem[]): DashboardStats {
  let posts = 0;
  let blogPublished = 0;
  let projects = 0;
  let projectPublished = 0;
  let published = 0;
  let drafts = 0;

  for (const row of rows) {
    if (row.type === "project") {
      projects++;
      if (row.status === "published") projectPublished++;
    } else {
      posts++;
      if (row.status === "published") blogPublished++;
    }

    if (row.status === "published") published++;
    else drafts++;
  }

  return { posts, blogPublished, projects, projectPublished, published, drafts };
}

async function loadOverview(): Promise<DashboardOverview> {
  const [gallery, about, social] = await Promise.all([getGallery(), getAbout(), getSocial()]);

  const galleryCount = gallery.images.filter((item) => !item.hidden).length;
  const aboutSections = [
    about.intro.display,
    about.work.display && about.work.experiences.length > 0,
    about.studies.display && about.studies.institutions.length > 0,
    Boolean(about.achievements?.display && about.achievements.items.length > 0),
    about.technical.display && about.technical.skills.length > 0,
  ].filter(Boolean).length;
  const socialCount = social.filter((item) => item.essential && item.link).length;

  return { galleryCount, aboutSections, socialCount };
}

async function localDashboard() {
  const [rows, overview] = await Promise.all([Promise.resolve(listLocalPosts()), loadOverview()]);

  return (
    <DashboardView
      stats={statsFrom(rows)}
      overview={overview}
      recent={recentFrom(rows)}
      posts={rows}
      trend={buildPublicationTrend(rows)}
    />
  );
}

export default async function AdminDashboard() {
  if (!isSupabaseEnabled) {
    return localDashboard();
  }

  try {
    return await querySupabaseStrict(async () => {
      const supabase = createServiceClient();

      const [postList, overview] = await Promise.all([
        supabase
          .from("posts")
          .select("id, title, slug, status, type, published_at, updated_at")
          .order("updated_at", { ascending: false }),
        loadOverview(),
      ]);

      if (postList.error) throw postList.error;

      const rows = (postList.data ?? []) as PostListItem[];

      return (
        <DashboardView
          stats={statsFrom(rows)}
          overview={overview}
          recent={recentFrom(rows)}
          posts={rows}
          trend={buildPublicationTrend(rows)}
        />
      );
    });
  } catch (error) {
    console.error("[dashboard]", error);
    return <SetupNotice />;
  }
}
