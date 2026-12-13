import { FloatingHeader } from '@/components/navigation/floating-header';
import { PostsFilterable } from '@/components/portfolio/PostsFilterable';
import { ScrollArea } from '@/components/scroll-area';
import Info from '@/features/home/components/info';
import { getBlog, getPageTitle } from '@/lib/data/content';
import { getPublishedPosts } from '@/lib/data/posts';
import { getSiteLanguage } from '@/lib/data/settings';
import { baseURL } from '@/resources';
import { copy } from '@/resources/copy';
import { BookOpenIcon } from 'lucide-react';
import type { Metadata } from 'next/types';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const [blog, language] = await Promise.all([getBlog(), getSiteLanguage()]);
  const title = await getPageTitle(copy[language].navBlog);
  return {
    title,
    description: blog.description,
    alternates: {
      canonical: '/blog',
    },
    openGraph: {
      title,
      description: blog.description,
      url: `${baseURL}/blog`,
      type: 'website',
    },
  };
}

export default async function BlogPage() {
  const [posts, language] = await Promise.all([
    getPublishedPosts('blog'),
    getSiteLanguage(),
  ]);
  const t = copy[language] ?? copy.en;

  return (
    <>
      <Info show={['time', 'screen']} />
      <ScrollArea useScrollAreaId>
        <FloatingHeader title={t.navBlog} />
        {posts.length === 0 ? (
          <div
            data-empty-state
            className="flex min-h-[calc(100dvh-3rem)] w-full flex-col items-center justify-center px-6 text-center lg:min-h-dvh lg:pb-16"
          >
            <div data-page-enter className="flex flex-col items-center gap-3">
              <div className="flex size-12 items-center justify-center rounded-2xl border border-border bg-muted/50 text-muted-foreground">
                <BookOpenIcon className="size-5" />
              </div>
              <p className="font-medium text-base text-foreground">
                {t.emptyBlog}
              </p>
              <p className="max-w-sm text-muted-foreground text-sm">
                {t.emptyBlogHint}
              </p>
            </div>
          </div>
        ) : (
          <div className="layout content-wrapper relative z-10 mb-24">
            <div className="space-y-8">
              <header className="space-y-1">
                <h1 className="font-semibold text-2xl tracking-tight sm:text-3xl">
                  {t.navBlog}
                </h1>
              </header>
              <PostsFilterable
                posts={posts}
                allLabel={t.filterAll}
                minReadLabel={t.minRead}
              />
            </div>
          </div>
        )}
      </ScrollArea>
    </>
  );
}
