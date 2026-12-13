'use client';

import { TechIcon } from '@/components/TechIcon';
import { useSiteConfig } from '@/lib/providers/site-config';
import type { About } from '@/types';
import { reactNodeToText } from '@/utils/reactNodeToText';
import { formatDate } from '@/utils/formatDate';
import { getTechIconLabel, stackIconName, techIconKey } from '@/utils/techIcons';
import {
  CollapsibleChevronsIcon,
  CollapsibleContent,
  CollapsibleTrigger,
  CollapsibleWithContext,
} from '@repo/design-system/components/ui/collapsible';
import {
  ArrowUpRightIcon,
  AwardIcon,
  BriefcaseIcon,
  ChevronDownIcon,
  ExternalLinkIcon,
  Maximize2Icon,
  XIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';

type ExperienceItem = About['work']['experiences'][number];
type AchievementItem = NonNullable<About['achievements']>['items'][number];
type SkillItem = About['technical']['skills'][number];

export function ExperienceSection({
  experiences,
  title = 'Experience',
}: {
  experiences: ExperienceItem[];
  title?: string;
}) {
  const validExperiences = experiences.filter((exp) => {
    const achievements = (exp.achievements ?? [])
      .map((a) => reactNodeToText(a).trim())
      .filter(Boolean);
    return Boolean(
      exp.company?.trim() || exp.role?.trim() || achievements.length > 0
    );
  });

  if (!validExperiences.length) return null;

  return (
    <section className="space-y-4">
      <h2 className="font-medium text-lg">{title}</h2>
      <div className="divide-y divide-border overflow-hidden rounded-xl border border-border">
        {validExperiences.map((exp, idx) => {
          const achievements = (exp.achievements ?? [])
            .map((a) => reactNodeToText(a).trim())
            .filter(Boolean);
          const hasDetails = achievements.length > 0;

          if (!hasDetails) {
            return (
              <div
                key={`${exp.company}-${idx}`}
                className="flex items-center gap-3 p-4"
              >
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/60 text-muted-foreground">
                  <BriefcaseIcon className="size-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-medium text-foreground">
                      {exp.company}
                    </h3>
                    {exp.timeframe && (
                      <span className="shrink-0 font-mono text-muted-foreground text-xs">
                        {exp.timeframe}
                      </span>
                    )}
                  </div>
                  {exp.role && (
                    <p className="text-muted-foreground text-sm">{exp.role}</p>
                  )}
                </div>
              </div>
            );
          }

          return (
            <CollapsibleWithContext
              key={`${exp.company}-${idx}`}
              defaultOpen={idx === 0}
              asChild
            >
              <div className="group/exp">
                <CollapsibleTrigger className="flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-accent/30">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/60 text-muted-foreground">
                    <BriefcaseIcon className="size-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-medium text-foreground">
                        {exp.company}
                      </h3>
                      <span className="font-mono text-muted-foreground text-xs">
                        {exp.timeframe}
                      </span>
                    </div>
                    <p className="text-muted-foreground text-sm">{exp.role}</p>
                  </div>
                  <div
                    className="shrink-0 text-muted-foreground [&_svg]:size-4"
                    aria-hidden
                  >
                    <CollapsibleChevronsIcon />
                  </div>
                </CollapsibleTrigger>

                <CollapsibleContent className="overflow-hidden duration-300 data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
                  <div className="space-y-3 border-t border-border/60 bg-muted/20 px-4 py-3.5 pl-15">
                    <ul className="list-disc space-y-1.5 pl-4 text-muted-foreground text-sm leading-relaxed">
                      {achievements.map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>
                  </div>
                </CollapsibleContent>
              </div>
            </CollapsibleWithContext>
          );
        })}
      </div>
    </section>
  );
}

interface LightboxState {
  src: string;
  title: string;
  subtitle?: string;
  date?: string;
  link?: string;
}

function resolveDisplayDate(item: AchievementItem): string {
  if (item.date?.trim()) return item.date.trim();
  const subDates = (item.items ?? [])
    .map((s) => s.date?.trim() ?? '')
    .filter(Boolean)
    .sort((a, b) => b.localeCompare(a));
  return subDates[0] ?? '';
}

export function AchievementsSection({
  items,
  title = 'Achievements & Certifications',
}: {
  items: AchievementItem[];
  title?: string;
}) {
  const { copy, language } = useSiteConfig();
  const isId = language === 'id';
  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({});
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  useEffect(() => {
    if (!lightbox) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightbox]);

  const validItems = items.filter((item) => {
    const desc = item.description ? reactNodeToText(item.description).trim() : '';
    const subItems = (item.items ?? []).filter((sub) => Boolean(sub.title?.trim()));
    return Boolean(
      item.title?.trim() || item.issuer?.trim() || desc || subItems.length > 0
    );
  });

  if (!validItems.length) return null;

  const toggleExpand = (key: string) => {
    setExpandedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section className="space-y-4">
      <h2 className="font-medium text-lg">{title}</h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {validItems.map((item, idx) => {
          const cardKey = `${item.title}-${idx}`;
          const subItems = (item.items ?? []).filter((sub) =>
            Boolean(sub.title?.trim())
          );
          const hasSub = subItems.length > 0;
          const isExpanded = Boolean(expandedKeys[cardKey]);
          const desc = item.description
            ? reactNodeToText(item.description).trim()
            : '';
          const displayDate = resolveDisplayDate(item);
          const coverImage =
            item.image?.trim() ||
            subItems.find((s) => s.image?.trim())?.image?.trim() ||
            '';

          const stageBadgeText = isId
            ? `${subItems.length} Tahap`
            : `${subItems.length} ${subItems.length === 1 ? 'Stage' : 'Stages'}`;

          return (
            <div
              key={cardKey}
              className={`group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-foreground/25 ${
                hasSub && isExpanded ? 'sm:col-span-2' : ''
              }`}
            >
              {coverImage ? (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    if (hasSub) {
                      toggleExpand(cardKey);
                    } else {
                      setLightbox({
                        src: coverImage,
                        title: item.title,
                        subtitle: item.issuer,
                        date: displayDate,
                        link: item.link,
                      });
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (hasSub) toggleExpand(cardKey);
                      else
                        setLightbox({
                          src: coverImage,
                          title: item.title,
                          subtitle: item.issuer,
                          date: displayDate,
                          link: item.link,
                        });
                    }
                  }}
                  className="relative aspect-[16/10] w-full cursor-pointer overflow-hidden border-b border-border bg-muted/40"
                >
                  <img
                    src={coverImage}
                    alt={item.title}
                    loading="lazy"
                    className="size-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                  />

                  {hasSub && (
                    <span className="absolute top-2.5 right-2.5 rounded-full border border-border/80 bg-background/85 px-2.5 py-0.5 font-mono text-[11px] font-medium text-foreground shadow-xs backdrop-blur-sm">
                      {stageBadgeText}
                    </span>
                  )}

                  {!hasSub && (
                    <span
                      aria-hidden="true"
                      className="absolute right-2.5 bottom-2.5 flex size-7 items-center justify-center rounded-full border border-border/80 bg-background/85 text-foreground opacity-0 shadow-xs backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100"
                    >
                      <Maximize2Icon className="size-3.5" />
                    </span>
                  )}
                </div>
              ) : (
                <div
                  onClick={hasSub ? () => toggleExpand(cardKey) : undefined}
                  className={`flex items-center justify-between border-b border-border/60 bg-muted/25 px-4 py-3 ${
                    hasSub ? 'cursor-pointer' : ''
                  }`}
                >
                  <div className="flex size-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground">
                    <AwardIcon className="size-4" />
                  </div>
                  {hasSub && (
                    <span className="rounded-full border border-border bg-background px-2.5 py-0.5 font-mono text-[11px] font-medium text-muted-foreground">
                      {stageBadgeText}
                    </span>
                  )}
                </div>
              )}

              <div className="flex flex-1 flex-col justify-between gap-2.5 p-4">
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-medium text-foreground text-sm leading-snug">
                      {item.title}
                    </h3>
                    {displayDate && (
                      <span className="shrink-0 pt-0.5 font-mono text-[11px] text-muted-foreground">
                        {formatDate(displayDate, false)}
                      </span>
                    )}
                  </div>

                  {item.issuer && (
                    <p className="text-muted-foreground text-xs">
                      {item.issuer}
                    </p>
                  )}

                  {desc && (
                    <p
                      className={`pt-0.5 text-muted-foreground text-xs leading-relaxed ${
                        isExpanded ? '' : 'line-clamp-2'
                      }`}
                    >
                      {desc}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  {item.link ? (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1 text-foreground text-xs underline-offset-4 hover:underline"
                    >
                      <span>{copy.viewCredential}</span>
                      <ArrowUpRightIcon className="size-3.5" />
                    </a>
                  ) : (
                    <span />
                  )}

                  {hasSub && (
                    <button
                      type="button"
                      onClick={() => toggleExpand(cardKey)}
                      aria-expanded={isExpanded}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium text-muted-foreground text-xs transition-colors hover:bg-accent hover:text-foreground"
                    >
                      <span>
                        {isExpanded
                          ? isId
                            ? 'Tutup'
                            : 'Collapse'
                          : isId
                            ? `Lihat ${subItems.length} sertifikat`
                            : `View ${subItems.length} certificates`}
                      </span>
                      <ChevronDownIcon
                        className={`size-3.5 transition-transform duration-200 ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  )}
                </div>
              </div>

              {hasSub && isExpanded && (
                <div className="space-y-3 border-t border-border/70 bg-muted/20 p-3.5">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {subItems.map((sub, sIdx) => {
                      const subImage = sub.image?.trim() || '';
                      return (
                        <div
                          key={`${sub.title}-${sIdx}`}
                          className="group/sub flex flex-col overflow-hidden rounded-lg border border-border bg-background transition-colors hover:border-foreground/25"
                        >
                          {subImage && (
                            <button
                              type="button"
                              onClick={() =>
                                setLightbox({
                                  src: subImage,
                                  title: sub.title,
                                  subtitle: [item.title, item.issuer]
                                    .filter(Boolean)
                                    .join(' · '),
                                  date: sub.date,
                                  link: sub.link,
                                })
                              }
                              className="relative aspect-[16/10] w-full overflow-hidden border-b border-border bg-muted/40 text-left"
                            >
                              <img
                                src={subImage}
                                alt={sub.title}
                                loading="lazy"
                                className="size-full object-cover transition-transform duration-300 ease-out group-hover/sub:scale-[1.02]"
                              />
                              <span
                                aria-hidden="true"
                                className="absolute right-2 bottom-2 flex size-6 items-center justify-center rounded-full border border-border/80 bg-background/85 text-foreground opacity-0 shadow-xs backdrop-blur-sm transition-opacity duration-200 group-hover/sub:opacity-100"
                              >
                                <Maximize2Icon className="size-3" />
                              </span>
                            </button>
                          )}

                          <div className="flex items-start justify-between gap-2 p-2.5">
                            <div className="min-w-0 space-y-0.5">
                              <p className="font-medium text-foreground text-xs leading-snug">
                                {sub.title}
                              </p>
                              {(sub.description || sub.date) && (
                                <p className="font-mono text-[11px] text-muted-foreground">
                                  {[
                                    sub.description,
                                    sub.date
                                      ? formatDate(sub.date, false)
                                      : '',
                                  ]
                                    .filter(Boolean)
                                    .join(' · ')}
                                </p>
                              )}
                            </div>

                            {sub.link && (
                              <a
                                href={sub.link}
                                target="_blank"
                                rel="noreferrer noopener"
                                aria-label={`Open ${sub.title}`}
                                className="flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                              >
                                <ExternalLinkIcon className="size-3.5" />
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex justify-center pt-0.5">
                    <button
                      type="button"
                      onClick={() => toggleExpand(cardKey)}
                      className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-muted-foreground text-xs transition-colors hover:bg-accent hover:text-foreground"
                    >
                      <span>{isId ? 'Klik untuk tutup' : 'Click to collapse'}</span>
                      <ChevronDownIcon className="size-3.5 rotate-180" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-border bg-background shadow-lg"
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close"
              className="absolute top-3 right-3 z-10 flex size-8 items-center justify-center rounded-full border border-border bg-background/90 text-foreground backdrop-blur-sm transition-colors hover:bg-accent"
            >
              <XIcon className="size-4" />
            </button>

            <div className="flex flex-1 items-center justify-center overflow-auto bg-muted/30 p-3 sm:p-4">
              <img
                src={lightbox.src}
                alt={lightbox.title}
                className="max-h-[72dvh] w-auto max-w-full rounded-lg object-contain"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-3">
              <div className="min-w-0 space-y-0.5">
                <p className="truncate font-medium text-foreground text-sm">
                  {lightbox.title}
                </p>
                {(lightbox.subtitle || lightbox.date) && (
                  <p className="truncate text-muted-foreground text-xs">
                    {[
                      lightbox.subtitle,
                      lightbox.date ? formatDate(lightbox.date, false) : '',
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                )}
              </div>

              {lightbox.link && (
                <a
                  href={lightbox.link}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border bg-foreground px-3 py-1 font-medium text-background text-xs transition-opacity hover:opacity-90"
                >
                  <span>{copy.viewCredential}</span>
                  <ArrowUpRightIcon className="size-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export function TechnicalSkillsSection({
  skills,
  title = 'Technical Skills',
}: {
  skills: SkillItem[];
  title?: string;
}) {
  const orderedIcons: Array<{ name: string; label: string }> = [];
  const seen = new Set<string>();

  const pushIcon = (rawName: string, rawLabel?: string) => {
    const trimmed = rawName.trim();
    if (!trimmed) return;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    orderedIcons.push({
      name: trimmed,
      label: getTechIconLabel(rawLabel?.trim() || trimmed),
    });
  };

  for (const skill of skills) {
    const titleText = skill.title?.trim() ?? '';
    const titleIsKnownIcon = Boolean(
      titleText && (stackIconName(titleText) || techIconKey(titleText))
    );
    const validTags = (skill.tags ?? []).filter((tag) =>
      Boolean(tag.name?.trim() || tag.icon?.trim())
    );

    if (titleIsKnownIcon || validTags.length === 0) {
      if (titleText) pushIcon(titleText);
    } else {
      for (const tag of validTags) {
        pushIcon(tag.icon || tag.name, tag.name);
      }
    }
  }

  if (!orderedIcons.length) return null;

  return (
    <section className="space-y-4">
      <h2 className="font-medium text-lg">{title}</h2>
      <div className="flex flex-wrap items-center gap-4">
        {orderedIcons.map((item, idx) => (
          <TechIcon
            key={`${item.name}-${idx}`}
            name={item.name}
            size={28}
            label={item.label}
          />
        ))}
      </div>
    </section>
  );
}
