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

export function AchievementsSection({
  items,
  title = 'Achievements & Certifications',
}: {
  items: AchievementItem[];
  title?: string;
}) {
  const { copy } = useSiteConfig();
  const validItems = items.filter((item) => {
    const desc = item.description ? reactNodeToText(item.description).trim() : '';
    const subItems = (item.items ?? []).filter((sub) => Boolean(sub.title?.trim()));
    return Boolean(
      item.title?.trim() || item.issuer?.trim() || desc || subItems.length > 0
    );
  });

  if (!validItems.length) return null;

  return (
    <section className="space-y-4">
      <h2 className="font-medium text-lg">{title}</h2>
      <div className="divide-y divide-border overflow-hidden rounded-xl border border-border">
        {validItems.map((item, idx) => {
          const subItems = (item.items ?? []).filter((sub) =>
            Boolean(sub.title?.trim())
          );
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
                        {formatDate(item.date, false)}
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
                          {formatDate(item.date, false)}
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
                              {[sub.description, sub.date ? formatDate(sub.date, false) : '']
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
