import { PostList } from "@/admin/components/PostList";
import { SetupNotice } from "@/admin/components/SetupNotice";
import { listAdminPosts } from "@/admin/queries";

export default async function AdminBlogPage() {
  try {
    const posts = await listAdminPosts("blog");
    return <PostList posts={posts} basePath="/admin/blog" titleKey="blog.title" />;
  } catch (error) {
    console.error("[admin/blog]", error);
    return <SetupNotice />;
  }
}
