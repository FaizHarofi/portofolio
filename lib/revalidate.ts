import { revalidatePath } from "next/cache";

export function revalidatePost(type: "blog" | "project", slug?: string) {
  const base = type === "project" ? "/project" : "/blog";

  revalidatePath(base);
  if (slug) revalidatePath(`${base}/${slug}`);
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
  revalidatePath("/api/rss");
}

export function revalidateSite() {
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
  revalidatePath("/api/rss");
}
