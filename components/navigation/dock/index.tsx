'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import {
  Dock,
  DockIcon,
  DockIconActiveDot,
} from '@/components/shared/compoenents/floating-dock';
import { DockNavItems } from '@/lib/config';
import { useSiteConfig } from '@/lib/providers/site-config';
import { cn } from '@/lib/utils';
import { iconLibrary } from '@/resources/icons';
import { ExternalLink } from 'lucide-react';
import ModeToggle from './mode-toggle';

const DOCK_AUTOHIDE_TIMEOUT = 5_000;

function BottomDock({ className }: { className: string }) {
  const [active, setActive] = useState(true);
  const pathname = usePathname() ?? '/';
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { socials, copy } = useSiteConfig();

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

  const visibleSocials = socials
    .filter((item) => item.link && item.essential !== false)
    .slice(0, 5);

  const isItemActive = (itemHref: string) => {
    if (itemHref === '/') {
      return pathname === '/';
    }
    return pathname === itemHref || pathname.startsWith(`${itemHref}/`);
  };

  const startTimeout = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        setActive(false);
      }, DOCK_AUTOHIDE_TIMEOUT);
    }
  };

  useEffect(() => {
    startTimeout();
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <div
      onMouseEnter={() => {
        setActive(true);
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
      }}
      onMouseLeave={() => {
        startTimeout();
      }}
      className={cn(
        '-translate-x-1/2 fixed bottom-0 left-1/2 z-40 h-[clamp(80px,10vh,200px)] w-full',
        className
      )}
    >
      <div className="mask-[linear-gradient(to_top,#000_25%,transparent)] pointer-events-none absolute top-0 left-0 h-full w-full backdrop-blur-sm [-webkit-mask-image:linear-gradient(to_top,#000_25%,transparent)]" />
      <Dock
        className={cn('transition-all duration-300', {
          '-bottom-18': !active,
        })}
      >
        {DockNavItems.map((item) => {
          const label = navLabelFor(item.key);
          return (
            <DockIcon key={item.href} title={label}>
              <Link href={item.href} aria-label={label}>
                <item.icon className="size-4" />
              </Link>
              {isItemActive(item.href) && (
                <DockIconActiveDot isActive={isItemActive(item.href)} />
              )}
            </DockIcon>
          );
        })}

        {visibleSocials.length > 0 && <DockSeperator />}

        {visibleSocials.map((item) => {
          const IconComponent =
            (item.icon && item.icon in iconLibrary
              ? iconLibrary[item.icon as keyof typeof iconLibrary]
              : null) ?? ExternalLink;
          const isExternal = !item.link.startsWith('mailto:');

          return (
            <DockIcon key={`${item.name}-${item.link}`} title={item.name}>
              <a
                href={item.link}
                target={isExternal ? '_blank' : undefined}
                rel={isExternal ? 'noopener noreferrer' : undefined}
                aria-label={item.name}
              >
                <IconComponent className="size-4" />
              </a>
            </DockIcon>
          );
        })}

        <DockSeperator />

        <DockIcon title={copy.navTheme}>
          <ModeToggle />
        </DockIcon>
      </Dock>
    </div>
  );
}

function DockSeperator() {
  return (
    <hr className="mask-gradient h-[36px] w-px shrink-0 border-0 bg-gray-400/50" />
  );
}

export default BottomDock;
