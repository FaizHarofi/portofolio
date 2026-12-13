import { FloatingHeader } from '@/components/navigation/floating-header';
import { ProfileImage } from '@/components/profile-image';
import { ScrollArea } from '@/components/scroll-area';
import { GitHubContribution } from '@/features/home/components/github-contribution';
import { HomeProjects } from '@/features/home/components/home-projects';
import Info from '@/features/home/components/info';
import { extractGitHubUsername } from '@/features/home/data/graph';
import { resolveAvatarUrl } from '@/lib/avatar';
import {
  getAbout,
  getFullName,
  getHome,
  getPerson,
  getSocial,
} from '@/lib/data/content';
import { getPublishedPosts } from '@/lib/data/posts';
import { getSiteLanguage } from '@/lib/data/settings';
import { JsonLd } from '@/lib/seo/json-ld';
import { baseURL } from '@/resources';
import { copy } from '@/resources/copy';
import { formatDate } from '@/utils/formatDate';
import { reactNodeToText } from '@/utils/reactNodeToText';
import { estimateReadingMinutes } from '@/utils/readingTime';
import {
  isWithinRecentWindow,
  normalizeRecentWindowDays,
} from '@/utils/recentWindow';
import { FlipSentences } from '@repo/design-system/components/ui/flip-sentences';
import {
  Panel,
  PanelHeader,
  PanelTitle,
  PanelTitleSup,
} from '@repo/design-system/components/ui/panel';
import { ArrowUpRightIcon, AwardIcon, ClockIcon } from 'lucide-react';
import Link from 'next/link';
import type { Metadata } from 'next/types';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const [person, home, socials] = await Promise.all([
    getPerson(),
    getHome(),
    getSocial(),
  ]);
  const fullName = getFullName(person);
  const displayName = person.name?.trim() || fullName;
  const title = `${displayName} — MyPortofolio`;
  const avatarUrl = resolveAvatarUrl(person.avatar, socials);

  return {
    title,
    description: home.description,
    alternates: {
      canonical: '/',
    },
    openGraph: {
      title,
      description: home.description,
      url: baseURL,
      type: 'website',
      ...(avatarUrl ? { images: [{ url: avatarUrl, alt: fullName }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: home.description,
      ...(avatarUrl ? { images: [avatarUrl] } : {}),
    },
  };
}

export default async function HomePage() {
  const [
    person,
    home,
    about,
    socials,
    allProjects,
    allPosts,
    language,
  ] = await Promise.all([
    getPerson(),
    getHome(),
    getAbout(),
    getSocial(),
    getPublishedPosts('project'),
    getPublishedPosts('blog'),
    getSiteLanguage(),
  ]);

  const fullName = getFullName(person);
  const displayName = person.name?.trim() || fullName;

  const t = copy[language] ?? copy.en;
  const windowDays = normalizeRecentWindowDays(home.recentWindowDays);
  const nowMs = Date.now();

  const recentProjects = allProjects.filter((p) =>
    isWithinRecentWindow(p.publishedAt ?? p.updatedAt, windowDays, nowMs)
  );
  const recentPosts = allPosts.filter((p) =>
    isWithinRecentWindow(p.publishedAt ?? p.updatedAt, windowDays, nowMs)
  );
  const recentAchievements = (about.achievements?.display !== false
    ? about.achievements?.items ?? []
    : []
  ).filter((item) => {
    const hasContent = Boolean(
      item.title?.trim() || (item.items ?? []).some((sub) => sub.title?.trim())
    );
    if (!hasContent) return false;
    if (isWithinRecentWindow(item.date, windowDays, nowMs)) return true;
    return (item.items ?? []).some((sub) =>
      isWithinRecentWindow(sub.date, windowDays, nowMs)
    );
  });

  const headlineText = reactNodeToText(home.headline).trim();
  const configuredFlip = (home.flipSentences ?? [])
    .map((s) => s.trim())
    .filter(Boolean);
  const flipSentences =
    configuredFlip.length > 0
      ? configuredFlip
      : Array.from(
          new Set(
            [person.role, headlineText].filter((s): s is string =>
              Boolean(s && s.trim())
            )
          )
        );

  const introText = reactNodeToText(about.intro.description).trim();
  const sublineText = reactNodeToText(home.subline).trim();
  const showGitHubGraph = home.github?.display !== false;
  const githubUsername = showGitHubGraph
    ? extractGitHubUsername(
        [...socials, ...(about.socials ?? [])],
        home.github?.username
      )
    : null;

  const avatarUrl = resolveAvatarUrl(person.avatar, socials);
  const sameAs = Array.from(
    new Set(
      [...socials, ...(about.socials ?? [])]
        .map((s) => s.link?.trim())
        .filter((link): link is string =>
          Boolean(link && /^https?:\/\//i.test(link))
        )
    )
  );

  return (
    <>
      <JsonLd
        code={{
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: fullName,
          alternateName: displayName !== fullName ? displayName : undefined,
          jobTitle: person.role,
          url: baseURL,
          image: avatarUrl || undefined,
          sameAs: sameAs.length > 0 ? sameAs : undefined,
        }}
      />
      <JsonLd
        code={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: `${displayName} — MyPortofolio`,
          url: baseURL,
          description: home.description,
        }}
      />
      <Info show={['time', 'screen']} />
      <ScrollArea useScrollAreaId>
        <FloatingHeader scrollTitle={displayName} />
        <div className="layout content-wrapper relative z-10 mb-24">
          <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
            <ProfileImage src={person.avatar} alt={fullName} />
            <div className="space-y-1.5">
              <h1 className="font-semibold text-2xl tracking-tight sm:text-3xl">
                {fullName}
              </h1>
              <FlipSentences sentences={flipSentences} />
            </div>
          </header>

          <section className="mt-12">
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="font-medium text-lg">{t.aboutTitle}</h2>
              <Link
                href="/about"
                className="text-muted-foreground text-xs transition-colors hover:text-foreground"
              >
                {t.viewAllAchievements} →
              </Link>
            </div>
            <div className="space-y-3 text-neutral-800 leading-relaxed dark:text-neutral-300/85">
              {introText && <p>{introText}</p>}
              {sublineText && sublineText !== introText && (
                <p className="text-muted-foreground text-sm">{sublineText}</p>
              )}
            </div>
          </section>

          {githubUsername && (
            <section className="mt-12">
              <GitHubContribution username={githubUsername} />
            </section>
          )}

          {recentProjects.length > 0 && (
            <section className="mt-12">
              <HomeProjects
                projects={recentProjects}
                heading={t.recentProjects}
              />
            </section>
          )}

          {recentPosts.length > 0 && (
            <section className="mt-12">
              <Panel id="writing" className="space-y-4">
                <PanelHeader className="flex items-center justify-between">
                  <PanelTitle>
                    {t.latestFromBlog}
                    <PanelTitleSup>({recentPosts.length})</PanelTitleSup>
                  </PanelTitle>
                  <Link
                    href="/blog"
                    className="text-muted-foreground text-xs transition-colors hover:text-foreground"
                  >
                    {t.viewAllAchievements} →
                  </Link>
                </PanelHeader>
                <div className="divide-y divide-border overflow-hidden rounded-xl border border-border">
                  {recentPosts.slice(0, 4).map((post) => (
                    <Link
                      key={post.id}
                      href={`/blog/${post.slug}`}
                      className="group flex items-center justify-between gap-4 p-4 transition-colors hover:bg-accent/30"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <h3 className="truncate font-medium text-foreground">
                          {post.title}
                        </h3>
                        <div className="flex items-center gap-2 font-mono text-muted-foreground text-xs">
                          {post.publishedAt && (
                            <span>{formatDate(post.publishedAt, false)}</span>
                          )}
                          <span>·</span>
                          <span className="inline-flex items-center gap-1">
                            <ClockIcon className="size-3" />
                            {estimateReadingMinutes(post.body)} {t.minRead}
                          </span>
                        </div>
                      </div>
                      <ArrowUpRightIcon className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                    </Link>
                  ))}
                </div>
              </Panel>
            </section>
          )}

          {recentAchievements.length > 0 && (
            <section className="mt-12">
              <Panel id="achievements" className="space-y-4">
                <PanelHeader className="flex items-center justify-between">
                  <PanelTitle>
                    {t.recentAchievements}
                    <PanelTitleSup>({recentAchievements.length})</PanelTitleSup>
                  </PanelTitle>
                  <Link
                    href="/about"
                    className="text-muted-foreground text-xs transition-colors hover:text-foreground"
                  >
                    {t.viewAllAchievements} →
                  </Link>
                </PanelHeader>
                <div className="divide-y divide-border overflow-hidden rounded-xl border border-border">
                  {recentAchievements.slice(0, 4).map((item, idx) => {
                    const displayDate =
                      item.date?.trim() ||
                      (item.items ?? [])
                        .map((s) => s.date?.trim() ?? '')
                        .filter(Boolean)
                        .sort((a, b) => b.localeCompare(a))[0] ||
                      '';
                    return (
                      <div
                        key={`${item.title}-${idx}`}
                        className="flex items-start gap-3 p-4"
                      >
                        <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md border border-border bg-muted/60 text-muted-foreground">
                          <AwardIcon className="size-3.5" />
                        </div>
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h3 className="font-medium text-foreground text-sm">
                              {item.title}
                            </h3>
                            {displayDate && (
                              <span className="font-mono text-muted-foreground text-xs">
                                {formatDate(displayDate, false)}
                              </span>
                            )}
                          </div>
                          {item.issuer && (
                            <p className="text-muted-foreground text-xs">
                              {item.issuer}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Panel>
            </section>
          )}
        </div>
      </ScrollArea>
    </>
  );
}
