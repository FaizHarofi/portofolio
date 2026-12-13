'use client';

import { useSiteConfig } from '@/lib/providers/site-config';
import { useState } from 'react';

export const ProfileImage = ({
  src,
  alt,
  size = 'md',
}: {
  src?: string;
  alt?: string;
  size?: 'sm' | 'md' | 'lg';
}) => {
  const { person } = useSiteConfig();
  const [failed, setFailed] = useState(false);

  const resolvedSrc = src || person.avatar || 'https://github.com/FaizHarofi.png';
  const resolvedAlt = alt || `Profile of ${person.name}`;
  const initials = person.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const sizeClass =
    size === 'sm' ? 'size-14' : size === 'lg' ? 'size-24' : 'size-20';

  return (
    <div className={`relative mx-[2px] my-[3px] shrink-0 ${sizeClass}`}>
      {!failed ? (
        <img
          src={resolvedSrc}
          fetchPriority="high"
          onError={() => setFailed(true)}
          className="h-full w-full select-none rounded-full bg-secondary object-cover ring-1 ring-border ring-offset-2 ring-offset-background"
          alt={resolvedAlt}
        />
      ) : (
        <div
          aria-label={resolvedAlt}
          className="flex h-full w-full select-none items-center justify-center rounded-full bg-secondary font-semibold text-foreground text-lg ring-1 ring-border ring-offset-2 ring-offset-background"
        >
          {initials || 'FH'}
        </div>
      )}
    </div>
  );
};
