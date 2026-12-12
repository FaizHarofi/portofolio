import { getPublishedPosts } from "@/lib/data/posts";
import { baseURL, routes as routesConfig } from "@/resources";

export default async function sitemap() {
  const blogs = (await getPublishedPosts("blog")).map((post) => ({
    url: `${baseURL}/blog/${post.slug}`,
    lastModified: post.publishedAt ?? post.updatedAt,
  }));

  const works = (await getPublishedPosts("project")).map((post) => ({
    url: `${baseURL}/project/${post.slug}`,
    lastModified: post.publishedAt ?? post.updatedAt,
  }));

  const activeRoutes = Object.keys(routesConfig).filter(
    (route) => route !== "/admin" && routesConfig[route as keyof typeof routesConfig],
  );

  const routes = activeRoutes.map((route) => ({
    url: `${baseURL}${route !== "/" ? route : ""}`,
    lastModified: new Date().toISOString().split("T")[0],
  }));

  return [...routes, ...blogs, ...works];
}
