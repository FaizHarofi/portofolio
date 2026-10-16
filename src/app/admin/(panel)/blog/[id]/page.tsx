import { PostEditor } from "@/admin/components/PostEditor";
import { SetupNotice } from "@/admin/components/SetupNotice";
import { getAdminPost } from "@/admin/queries";
import { notFound } from "next/navigation";

export default async function EditBlogPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let post = null;
  try {
    post = await getAdminPost(id);
  } catch (error) {
    console.error("[admin/blog/edit]", error);
    return <SetupNotice />;
  }

  if (!post || post.type !== "blog") notFound();

  return <PostEditor type="blog" initial={post} />;
}
