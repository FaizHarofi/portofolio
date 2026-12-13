'use client';

import { cn } from '@/lib/utils';
import type { Post } from '@/types/db.types';
import { formatDate } from '@/utils/formatDate';
import { estimateReadingMinutes } from '@/utils/readingTime';
import { ArrowUpRightIcon, ClockIcon } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { useMemo, useState } from 'react';

export function PostsFilterable({
  posts,
  allLabel = 'All',
  minReadLabel = 'min read',
}: {
  posts: Post[];
  allLabel?: string;
  minReadLabel?: string;
}) {
  const [activeTag, setActiveTag] = useState<string>('all');

  const tags = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of posts) {
      if (!p.tag) continue;
      for (const part of p.tag.split(',')) {
        const clean = part.trim();
        if (!clean) continue;
        const key = clean.toLowerCase();
        if (!map.has(key)) map.set(key, clean);
      }
    }
    return Array.from(map.entries()).map(([key, label]) => ({ key, label }));
  }, [posts]);

  const filtered = useMemo(() => {
    if (activeTag === 'all') return posts;
    return posts.filter((p) =>
      (p.tag ?? '')
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .includes(activeTag)
    );
  }, [posts, activeTag]);

  return (
    <div className="space-y-6">
      {tags.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTag('all')}
            className={cn(
              'rounded-full px-3 py-1 text-xs font-medium transition-colors',
              activeTag === 'all'
                ? 'bg-foreground text-background'
                : 'bg-secondary text-muted-foreground hover:text-foreground'
            )}
          >
            {allLabel} ({posts.length})
          </button>
          {tags.map((tag) => (
            <button
              key={tag.key}
              type="button"
              onClick={() => setActiveTag(tag.key)}
              className={cn(
                'rounded-full px-3 py-1 text-xs font-medium transition-colors',
                activeTag === tag.key
                  ? 'bg-foreground text-background'
                  : 'bg-secondary text-muted-foreground hover:text-foreground'
              )}
            >
              {tag.label}
            </button>
          ))}
        </div>
      )}

      <div className="divide-y divide-border overflow-hidden rounded-xl border border-border">
        <AnimatePresence mode="popLayout">
          {filtered.map((post, index) => {
            const minutes = estimateReadingMinutes(post.body);
            return (
              <motion.div
                key={post.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: 0.25,
                  delay: Math.min(index * 0.03, 0.18),
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <Link
                  href={`/blog/${post.slug}`}
                  className="group flex flex-col gap-3 p-4 transition-colors hover:bg-accent/35 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-muted-foreground text-xs">
                      {post.publishedAt && (
                        <span>{formatDate(post.publishedAt, false)}</span>
                      )}
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <ClockIcon className="size-3" />
                        {minutes} {minReadLabel}
                      </span>
                      {post.tag && (
                        <>
                          <span>·</span>
                          <span className="text-foreground/75">{post.tag}</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-medium text-base text-foreground leading-snug">
                      {post.title}
                    </h3>
                    {post.summary && (
                      <p className="line-clamp-2 text-muted-foreground text-sm">
                        {post.summary}
                      </p>
                    )}
                  </div>

                  {post.coverImage && (
                    <img
                      src={post.coverImage}
                      alt={post.title}
                      className="h-24 w-full shrink-0 rounded-lg border border-border object-cover sm:h-16 sm:w-24"
                    />
                  )}

                  <ArrowUpRightIcon className="hidden size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground sm:block" />
                </Link>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
