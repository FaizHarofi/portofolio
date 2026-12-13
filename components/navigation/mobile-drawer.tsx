'use client';

import {
  ArrowUpRightIcon,
  AtSignIcon,
  CommandIcon,
  ExternalLink,
  UserIcon,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { memo, useState } from 'react';

import { resolveAvatarUrl } from '@/lib/avatar';
import { DockNavItems } from '@/lib/config';
import { useMounted } from '@/lib/hooks/use-mounted';
import { useSiteConfig } from '@/lib/providers/site-config';
import { cn } from '@/lib/utils';
import { iconLibrary } from '@/resources/icons';
import { Button } from '@repo/design-system/components/ui/button';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from '@repo/design-system/components/ui/drawer';
import { VisuallyHidden } from '@repo/design-system/components/ui/visually-hidden';

export function MobileDrawer() {
  const [open, setOpen] = useState(false);
  const [failedAvatarSrc, setFailedAvatarSrc] = useState<string | null>(null);
  const mounted = useMounted();
  const { person, socials, copy } = useSiteConfig();

  const navLabelFor = (key: (typeof DockNavItems)[number]['key']) => {
    switch (key) {
      case 'home':
        return copy.navHome;
      case 'about':
        return copy.navAbout;
      case 'projects':
        return copy.navWork;
      case 'blog':
        return copy.navBlog;
      case 'gallery':
        return copy.navGallery;
    }
  };

  const visibleSocials = socials.filter(
    (item) => item.link && item.essential !== false
  );

  if (!mounted) {
    return (
      <Button variant="ghost" size="icon" title="Toggle drawer">
        <CommandIcon size={16} />
      </Button>
    );
  }

  const fullName = [person.firstName, person.lastName]
    .filter(Boolean)
    .join(' ')
    .trim();
  const displayName = person.name?.trim() || fullName;
  const avatarSrc = resolveAvatarUrl(person.avatar, socials);
  const showAvatarImage = Boolean(avatarSrc) && failedAvatarSrc !== avatarSrc;
  const initials = (fullName || displayName)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <Button variant="ghost" size="icon" title="Toggle drawer">
          <CommandIcon size={16} />
        </Button>
      </DrawerTrigger>
      <DrawerContent className="h-4/5">
        <VisuallyHidden asChild>
          <DrawerTitle>Navigation Menu</DrawerTitle>
        </VisuallyHidden>
        <VisuallyHidden asChild>
          <DrawerDescription>
            Navigate through the website sections and social links
          </DrawerDescription>
        </VisuallyHidden>
        <div className="overflow-y-auto p-4">
          <div className="flex w-full flex-col space-y-4 text-sm">
            <div className="flex flex-col gap-4">
              <Link
                href="/"
                className="link-card inline-flex items-center gap-3 p-2"
                onClick={() => setOpen(false)}
              >
                {showAvatarImage ? (
                  <img
                    src={avatarSrc}
                    alt={displayName}
                    width={40}
                    height={40}
                    loading="lazy"
                    onError={() => setFailedAvatarSrc(avatarSrc)}
                    className="size-10 rounded-full border object-cover shadow-xs"
                  />
                ) : (
                  <span
                    aria-label={displayName}
                    className="flex size-10 shrink-0 select-none items-center justify-center rounded-full border bg-secondary font-semibold text-foreground text-xs shadow-xs"
                  >
                    {initials || (
                      <UserIcon className="size-4 text-muted-foreground" />
                    )}
                  </span>
                )}
                <div className="flex flex-col">
                  <span className="font-semibold tracking-tight">
                    {displayName}
                  </span>
                  <span className="text-neutral-600 text-xs dark:text-neutral-400">
                    {person.role}
                  </span>
                </div>
              </Link>
              <div className="flex flex-col gap-1">
                {DockNavItems.map((link) => (
                  <NavigationLink
                    key={link.href}
                    href={link.href}
                    label={navLabelFor(link.key)}
                    icon={<link.icon className="h-4 w-4" />}
                    onClose={() => setOpen(false)}
                  />
                ))}
              </div>
            </div>

            {visibleSocials.length > 0 && (
              <>
                <hr className="border-neutral-200 dark:border-neutral-800" />
                <div className="flex flex-col gap-2 text-sm">
                  <span className="px-2 font-medium text-neutral-600 text-xs leading-relaxed dark:text-neutral-400">
                    {copy.navSocial}
                  </span>
                  <div className="flex flex-col gap-1">
                    {visibleSocials.map((profile) => {
                      const IconComponent =
                        (profile.icon && profile.icon in iconLibrary
                          ? iconLibrary[profile.icon as keyof typeof iconLibrary]
                          : null) ?? ExternalLink;
                      return (
                        <NavigationLink
                          key={`${profile.name}-${profile.link}`}
                          href={profile.link}
                          label={profile.name}
                          icon={<IconComponent className="h-4 w-4" />}
                          onClose={() => setOpen(false)}
                        />
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}

export const NavigationLink = memo(
  ({
    href,
    label,
    icon,
    onClose,
  }: {
    href: string;
    label: string;
    icon?: React.ReactNode;
    onClose: () => void;
  }) => {
    const pathname = usePathname() ?? '/';
    const iconCmp = icon ?? <AtSignIcon size={16} />;

    const isInternal = href.startsWith('/');
    if (!isInternal) {
      return (
        <a
          href={href}
          target={href.startsWith('mailto:') ? undefined : '_blank'}
          rel={href.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
          className="flex items-center justify-between gap-2 rounded-lg p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          onClick={onClose}
        >
          <span className="inline-flex items-center gap-2 font-medium">
            {iconCmp}
            {label}
          </span>
          <ArrowUpRightIcon size={16} />
        </a>
      );
    }

    const isActive =
      href === '/'
        ? pathname === '/'
        : pathname === href || pathname.startsWith(`${href}/`);

    return (
      <Link
        href={href}
        className={cn(
          'group flex items-center justify-between rounded-lg p-2',
          isActive
            ? 'bg-neutral-900 text-white dark:bg-neutral-800'
            : 'hover:bg-neutral-100 dark:hover:bg-neutral-800'
        )}
        onClick={onClose}
      >
        <span className="flex items-center gap-2">
          {iconCmp}
          <span className="font-medium">{label}</span>
        </span>
      </Link>
    );
  }
);

NavigationLink.displayName = 'NavigationLink';
