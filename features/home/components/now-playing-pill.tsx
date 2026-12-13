'use client';

import type { NowPlayingResponse, NowPlayingTrack } from '@/lib/spotify';
import { cn } from '@/lib/utils';
import {
  ArrowUpRightIcon,
  ChevronDownIcon,
  Disc3Icon,
  PauseIcon,
  PlayIcon,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';

const POLL_INTERVAL_MS = 25_000;

function formatMs(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function NowPlayingPill({
  initialData,
}: {
  initialData?: NowPlayingResponse;
}) {
  const [track, setTrack] = useState<NowPlayingTrack | null>(() =>
    initialData?.isPlaying ? initialData : null
  );
  const [expanded, setExpanded] = useState(false);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(() =>
    initialData?.isPlaying ? initialData.progressMs : 0
  );
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const reduceMotion = useReducedMotion();

  const fetchNowPlaying = useCallback(async () => {
    try {
      const res = await fetch('/api/now-playing', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as NowPlayingResponse;
      if (data.isPlaying) {
        setTrack(data);
        setElapsedMs(data.progressMs);
      } else {
        setTrack(null);
        setExpanded(false);
        if (audioRef.current) {
          audioRef.current.pause();
          setPreviewPlaying(false);
        }
      }
    } catch {
      // Keep UI silent on network failures
    }
  }, []);

  useEffect(() => {
    if (!initialData) {
      fetchNowPlaying();
    }
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchNowPlaying();
      }
    }, POLL_INTERVAL_MS);

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        fetchNowPlaying();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [fetchNowPlaying, initialData]);

  // Smoothly advance elapsed time locally between polls
  useEffect(() => {
    if (!track) return;
    const id = window.setInterval(() => {
      setElapsedMs((prev) =>
        track.durationMs > 0 ? Math.min(prev + 1000, track.durationMs) : prev
      );
    }, 1000);
    return () => window.clearInterval(id);
  }, [track]);

  // Cleanup audio preview on unmount or track change
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
      setPreviewPlaying(false);
    }
  }, [track?.songUrl]);

  const handlePrimaryAction = () => {
    if (!track) return;
    if (!track.previewUrl) {
      window.open(track.songUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    if (!audioRef.current) {
      const audio = new Audio(track.previewUrl);
      audio.onended = () => setPreviewPlaying(false);
      audioRef.current = audio;
    }

    if (previewPlaying) {
      audioRef.current.pause();
      setPreviewPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setPreviewPlaying(true))
        .catch(() => {
          window.open(track.songUrl, '_blank', 'noopener,noreferrer');
        });
    }
  };

  const subtitle = track
    ? [track.artist, track.album].filter(Boolean).join(' • ')
    : '';
  const progressPct =
    track && track.durationMs > 0
      ? Math.min(100, Math.max(0, (elapsedMs / track.durationMs) * 100))
      : 0;

  return (
    <AnimatePresence initial={false}>
      {track && (
        <motion.div
          key="spotify-now-playing"
          initial={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduceMotion ? 0 : -6 }}
          transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
          className="mt-8"
        >
          <div className="w-full max-w-md overflow-hidden rounded-[26px] border border-border/80 bg-card/90 shadow-xs backdrop-blur-md transition-colors hover:border-foreground/20">
            <div className="flex items-center gap-3 px-2.5 py-2">
              <a
                href={track.songUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${track.title} on Spotify`}
                className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border/60 bg-indigo-500/12 text-indigo-500 dark:bg-indigo-400/15 dark:text-indigo-400"
              >
                {track.albumImageUrl ? (
                  <img
                    src={track.albumImageUrl}
                    alt={track.album || track.title}
                    className={cn(
                      'size-full object-cover',
                      !reduceMotion && 'animate-[spin_12s_linear_infinite]'
                    )}
                  />
                ) : (
                  <Disc3Icon
                    className={cn(
                      'size-5',
                      !reduceMotion && 'animate-[spin_6s_linear_infinite]'
                    )}
                  />
                )}
              </a>

              <a
                href={track.songUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-w-0 flex-1"
              >
                <p className="truncate font-medium text-foreground text-sm leading-tight">
                  {track.title}
                </p>
                {subtitle && (
                  <p className="mt-0.5 truncate text-muted-foreground text-xs leading-tight">
                    {subtitle}
                  </p>
                )}
              </a>

              <div
                className="flex h-4 shrink-0 items-end gap-[2.5px] px-1"
                aria-hidden="true"
              >
                <span className="now-playing-bar h-2 w-[2.5px] rounded-full bg-muted-foreground/70" />
                <span className="now-playing-bar now-playing-bar--2 h-3.5 w-[2.5px] rounded-full bg-muted-foreground/70" />
                <span className="now-playing-bar now-playing-bar--3 h-2.5 w-[2.5px] rounded-full bg-muted-foreground/70" />
              </div>

              <button
                type="button"
                onClick={handlePrimaryAction}
                aria-label={
                  track.previewUrl
                    ? previewPlaying
                      ? 'Pause preview'
                      : 'Play preview'
                    : 'Open in Spotify'
                }
                title={
                  track.previewUrl
                    ? previewPlaying
                      ? 'Pause preview'
                      : 'Play 30s preview'
                    : 'Open in Spotify'
                }
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-foreground text-background transition-transform duration-150 hover:opacity-90 active:scale-95"
              >
                {previewPlaying ? (
                  <PauseIcon className="size-3.5 fill-current" />
                ) : (
                  <PlayIcon className="ml-0.5 size-3.5 fill-current" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                aria-expanded={expanded}
                aria-label={expanded ? 'Collapse details' : 'Expand details'}
                className="flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <ChevronDownIcon
                  className={cn(
                    'size-4 transition-transform duration-200',
                    expanded && 'rotate-180'
                  )}
                />
              </button>
            </div>

            <AnimatePresence initial={false}>
              {expanded && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                  className="overflow-hidden border-t border-border/60"
                >
                  <div className="space-y-2 px-4 py-3">
                    {track.durationMs > 0 && (
                      <div className="space-y-1">
                        <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-foreground/75 transition-[width] duration-500 ease-linear"
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between font-mono text-[11px] text-muted-foreground">
                          <span>{formatMs(elapsedMs)}</span>
                          <span>{formatMs(track.durationMs)}</span>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate text-muted-foreground">
                        Spotify · Live
                      </span>
                      <a
                        href={track.songUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 font-medium text-foreground underline-offset-4 hover:underline"
                      >
                        <span>Open in Spotify</span>
                        <ArrowUpRightIcon className="size-3.5" />
                      </a>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
