'use client';

import { copy, type SiteCopy } from '@/resources/copy';
import type { Person, Social } from '@/types';
import type { SiteLanguage } from '@/types/db.types';
import { createContext, useContext } from 'react';

export interface SiteConfigValue {
  person: Person;
  socials: Social;
  language: SiteLanguage;
  copy: SiteCopy;
}

const SiteConfigContext = createContext<SiteConfigValue | null>(null);

export function SiteConfigProvider({
  value,
  children,
}: {
  value: Omit<SiteConfigValue, 'copy'>;
  children: React.ReactNode;
}) {
  return (
    <SiteConfigContext.Provider
      value={{
        ...value,
        copy: copy[value.language] ?? copy.en,
      }}
    >
      {children}
    </SiteConfigContext.Provider>
  );
}

export function useSiteConfig(): SiteConfigValue {
  const ctx = useContext(SiteConfigContext);
  if (!ctx) {
    throw new Error('useSiteConfig must be used inside SiteConfigProvider');
  }
  return ctx;
}
