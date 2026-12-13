'use client';

import Info from '@/features/home/components/info';
import { useSiteConfig } from '@/lib/providers/site-config';
import { Button } from '@repo/design-system/components/ui/button';
import Link from 'next/link';

export default function NotFound() {
  const { copy } = useSiteConfig();

  return (
    <div className="flex h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <Info show={['time', 'screen']} />
      <div data-page-enter className="flex flex-col items-center gap-4">
        <p className="font-mono text-muted-foreground text-sm">404</p>
        <h1 className="font-semibold text-2xl tracking-tight sm:text-3xl">
          {copy.notFoundTitle}
        </h1>
        <p className="max-w-md text-muted-foreground text-sm">
          {copy.notFoundDescription}
        </p>
        <Button variant="outline" asChild className="mt-2">
          <Link href="/">{copy.backHome}</Link>
        </Button>
      </div>
    </div>
  );
}
