'use client';

import type { Person, Social } from '@/types';
import type { SiteLanguage } from '@/types/db.types';
import { DesignSystemProvider } from '@repo/design-system';
import { Provider as JotaiProvider } from 'jotai';
import { SiteConfigProvider } from './site-config';

export function Providers({
  children,
  person,
  socials,
  language,
}: {
  children: React.ReactNode;
  person: Person;
  socials: Social;
  language: SiteLanguage;
}) {
  return (
    <DesignSystemProvider>
      <JotaiProvider>
        <SiteConfigProvider value={{ person, socials, language }}>
          {children}
        </SiteConfigProvider>
      </JotaiProvider>
    </DesignSystemProvider>
  );
}
