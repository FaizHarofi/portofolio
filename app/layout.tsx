import { fontMono, fontX } from '@/lib/fonts';
import { cn } from '@/lib/utils';
import type { Metadata, Viewport } from 'next';
import type React from 'react';

import '@/design-system/styles/globals.css';
import '@/resources/rich-text.scss';

import Navigation from '@/components/navigation';
import { PageTransition } from '@/components/navigation/page-transition';
import { META_THEME_COLORS } from '@/config/site';
import { resolveAvatarUrl } from '@/lib/avatar';
import { getFullName, getPerson, getSocial } from '@/lib/data/content';
import { getSiteLanguage } from '@/lib/data/settings';
import { Providers } from '@/lib/providers';
import { baseURL } from '@/resources';

export const viewport: Viewport = {
  themeColor: META_THEME_COLORS.light,
  width: 'device-width',
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const [person, socials, language] = await Promise.all([
    getPerson(),
    getSocial(),
    getSiteLanguage(),
  ]);
  const fullName = getFullName(person);
  const displayName = person.name?.trim() || fullName;
  const avatarUrl = resolveAvatarUrl(person.avatar, socials);
  const title = `${displayName} — MyPortofolio`;
  const description = `Portfolio website showcasing ${fullName}'s work as a ${person.role}.`;

  return {
    title: {
      template: `%s`,
      default: title,
    },
    description,
    metadataBase: new URL(baseURL),
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      title,
      description,
      siteName: 'MyPortofolio',
      type: 'website',
      locale: language === 'id' ? 'id_ID' : 'en_US',
      url: baseURL,
      ...(avatarUrl ? { images: [{ url: avatarUrl, alt: fullName }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(avatarUrl ? { images: [avatarUrl] } : {}),
    },
  };
}

const darkModeScript = String.raw`
  try {
    if (localStorage.theme === 'dark' || ((!('theme' in localStorage) || localStorage.theme === 'system') && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '${META_THEME_COLORS.dark}')
    }
  } catch (_) {}

  try {
    if (/(Mac|iPhone|iPod|iPad)/i.test(navigator.platform)) {
      document.documentElement.classList.add('os-macos')
    }
  } catch (_) {}
`;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [person, socials, language] = await Promise.all([
    getPerson(),
    getSocial(),
    getSiteLanguage(),
  ]);

  return (
    <html
      lang={language}
      className={cn(fontX.variable, fontMono.variable, 'scroll-smooth')}
      suppressHydrationWarning
    >
      <head>
        <link rel="icon" href="data:," />
        <script
          type="text/javascript"
          dangerouslySetInnerHTML={{ __html: darkModeScript }}
        />
      </head>
      <body suppressHydrationWarning>
        <Providers person={person} socials={socials} language={language}>
          <Navigation />
          <main
            id="main-content"
            vaul-drawer-wrapper=""
            className="relative min-h-screen w-full bg-background"
          >
            <PageTransition>{children}</PageTransition>
          </main>
        </Providers>
      </body>
    </html>
  );
}
