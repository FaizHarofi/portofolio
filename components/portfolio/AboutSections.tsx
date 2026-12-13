'use client';

import { TechIcon } from '@/components/TechIcon';
import { useSiteConfig } from '@/lib/providers/site-config';
import { cn } from '@/lib/utils';
import type { About } from '@/types';
import { reactNodeToText } from '@/utils/reactNodeToText';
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
  ExternalLinkIcon,
} from 'lucide-react';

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
  if (!experiences.length) return null;

  return (
    <section className="space-y-4">
      <h2 className="font-medium text-lg">{title}</h2>
      <div className="divide-y divide-border overflow-hidden rounded-xl border border-border">
        {experiences.map((exp, idx) => {
          const achievements = (exp.achievements ?? [])
            .map((a) => reactNodeToText(a).trim())
            .filter(Boolean);
          const hasDetails =
            achievements.length > 0 || (exp.images?.length ?? 0) > 0;

          if (!hasDetails) {
            return (
              <div
                key={`${exp.company}-${idx}`}
                className="flex items-start justify-between gap-4 p-4"
              >
                <div className="space-y-0.5">
                  <h3 className="font-medium text-foreground">{exp.company}</h3>
                  <p className="text-muted-foreground text-sm">{exp.role}</p>
                </div>
                <span className="shrink-0 font-mono text-muted-foreground text-xs">
                  {exp.timeframe}
                </span>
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
                    {achievements.length > 0 && (
                      <ul className="list-disc space-y-1.5 pl-4 text-muted-foreground text-sm leading-relaxed">
                        {achievements.map((line, i) => (
                          <li key={i}>{line}</li>
                        ))}
                      </ul>
                    )}
                    {exp.images && exp.images.length > 0 && (
                      <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
                        {exp.images.map((img, i) => (
                          <img
                            key={`${img.src}-${i}`}
                            src={img.src}
                            alt={img.alt}
                            className="aspect-video w-full rounded-lg border border-border object-cover"
                          />
                        ))}
                      </div>
                    )}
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

export function AchievementsSection({
  items,
  title = 'Achievements & Certifications',
}: {
  items: AchievementItem[];
  title?: string;
}) {
  const { copy } = useSiteConfig();
  if (!items.length) return null;

  return (
    <section className="space-y-4">
      <h2 className="font-medium text-lg">{title}</h2>
      <div className="divide-y divide-border overflow-hidden rounded-xl border border-border">
        {items.map((item, idx) => {
          const subItems = item.items ?? [];
          const hasSub = subItems.length > 0;
          const desc = item.description
            ? reactNodeToText(item.description).trim()
            : '';

          if (!hasSub) {
            return (
              <div
                key={`${item.title}-${idx}`}
                className="flex items-start gap-3 p-4"
              >
                <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/60 text-muted-foreground">
                  <AwardIcon className="size-4" />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-medium text-foreground">
                      {item.title}
                    </h3>
                    {item.date && (
                      <span className="font-mono text-muted-foreground text-xs">
                        {item.date}
                      </span>
                    )}
                  </div>
                  {item.issuer && (
                    <p className="text-muted-foreground text-xs">
                      {item.issuer}
                    </p>
                  )}
                  {desc && (
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {desc}
                    </p>
                  )}
                  {item.link && (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1 pt-0.5 text-foreground text-xs underline-offset-4 hover:underline"
                    >
                      {copy.viewCredential}
                      <ArrowUpRightIcon className="size-3.5" />
                    </a>
                  )}
                </div>
              </div>
            );
          }

          return (
            <CollapsibleWithContext
              key={`${item.title}-${idx}`}
              defaultOpen={idx === 0}
              asChild
            >
              <div className="group/ach">
                <CollapsibleTrigger className="flex w-full items-start gap-3 p-4 text-left transition-colors hover:bg-accent/30">
                  <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/60 text-muted-foreground">
                    <AwardIcon className="size-4" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-medium text-foreground">
                        {item.title}
                        <span className="ml-1.5 font-mono text-muted-foreground text-xs">
                          ({subItems.length})
                        </span>
                      </h3>
                      {item.date && (
                        <span className="font-mono text-muted-foreground text-xs">
                          {item.date}
                        </span>
                      )}
                    </div>
                    {item.issuer && (
                      <p className="text-muted-foreground text-xs">
                        {item.issuer}
                      </p>
                    )}
                    {desc && (
                      <p className="text-muted-foreground text-sm">{desc}</p>
                    )}
                  </div>
                  <div
                    className="mt-1 shrink-0 text-muted-foreground [&_svg]:size-4"
                    aria-hidden
                  >
                    <CollapsibleChevronsIcon />
                  </div>
                </CollapsibleTrigger>

                <CollapsibleContent className="overflow-hidden duration-300 data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
                  <div className="divide-y divide-border/60 border-t border-border/60 bg-muted/20 pl-15">
                    {subItems.map((sub, sIdx) => (
                      <div
                        key={`${sub.title}-${sIdx}`}
                        className="flex items-center justify-between gap-3 py-2.5 pr-4"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <p className="font-medium text-foreground text-sm">
                            {sub.title}
                          </p>
                          {(sub.description || sub.date) && (
                            <p className="font-mono text-muted-foreground text-xs">
                              {[sub.description, sub.date]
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
                            className="flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                          >
                            <ExternalLinkIcon className="size-3.5" />
                          </a>
                        )}
                      </div>
                    ))}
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

export function TechnicalSkillsSection({
  skills,
  title = 'Technical Skills',
}: {
  skills: SkillItem[];
  title?: string;
}) {
  if (!skills.length) return null;

  const iconOnlySkills = skills.filter((skill) => {
    const desc = reactNodeToText(skill.description).trim();
    const hasTags = (skill.tags?.length ?? 0) > 0;
    const hasImages = (skill.images?.length ?? 0) > 0;
    return Boolean(skill.title?.trim()) && !desc && !hasTags && !hasImages;
  });

  const groupedSkills = skills.filter((skill) => !iconOnlySkills.includes(skill));

  return (
    <section className="space-y-4">
      <h2 className="font-medium text-lg">{title}</h2>

      {iconOnlySkills.length > 0 && (
        <div className="flex flex-wrap items-center gap-4">
          {iconOnlySkills.map((skill, idx) => (
            <TechIcon
              key={`${skill.title}-${idx}`}
              name={skill.title}
              size={28}
              label={skill.title}
            />
          ))}
        </div>
      )}

      {groupedSkills.length > 0 && (
        <div className="space-y-5">
          {groupedSkills.map((skill, idx) => {
            const desc = reactNodeToText(skill.description).trim();
            const tags = skill.tags ?? [];

            return (
              <div key={`${skill.title}-${idx}`} className="space-y-2.5">
                <div className="space-y-1">
                  <h3 className="font-medium text-base text-foreground">
                    {skill.title}
                  </h3>
                  {desc && (
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {desc}
                    </p>
                  )}
                </div>

                {tags.length > 0 && (
                  <div className="flex flex-wrap items-center gap-3.5 pt-0.5">
                    {tags.map((tag, tIdx) => (
                      <TechIcon
                        key={`${tag.name}-${tIdx}`}
                        name={tag.icon || tag.name}
                        size={26}
                        label={tag.name}
                      />
                    ))}
                  </div>
                )}

                {skill.images && skill.images.length > 0 && (
                  <div
                    className={cn(
                      'grid gap-2 pt-1',
                      skill.images.length > 1
                        ? 'grid-cols-1 sm:grid-cols-2'
                        : 'grid-cols-1'
                    )}
                  >
                    {skill.images.map((img, i) => (
                      <img
                        key={`${img.src}-${i}`}
                        src={img.src}
                        alt={img.alt}
                        className="aspect-video w-full rounded-lg border border-border object-cover"
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
