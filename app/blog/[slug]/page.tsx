import { CopyButton } from '@/components/CopyButton';
import { ReadingProgress } from '@/components/ReadingProgress';
import { RichContent } from '@/components/RichContent';
import { FloatingHeader } from '@/components/navigation/floating-header';
import { ScrollArea } from '@/components/scroll-area';
import Info from '@/features/home/components/info';
import { getPageTitle } from '@/lib/data/content';
import { getPublishedPostBySlug } from '@/lib/data/posts';
import { getSiteLanguage } from '@/lib/data/settings';
import { copy } from '@/resources/copy';
import { formatDate } from '@/utils/formatDate';
import { estimateReadingMinutes } from '@/utils/readingTime';
import { ArrowLeftIcon, ClockIcon } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next/types';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPostBySlug('blog', slug);
  if (!post) return {};
  return {
    title: await getPageTitle(post.title),
    description: post.summary,
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, language] = await Promise.all([
    getPublishedPostBySlug('blog', slug),
    getSiteLanguage(),
  ]);

  if (!post) notFound();

  const t = copy[language] ?? copy.en;
  const minutes = estimateReadingMinutes(post.body);

  return (
    <>
      <ReadingProgress />
      <Info show={['time', 'screen']} />
      <ScrollArea useScrollAreaId>
        <FloatingHeader title={post.title} />
        <article className="layout content-wrapper relative z-10 mb-24 space-y-8">
          <div className="space-y-4">
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-muted-foreground text-xs transition-colors hover:text-foreground"
            >
              <ArrowLeftIcon className="size-3.5" />
              <span>{t.navBlog}</span>
            </Link>

            <div className="space-y-2">
              <h1 className="font-semibold text-2xl tracking-tight sm:text-3xl">
                {post.title}
              </h1>
              {post.summary && (
                <p className="text-muted-foreground text-base leading-relaxed">
                  {post.summary}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2 font-mono text-muted-foreground text-xs">
                {post.publishedAt && (
                  <span>{formatDate(post.publishedAt, false)}</span>
                )}
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <ClockIcon className="size-3" />
                  {minutes} {t.minRead}
                </span>
                {post.tag && (
                  <>
                    <span>·</span>
                    <span className="text-foreground/80">{post.tag}</span>
                  </>
                )}
              </div>

              <CopyButton label={t.copyLink} copiedLabel={t.linkCopied} />
            </div>
          </div>

          {post.coverImage && (
            <img
              src={post.coverImage}
              alt={post.title}
              className="w-full rounded-xl border border-border object-cover"
            />
          )}

          <RichContent body={post.body} />
        </article>
      </ScrollArea>
    </>
  );
}
