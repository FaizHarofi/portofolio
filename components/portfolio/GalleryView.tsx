'use client';

import { mimeTypeFromName } from '@/lib/media';
import { cn } from '@/lib/utils';
import type { Gallery } from '@/types';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PlayIcon,
  XIcon,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useState } from 'react';

type MediaFilter = 'all' | 'image' | 'video';

type GalleryItem = Gallery['images'][number];

function isVideoSrc(src: string): boolean {
  const clean = src.split(/[?#]/)[0] ?? src;
  return (mimeTypeFromName(clean) ?? '').startsWith('video/');
}

export function GalleryView({
  items,
  labels = {
    all: 'All',
    images: 'Images',
    videos: 'Videos',
  },
}: {
  items: GalleryItem[];
  labels?: { all: string; images: string; videos: string };
}) {
  const [filter, setFilter] = useState<MediaFilter>('all');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const normalized = useMemo(
    () =>
      items
        .filter((item) => !item.hidden)
        .map((item) => ({
          ...item,
          kind:
            item.type === 'video' || isVideoSrc(item.src)
              ? ('video' as const)
              : ('image' as const),
        })),
    [items]
  );

  const counts = useMemo(() => {
    const videos = normalized.filter((i) => i.kind === 'video').length;
    const images = normalized.length - videos;
    return { all: normalized.length, images, videos };
  }, [normalized]);

  const filtered = useMemo(() => {
    if (filter === 'all') return normalized;
    return normalized.filter((i) => i.kind === filter);
  }, [normalized, filter]);

  const close = useCallback(() => setActiveIndex(null), []);
  const prev = useCallback(
    () =>
      setActiveIndex((idx) =>
        idx === null
          ? null
          : (idx - 1 + filtered.length) % filtered.length
      ),
    [filtered.length]
  );
  const next = useCallback(
    () =>
      setActiveIndex((idx) =>
        idx === null ? null : (idx + 1) % filtered.length
      ),
    [filtered.length]
  );

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, close, prev, next]);

  const activeItem = activeIndex !== null ? filtered[activeIndex] : null;

  return (
    <div className="space-y-6">
      {counts.images > 0 && counts.videos > 0 && (
        <div className="inline-flex items-center gap-1 rounded-full border border-border bg-secondary/50 p-1">
          {(
            [
              { id: 'all', label: labels.all, count: counts.all },
              { id: 'image', label: labels.images, count: counts.images },
              { id: 'video', label: labels.videos, count: counts.videos },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setFilter(tab.id);
                setActiveIndex(null);
              }}
              className={cn(
                'rounded-full px-3 py-1 text-xs font-medium transition-colors',
                filter === tab.id
                  ? 'bg-foreground text-background shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>
      )}

      <div className="columns-1 gap-4 space-y-4 sm:columns-2">
        {filtered.map((item, idx) => (
          <motion.button
            key={`${item.src}-${idx}`}
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.3,
              delay: Math.min(idx * 0.03, 0.2),
            }}
            onClick={() => setActiveIndex(idx)}
            className="group relative block w-full break-inside-avoid overflow-hidden rounded-xl border border-border bg-muted/40 text-left focus-visible:ring-2 focus-visible:ring-ring"
          >
            {item.kind === 'video' ? (
              <div className="relative">
                <video
                  src={item.src}
                  muted
                  playsInline
                  preload="metadata"
                  className="w-full rounded-xl object-cover"
                />
                <span className="absolute right-3 bottom-3 flex size-9 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur-sm transition-transform group-hover:scale-110">
                  <PlayIcon className="size-4 fill-current" />
                </span>
              </div>
            ) : (
              <img
                src={item.src}
                alt={item.alt || 'Gallery item'}
                loading="lazy"
                className="w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            )}
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {activeItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              className="fixed top-4 right-4 flex size-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <XIcon className="size-5" />
            </button>

            {filtered.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    prev();
                  }}
                  aria-label="Previous"
                  className="fixed left-4 flex size-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
                >
                  <ChevronLeftIcon className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    next();
                  }}
                  aria-label="Next"
                  className="fixed right-4 flex size-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
                >
                  <ChevronRightIcon className="size-5" />
                </button>
              </>
            )}

            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[85vh] max-w-4xl flex-col items-center gap-3"
            >
              {activeItem.kind === 'video' ? (
                <video
                  src={activeItem.src}
                  controls
                  autoPlay
                  className="max-h-[78vh] max-w-full rounded-xl"
                />
              ) : (
                <img
                  src={activeItem.src}
                  alt={activeItem.alt || 'Gallery item'}
                  className="max-h-[78vh] max-w-full rounded-xl object-contain"
                />
              )}
              {activeItem.alt && activeItem.alt !== 'image' && (
                <p className="text-center text-sm text-white/80">
                  {activeItem.alt}
                </p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
