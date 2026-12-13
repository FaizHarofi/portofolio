import { getPublishedPosts } from '@/lib/data/posts';
import { baseURL } from '@/resources';
import type { MetadataRoute } from 'next';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, posts] = await Promise.all([
    getPublishedPosts('project'),
    getPublishedPosts('blog'),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    '',
    '/about',
    '/project',
    '/blog',
    '/gallery',
  ].map((route) => ({
    url: `${baseURL}${route}`,
    lastModified: new Date().toISOString(),
  }));

  const projectRoutes: MetadataRoute.Sitemap = projects.map((p) => ({
    url: `${baseURL}/project/${p.slug}`,
    lastModified: p.updatedAt || p.publishedAt || new Date().toISOString(),
  }));

  const blogRoutes: MetadataRoute.Sitemap = posts.map((p) => ({
    url: `${baseURL}/blog/${p.slug}`,
    lastModified: p.updatedAt || p.publishedAt || new Date().toISOString(),
  }));

  return [...staticRoutes, ...projectRoutes, ...blogRoutes];
}
