'use client';

import { TechIcon } from '@/components/TechIcon';
import { cn } from '@/lib/utils';
import type { Post } from '@/types/db.types';
import { formatDate } from '@/utils/formatDate';
import { getTechIconLabel, parseTechList } from '@/utils/techIcons';
import { ArrowUpRightIcon, BoxIcon, LinkIcon } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { useMemo, useState } from 'react';

function normalizeProjectTechs(tag: string | null | undefined): string[] {
  const seen = new Set<string>();
  const list: string[] = [];
  for (const raw of parseTechList(tag)) {
    const label = getTechIconLabel(raw);
    const key = label.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      list.push(label);
    }
  }
  return list;
}

export function ProjectsFilterable({
  projects,
  allLabel = 'All',
}: {
  projects: Post[];
  allLabel?: string;
}) {
  const [activeTag, setActiveTag] = useState<string>('all');

  const tags = useMemo(() => {
    const map = new Map<string, { label: string; count: number }>();
    for (const p of projects) {
      for (const label of normalizeProjectTechs(p.tag)) {
        const key = label.toLowerCase();
        const current = map.get(key);
        if (current) {
          current.count += 1;
        } else {
          map.set(key, { label, count: 1 });
        }
      }
    }
    return Array.from(map.entries())
      .map(([key, info]) => ({ key, label: info.label, count: info.count }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  }, [projects]);

  const filtered = useMemo(() => {
    if (activeTag === 'all') return projects;
    return projects.filter((p) =>
      normalizeProjectTechs(p.tag).some((t) => t.toLowerCase() === activeTag)
    );
  }, [projects, activeTag]);

  return (
    <div className="space-y-6">
      {projects.length >= 2 && tags.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTag('all')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium text-xs transition-colors',
              activeTag === 'all'
                ? 'bg-foreground text-background'
                : 'bg-secondary text-muted-foreground hover:text-foreground'
            )}
          >
            {allLabel} ({projects.length})
          </button>
          {tags.map((tag) => (
            <button
              key={tag.key}
              type="button"
              onClick={() => setActiveTag(tag.key)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium text-xs transition-colors',
                activeTag === tag.key
                  ? 'bg-foreground text-background'
                  : 'bg-secondary text-muted-foreground hover:text-foreground'
              )}
            >
              <TechIcon name={tag.label} size={14} withTooltip={false} />
              <span>{tag.label}</span>
              <span className="opacity-65">({tag.count})</span>
            </button>
          ))}
        </div>
      )}

      <motion.div layout className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {filtered.map((project, index) => {
            const techs = normalizeProjectTechs(project.tag);
            const firstImg = project.images?.[0];
            const cover =
              project.coverImage ||
              (typeof firstImg === 'string' ? firstImg : firstImg?.src);
            return (
              <motion.article
                key={project.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{
                  duration: 0.28,
                  delay: Math.min(index * 0.04, 0.2),
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card/50 transition-colors hover:border-foreground/25 hover:bg-accent/20"
              >
                <Link
                  href={`/project/${project.slug}`}
                  className="relative aspect-16/10 w-full overflow-hidden border-b border-border bg-muted/50"
                >
                  {cover ? (
                    <img
                      src={cover}
                      alt={project.title}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-muted-foreground/50">
                      <BoxIcon className="size-8" />
                    </div>
                  )}
                </Link>

                <div className="flex flex-1 flex-col justify-between gap-4 p-4">
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/project/${project.slug}`}
                        className="font-semibold text-base text-foreground leading-snug transition-colors group-hover:text-foreground/80"
                      >
                        {project.title}
                      </Link>
                      <div className="flex shrink-0 items-center gap-1">
                        {project.link && (
                          <a
                            href={project.link}
                            target="_blank"
                            rel="noreferrer noopener"
                            aria-label="Open live link"
                            className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                          >
                            <LinkIcon className="size-3.5" />
                          </a>
                        )}
                        <Link
                          href={`/project/${project.slug}`}
                          aria-label={`Open ${project.title}`}
                          className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                        >
                          <ArrowUpRightIcon className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </Link>
                      </div>
                    </div>

                    {project.publishedAt && (
                      <p className="font-mono text-muted-foreground text-xs">
                        {formatDate(project.publishedAt, false)}
                      </p>
                    )}

                    {project.summary && (
                      <p className="line-clamp-2 text-muted-foreground text-sm leading-relaxed">
                        {project.summary}
                      </p>
                    )}
                  </div>

                  {techs.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      {techs.map((tech) => (
                        <TechIcon
                          key={tech}
                          name={tech}
                          size={20}
                          label={tech}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
