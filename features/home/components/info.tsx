'use client';

import { useTime, useWindowSize } from '@/lib/hooks';
import { useSiteConfig } from '@/lib/providers/site-config';
import { cn } from '@/lib/utils';
import {
  type TargetAndTransition,
  type Transition,
  motion,
} from 'motion/react';

const fadeIn: {
  initial: TargetAndTransition;
  animate: TargetAndTransition;
  transition: Transition;
} = {
  initial: { opacity: 0, x: -20 },
  animate: { opacity: 1, x: 0 },
  transition: { duration: 0.6, ease: 'easeOut' },
};

export default function Info({ show }: { show: string[] }) {
  const { width } = useWindowSize();

  if (width < 1000) {
    return null;
  }

  return (
    <>
      {show.includes('time') && <Time className="top-4 left-4" />}
      {show.includes('screen') && <ScreenSize className="bottom-4 left-4" />}
    </>
  );
}

export function Time({ className }: { className?: string }) {
  const { person, language } = useSiteConfig();
  const timeZone = person.location?.includes('/')
    ? person.location
    : 'Asia/Jakarta';
  const time = useTime(timeZone, language);

  return (
    <motion.div
      className={cn(
        'pointer-events-none fixed top-4 left-4 z-50 font-mono text-muted-foreground text-xs tracking-wider',
        className
      )}
      initial={fadeIn.initial}
      animate={fadeIn.animate}
      transition={fadeIn.transition}
    >
      {time}
    </motion.div>
  );
}

export function ScreenSize({ className }: { className?: string }) {
  const { width, height } = useWindowSize();

  return (
    <motion.div
      className={cn(
        'pointer-events-none fixed bottom-4 left-4 z-50 font-mono text-muted-foreground text-xs tracking-wider',
        className
      )}
      initial={fadeIn.initial}
      animate={fadeIn.animate}
      transition={fadeIn.transition}
    >
      {width} × {height}
    </motion.div>
  );
}
