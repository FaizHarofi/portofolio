import { CopyButton } from '@/components/CopyButton';
import { ReadingProgress } from '@/components/ReadingProgress';
import { RichContent } from '@/components/RichContent';
import { FloatingHeader } from '@/components/navigation/floating-header';
import { ScrollArea } from '@/components/scroll-area';
import Info from '@/features/home/components/info';
import { getFullName, getPageTitle, getPerson } from '@/lib/data/content';
import { getPublishedPostBySlug } from '@/lib/data/posts';
import { getSiteLanguage } from '@/lib/data/settings';
import { JsonLd } from '@/lib/seo/json-ld';
import { baseURL } from '@/resources';
import { copy } from '@/resources/copy';
import { formatDate } from '@/utils/formatDate';
import { estimateReadingMinutes } from '@/utils/readingTime';
import { ArrowLeftIcon, ClockIcon } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next/types';

export const dynamic = 'force-dynamic';

function toAbsoluteUrl(src: string | null | undefined): string | undefined {
  if (!src) return undefined;
  return /^https?:\/\//i.test(src) ? src : `${baseURL}${src.startsWith('/') ? src : `/${src}`}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPostBySlug('blog', slug);
  if (!post) return {};

  const title = await getPageTitle(post.title);
  const url = `${baseURL}/blog/${post.slug}`;
  const coverUrl = toAbsoluteUrl(post.coverImage);

  return {
    title,
    description: post.summary,
    alternates: {
      canonical: `/blog/${post.slug}`,
    },
    openGraph: {
      title,
      description: post.summary,
      url,
      type: 'article',
      publishedTime: post.publishedAt ?? undefined,
      modifiedTime: post.updatedAt ?? undefined,
      ...(coverUrl ? { images: [{ url: coverUrl, alt: post.title }] } : {}),
    },
    twitter: {
      card: coverUrl ? 'summary_large_image' : 'summary',
      title,
      description: post.summary,
      ...(coverUrl ? { images: [coverUrl] } : {}),
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, person, language] = await Promise.all([
    getPublishedPostBySlug('blog', slug),
    getPerson(),
    getSiteLanguage(),
  ]);

  if (!post) notFound();

  const t = copy[language] ?? copy.en;
  const minutes = estimateReadingMinutes(post.body);
  const coverUrl = toAbsoluteUrl(post.coverImage);

  return (
    <>
      <JsonLd
        code={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.summary || undefined,
          image: coverUrl,
          datePublished: post.publishedAt ?? undefined,
          dateModified: post.updatedAt ?? post.publishedAt ?? undefined,
          url: `${baseURL}/blog/${post.slug}`,
          author: {
            '@type': 'Person',
            name: getFullName(person),
            url: baseURL,
          },
        }}
      />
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
