'use client';

import { resolveAvatarUrl } from '@/lib/avatar';
import { useSiteConfig } from '@/lib/providers/site-config';
import { UserIcon } from 'lucide-react';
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
  const { person, socials } = useSiteConfig();
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const fullName = [person.firstName, person.lastName]
    .filter(Boolean)
    .join(' ')
    .trim();
  const resolvedName = fullName || person.name;
  const resolvedSrc = resolveAvatarUrl(src ?? person.avatar, socials);
  const showImage = Boolean(resolvedSrc) && failedSrc !== resolvedSrc;
  const resolvedAlt = alt || `Profile of ${resolvedName}`;
  const initials = resolvedName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const sizeClass =
    size === 'sm' ? 'size-14' : size === 'lg' ? 'size-24' : 'size-20';
  const textSizeClass =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-xl' : 'text-lg';
  const iconSizeClass =
    size === 'sm' ? 'size-6' : size === 'lg' ? 'size-9' : 'size-8';

  return (
    <div className={`relative mx-[2px] my-[3px] shrink-0 ${sizeClass}`}>
      {showImage ? (
        <img
          src={resolvedSrc}
          fetchPriority="high"
          onError={() => setFailedSrc(resolvedSrc)}
          className="h-full w-full select-none rounded-full bg-secondary object-cover ring-1 ring-border ring-offset-2 ring-offset-background"
          alt={resolvedAlt}
        />
      ) : (
        <div
          aria-label={resolvedAlt}
          className={`flex h-full w-full select-none items-center justify-center rounded-full bg-secondary font-semibold text-foreground ring-1 ring-border ring-offset-2 ring-offset-background ${textSizeClass}`}
        >
          {initials ? (
            initials
          ) : (
            <UserIcon className={`text-muted-foreground ${iconSizeClass}`} />
          )}
        </div>
      )}
    </div>
  );
};
