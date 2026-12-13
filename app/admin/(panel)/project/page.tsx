import { PostList } from "@/admin/components/PostList";
import { SetupNotice } from "@/admin/components/SetupNotice";
import { listAdminPosts } from "@/admin/queries";

export default async function AdminWorkPage() {
  try {
    const posts = await listAdminPosts("project");
    return <PostList posts={posts} basePath="/admin/project" titleKey="projects.title" />;
  } catch (error) {
    console.error("[admin/project]", error);
    return <SetupNotice />;
  }
}
