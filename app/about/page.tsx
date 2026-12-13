import { FloatingHeader } from '@/components/navigation/floating-header';
import {
  AchievementsSection,
  ExperienceSection,
  TechnicalSkillsSection,
} from '@/components/portfolio/AboutSections';
import { ProfileImage } from '@/components/profile-image';
import { ScrollArea } from '@/components/scroll-area';
import Info from '@/features/home/components/info';
import { resolveAvatarUrl } from '@/lib/avatar';
import {
  getAbout,
  getFullName,
  getPageTitle,
  getPerson,
  getSocial,
} from '@/lib/data/content';
import { getSiteLanguage } from '@/lib/data/settings';
import { JsonLd } from '@/lib/seo/json-ld';
import { baseURL } from '@/resources';
import { copy } from '@/resources/copy';
import { iconLibrary } from '@/resources/icons';
import { reactNodeToText } from '@/utils/reactNodeToText';
import { ExternalLinkIcon, GraduationCapIcon, MapPinIcon } from 'lucide-react';
import type { Metadata } from 'next/types';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const [about, person, socials, language] = await Promise.all([
    getAbout(),
    getPerson(),
    getSocial(),
    getSiteLanguage(),
  ]);
  const title = await getPageTitle(copy[language].aboutTitle);
  const avatarUrl = resolveAvatarUrl(person.avatar, socials);
  return {
    title,
    description: about.description,
    alternates: {
      canonical: '/about',
    },
    openGraph: {
      title,
      description: about.description,
      url: `${baseURL}/about`,
      type: 'profile',
      ...(avatarUrl
        ? { images: [{ url: avatarUrl, alt: getFullName(person) }] }
        : {}),
    },
  };
}

export default async function AboutPage() {
  const [person, about, language] = await Promise.all([
    getPerson(),
    getAbout(),
    getSiteLanguage(),
  ]);
  const t = copy[language] ?? copy.en;

  const fullName = getFullName(person);
  const introText = reactNodeToText(about.intro.description).trim();
  const city = person.location.includes('/')
    ? person.location.split('/')[1]?.replace(/_/g, ' ')
    : person.location;

  const validExperiences = (about.work.experiences ?? []).filter((exp) =>
    Boolean(
      exp.company?.trim() ||
        exp.role?.trim() ||
        (exp.achievements ?? []).some((a) => reactNodeToText(a).trim())
    )
  );
  const validStudies = (about.studies.institutions ?? []).filter((study) =>
    Boolean(study.name?.trim() || reactNodeToText(study.description).trim())
  );
  const validAchievements = (about.achievements?.items ?? []).filter((item) =>
    Boolean(
      item.title?.trim() ||
        item.issuer?.trim() ||
        (item.description && reactNodeToText(item.description).trim()) ||
        (item.items ?? []).some((sub) => sub.title?.trim())
    )
  );
  const validSkills = (about.technical.skills ?? []).filter((skill) =>
    Boolean(
      skill.title?.trim() ||
        reactNodeToText(skill.description).trim() ||
        (skill.tags ?? []).some((tag) => tag.name?.trim() || tag.icon?.trim())
    )
  );

  return (
    <>
      <JsonLd
        code={{
          '@context': 'https://schema.org',
          '@type': 'ProfilePage',
          url: `${baseURL}/about`,
          mainEntity: {
            '@type': 'Person',
            name: fullName,
            jobTitle: person.role,
            description: introText || about.description,
            url: baseURL,
          },
        }}
      />
      <Info show={['time', 'screen']} />
      <ScrollArea useScrollAreaId>
        <FloatingHeader title={t.aboutTitle} />
        <div className="layout content-wrapper relative z-10 mb-24 space-y-12">
          <header className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-6">
            {about.avatar?.display !== false && (
              <ProfileImage src={person.avatar} alt={fullName} size="lg" />
            )}
            <div className="space-y-2">
              <div>
                <h1 className="font-semibold text-2xl tracking-tight sm:text-3xl">
                  {fullName}
                </h1>
                <p className="text-muted-foreground text-sm">{person.role}</p>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-muted-foreground text-xs">
                {city && (
                  <span className="inline-flex items-center gap-1">
                    <MapPinIcon className="size-3.5" />
                    {city}
                  </span>
                )}
                {person.languages && person.languages.length > 0 && (
                  <span>· {person.languages.join(', ')}</span>
                )}
              </div>

              {about.socials && about.socials.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {about.socials
                    .filter((s) => s.link)
                    .map((s) => {
                      const IconComponent =
                        (s.icon && s.icon in iconLibrary
                          ? iconLibrary[s.icon as keyof typeof iconLibrary]
                          : null) ?? ExternalLinkIcon;
                      return (
                        <a
                          key={`${s.name}-${s.link}`}
                          href={s.link}
                          target={
                            s.link.startsWith('mailto:') ? undefined : '_blank'
                          }
                          rel={
                            s.link.startsWith('mailto:')
                              ? undefined
                              : 'noopener noreferrer'
                          }
                          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-muted-foreground text-xs transition-colors hover:border-foreground/30 hover:text-foreground"
                        >
                          <IconComponent className="size-3.5" />
                          <span>{s.name}</span>
                        </a>
                      );
                    })}
                </div>
              )}
            </div>
          </header>

          {about.intro.display && introText && (
            <section className="space-y-3">
              <h2 className="font-medium text-lg">{t.aboutTitle}</h2>
              <p className="text-neutral-800 leading-relaxed dark:text-neutral-300/85">
                {introText}
              </p>
            </section>
          )}

          {about.work.display && validExperiences.length > 0 && (
            <ExperienceSection
              experiences={validExperiences}
              title={t.workSection}
            />
          )}

          {about.studies.display && validStudies.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-medium text-lg">{t.studiesSection}</h2>
              <div className="divide-y divide-border overflow-hidden rounded-xl border border-border">
                {validStudies.map((study, idx) => {
                  const desc = reactNodeToText(study.description).trim();
                  return (
                    <div
                      key={`${study.name}-${idx}`}
                      className="flex items-start gap-3 p-4"
                    >
                      <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/60 text-muted-foreground">
                        <GraduationCapIcon className="size-4" />
                      </div>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h3 className="font-medium text-foreground">
                            {study.name}
                          </h3>
                          {study.timeframe && (
                            <span className="font-mono text-muted-foreground text-xs">
                              {study.timeframe}
                            </span>
                          )}
                        </div>
                        {desc && (
                          <p className="text-muted-foreground text-sm">
                            {desc}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {about.achievements?.display && validAchievements.length > 0 && (
            <AchievementsSection
              items={validAchievements}
              title={t.achievementsSection}
            />
          )}

          {about.technical.display && validSkills.length > 0 && (
            <TechnicalSkillsSection
              skills={validSkills}
              title={t.skillsSection}
            />
          )}
        </div>
      </ScrollArea>
    </>
  );
}
