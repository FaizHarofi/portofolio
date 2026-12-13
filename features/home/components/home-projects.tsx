'use client';

import { TechIcon } from '@/components/TechIcon';
import { useSiteConfig } from '@/lib/providers/site-config';
import { cn } from '@/lib/utils';
import type { Post } from '@/types/db.types';
import { formatDate } from '@/utils/formatDate';
import { getTechIconLabel, parseTechList } from '@/utils/techIcons';
import { CollapsibleList } from '@repo/design-system/components/collapsible-list';
import {
  CollapsibleChevronsIcon,
  CollapsibleContent,
  CollapsibleTrigger,
  CollapsibleWithContext,
} from '@repo/design-system/components/ui/collapsible';
import {
  Panel,
  PanelHeader,
  PanelTitle,
  PanelTitleSup,
} from '@repo/design-system/components/ui/panel';
import { TooltipWrapper } from '@repo/design-system/components/ui/tooltip';
import { ArrowUpRightIcon, BoxIcon, LinkIcon } from 'lucide-react';
import Link from 'next/link';

function HomeProjectItem({
  project,
  isFirst,
  isLast,
  defaultOpen,
}: {
  project: Post;
  isFirst: boolean;
  isLast: boolean;
  defaultOpen: boolean;
}) {
  const { copy } = useSiteConfig();
  const techs = Array.from(
    new Set(parseTechList(project.tag).map((raw) => getTechIconLabel(raw)))
  );
  const dateLabel = project.publishedAt
    ? formatDate(project.publishedAt, false)
    : '';

  return (
    <CollapsibleWithContext defaultOpen={defaultOpen} asChild>
      <div className="group/item">
        <div
          className={cn(
            'flex items-center border-2 border-accent bg-background/60 transition-colors hover:bg-accent/30',
            isFirst && 'rounded-t-xl',
            isLast && 'group-data-[state=closed]/item:rounded-b-xl'
          )}
        >
          {project.coverImage ? (
            <img
              src={project.coverImage}
              alt={project.title}
              className="mx-4 size-7 shrink-0 select-none rounded-md border border-border object-cover"
            />
          ) : (
            <div
              className="mx-4 flex size-7 shrink-0 select-none items-center justify-center rounded-lg border border-muted-foreground/15 bg-muted text-muted-foreground"
              aria-hidden="true"
            >
              <BoxIcon className="size-4" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <CollapsibleTrigger className="flex w-full items-center gap-2 p-4 pr-3 text-left">
              <div className="min-w-0 flex-1">
                <h3 className="mb-0.5 truncate font-medium text-balance leading-snug">
                  {project.title}
                </h3>
                {dateLabel && (
                  <p className="font-mono text-muted-foreground text-xs">
                    {dateLabel}
                  </p>
                )}
              </div>

              {project.link && (
                <TooltipWrapper content={copy.openLiveLink}>
                  <a
                    className="relative flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    href={project.link}
                    target="_blank"
                    rel="noreferrer noopener"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <LinkIcon className="pointer-events-none size-4" />
                  </a>
                </TooltipWrapper>
              )}

              <TooltipWrapper content={copy.viewProject}>
                <Link
                  className="relative flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  href={`/project/${project.slug}`}
                  onClick={(e) => e.stopPropagation()}
                >
                  <ArrowUpRightIcon className="pointer-events-none size-4" />
                </Link>
              </TooltipWrapper>

              <div
                className="shrink-0 text-muted-foreground [&_svg]:size-4"
                aria-hidden
              >
                <CollapsibleChevronsIcon />
              </div>
            </CollapsibleTrigger>
          </div>
        </div>

        <CollapsibleContent className="group/content overflow-hidden duration-300 data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
          <div
            className={cn(
              'border-accent border-x-2 border-dashed',
              isLast &&
                'group-data-[state=open]/item:rounded-b-xl group-data-[state=open]/item:border-b-2'
            )}
          >
            <div className="space-y-4 p-4 duration-300 group-data-[state=closed]/content:animate-fade-out group-data-[state=open]/content:animate-fade-in">
              {project.summary && (
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {project.summary}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                {techs.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2.5">
                    {techs.map((tech) => (
                      <TechIcon key={tech} name={tech} size={20} label={tech} />
                    ))}
                  </div>
                )}

                <Link
                  href={`/project/${project.slug}`}
                  className="inline-flex items-center gap-1 font-medium text-foreground text-xs underline-offset-4 hover:underline"
                >
                  {copy.readCaseStudy}
                  <ArrowUpRightIcon className="size-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </CollapsibleContent>
      </div>
    </CollapsibleWithContext>
  );
}

export function HomeProjects({
  projects,
  heading = 'Projects',
}: {
  projects: Post[];
  heading?: string;
}) {
  const { copy } = useSiteConfig();
  if (projects.length === 0) return null;

  return (
    <Panel id="projects" className="space-y-4">
      <PanelHeader className="flex items-center justify-between">
        <PanelTitle>
          {heading}
          <PanelTitleSup>({projects.length})</PanelTitleSup>
        </PanelTitle>
        <Link
          href="/project"
          className="text-muted-foreground text-xs transition-colors hover:text-foreground"
        >
          {copy.viewAllAchievements} →
        </Link>
      </PanelHeader>

      <CollapsibleList
        items={projects}
        max={4}
        renderItem={(item, isFirst, isLast) => (
          <HomeProjectItem
            project={item}
            isFirst={isFirst}
            isLast={isLast}
            defaultOpen={isFirst}
          />
        )}
      />
    </Panel>
  );
}
