import { CopyButton } from '@/components/CopyButton';
import { ReadingProgress } from '@/components/ReadingProgress';
import { RichContent } from '@/components/RichContent';
import { TechIcon } from '@/components/TechIcon';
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
import { getTechIconLabel, parseTechList } from '@/utils/techIcons';
import { ArrowLeftIcon, ArrowUpRightIcon } from 'lucide-react';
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
  const project = await getPublishedPostBySlug('project', slug);
  if (!project) return {};

  const title = await getPageTitle(project.title);
  const url = `${baseURL}/project/${project.slug}`;
  const coverUrl = toAbsoluteUrl(project.coverImage);

  return {
    title,
    description: project.summary,
    alternates: {
      canonical: `/project/${project.slug}`,
    },
    openGraph: {
      title,
      description: project.summary,
      url,
      type: 'article',
      publishedTime: project.publishedAt ?? undefined,
      modifiedTime: project.updatedAt ?? undefined,
      ...(coverUrl ? { images: [{ url: coverUrl, alt: project.title }] } : {}),
    },
    twitter: {
      card: coverUrl ? 'summary_large_image' : 'summary',
      title,
      description: project.summary,
      ...(coverUrl ? { images: [coverUrl] } : {}),
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [project, person, language] = await Promise.all([
    getPublishedPostBySlug('project', slug),
    getPerson(),
    getSiteLanguage(),
  ]);

  if (!project) notFound();

  const t = copy[language] ?? copy.en;
  const coverUrl = toAbsoluteUrl(project.coverImage);
  const techs = Array.from(
    new Set(parseTechList(project.tag).map((raw) => getTechIconLabel(raw)))
  );
  const allImages = Array.from(
    new Set(
      [
        project.coverImage,
        ...(project.images ?? []).map((img) =>
          typeof img === 'string' ? img : img.src
        ),
      ].filter((v): v is string => Boolean(v))
    )
  );

  return (
    <>
      <JsonLd
        code={{
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: project.title,
          description: project.summary || undefined,
          image: coverUrl,
          datePublished: project.publishedAt ?? undefined,
          dateModified: project.updatedAt ?? project.publishedAt ?? undefined,
          url: `${baseURL}/project/${project.slug}`,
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
        <FloatingHeader title={project.title} />
        <article className="layout content-wrapper relative z-10 mb-24 space-y-8">
          <div className="space-y-4">
            <Link
              href="/project"
              className="inline-flex items-center gap-1.5 text-muted-foreground text-xs transition-colors hover:text-foreground"
            >
              <ArrowLeftIcon className="size-3.5" />
              <span>{t.navWork}</span>
            </Link>

            <div className="space-y-2">
              <h1 className="font-semibold text-2xl tracking-tight sm:text-3xl">
                {project.title}
              </h1>
              {project.summary && (
                <p className="text-muted-foreground text-base leading-relaxed">
                  {project.summary}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-3">
                {project.publishedAt && (
                  <span className="font-mono text-muted-foreground text-xs">
                    {formatDate(project.publishedAt, false)}
                  </span>
                )}
                {project.publishedAt && techs.length > 0 && (
                  <span className="text-muted-foreground/50 text-xs">·</span>
                )}
                {techs.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2.5">
                    {techs.map((tech) => (
                      <TechIcon key={tech} name={tech} size={20} label={tech} />
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                {project.link && (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1 rounded-full border border-border bg-foreground px-3 py-1 font-medium text-background text-xs transition-opacity hover:opacity-90"
                  >
                    <span>{t.viewProject}</span>
                    <ArrowUpRightIcon className="size-3.5" />
                  </a>
                )}
                <CopyButton label={t.copyLink} copiedLabel={t.linkCopied} />
              </div>
            </div>
          </div>

          {allImages.length > 0 && (
            <div className="space-y-3">
              {allImages.map((src, idx) => (
                <img
                  key={`${src}-${idx}`}
                  src={src}
                  alt={project.title}
                  className="w-full rounded-xl border border-border object-cover"
                />
              ))}
            </div>
          )}

          <RichContent body={project.body} />
        </article>
      </ScrollArea>
    </>
  );
}
