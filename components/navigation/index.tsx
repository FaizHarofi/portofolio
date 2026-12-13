'use client';

import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import BottomDock from './dock';

const ScrollTop = dynamic(() =>
  import('@/components/scroll-top').then((mod) => mod.ScrollTop)
);

export default function Navigation() {
  const pathname = usePathname() ?? '';
  if (pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <>
      <BottomDock className="hidden lg:block" />
      <ScrollTop />
    </>
  );
}
