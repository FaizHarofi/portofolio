'use client';

import { ArrowLeftIcon } from 'lucide-react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { memo, useEffect, useMemo, useState } from 'react';
import Balancer from 'react-wrap-balancer';

import { MOBILE_SCROLL_THRESHOLD, SCROLL_AREA_ID } from '@/config/site';
import { Button } from '@repo/design-system/components/ui/button';
import ModeToggle from './dock/mode-toggle';

const MobileDrawer = dynamic(() =>
  import('@/components/navigation/mobile-drawer').then(
    (mod) => mod.MobileDrawer
  )
);

export const FloatingHeader = memo(
  ({
    scrollTitle,
    title,
  }: {
    className?: string;
    scrollTitle?: string;
    title?: string;
    children?: React.ReactNode;
  }) => {
    const [transformValues, setTransformValues] = useState({
      translateY: 0,
      opacity: scrollTitle ? 0 : 1,
    });
    const pathname = usePathname() ?? '/';

    const goBack = pathname.split('/').filter(Boolean).length > 1;
    const goBackLink =
      '/' + pathname.split('/').filter(Boolean).slice(0, -1).join('/');

    useEffect(() => {
      const scrollAreaElem = document.querySelector(`#${SCROLL_AREA_ID}`);

      const onScroll = (e: Event) => {
        const target = e.target as HTMLElement;
        const scrollY = target.scrollTop;

        const translateY = Math.max(100 - scrollY, 0);
        const opacity = Math.min(
          Math.max(
            (scrollY -
              MOBILE_SCROLL_THRESHOLD *
                (MOBILE_SCROLL_THRESHOLD / Math.max(scrollY ** 2 / 100, 1))) /
              100,
            0
          ),
          1
        );

        setTransformValues({ translateY, opacity });
      };

      if (scrollTitle) {
        scrollAreaElem?.addEventListener('scroll', onScroll, {
          passive: true,
        });
      }
      return () => scrollAreaElem?.removeEventListener('scroll', onScroll);
    }, [scrollTitle]);

    const memoizedBalancer = useMemo(
      () => (
        <Balancer ratio={0.35}>
          <span className="line-clamp-1 font-semibold tracking-tight">
            {title}
          </span>
        </Balancer>
      ),
      [title]
    );

    return (
      <header className="sticky inset-x-0 top-0 z-40 mx-auto flex h-12 w-full shrink-0 items-center overflow-hidden border-b bg-background/85 font-medium text-sm backdrop-blur-md lg:hidden">
        <div className="flex size-full items-center px-3">
          <div className="flex w-full items-center justify-between gap-2">
            <div className="flex flex-1 items-center gap-1">
              {goBack ? (
                <Button
                  variant="ghost"
                  size="icon"
                  className="shrink-0"
                  asChild
                >
                  <Link href={goBackLink} title="Go back">
                    <ArrowLeftIcon size={16} />
                  </Link>
                </Button>
              ) : (
                <MobileDrawer />
              )}
              <div className="flex flex-1 items-center justify-between overflow-hidden">
                {scrollTitle && (
                  <span
                    className="line-clamp-1 font-semibold tracking-tight transition-opacity"
                    style={{
                      transform: `translateY(${transformValues.translateY}%)`,
                      opacity: transformValues.opacity,
                    }}
                  >
                    {scrollTitle}
                  </span>
                )}
                {title && memoizedBalancer}
              </div>
              <div className="flex size-8 shrink-0 items-center justify-center rounded-full">
                <ModeToggle />
              </div>
            </div>
          </div>
        </div>
      </header>
    );
  }
);

FloatingHeader.displayName = 'FloatingHeader';
