'use client';

import { SCROLL_AREA_ID } from '@/config/site';
import { useEffect, useState } from 'react';

export function ReadingProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = document.getElementById(SCROLL_AREA_ID);
    const update = () => {
      if (el) {
        const scrollable = el.scrollHeight - el.clientHeight;
        setProgress(scrollable > 0 ? Math.min(100, (el.scrollTop / scrollable) * 100) : 0);
      } else {
        const scrollable =
          document.documentElement.scrollHeight - window.innerHeight;
        setProgress(
          scrollable > 0 ? Math.min(100, (window.scrollY / scrollable) * 100) : 0
        );
      }
    };

    update();
    el?.addEventListener('scroll', update, { passive: true });
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      el?.removeEventListener('scroll', update);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 bg-transparent"
    >
      <div
        className="h-full bg-foreground transition-[width] duration-100 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}
