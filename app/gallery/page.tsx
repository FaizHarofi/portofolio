import { FloatingHeader } from '@/components/navigation/floating-header';
import { GalleryView } from '@/components/portfolio/GalleryView';
import { ScrollArea } from '@/components/scroll-area';
import Info from '@/features/home/components/info';
import { getGallery, getPageTitle } from '@/lib/data/content';
import { getSiteLanguage } from '@/lib/data/settings';
import { baseURL } from '@/resources';
import { copy } from '@/resources/copy';
import { ImagesIcon } from 'lucide-react';
import type { Metadata } from 'next/types';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const [gallery, language] = await Promise.all([
    getGallery(),
    getSiteLanguage(),
  ]);
  const title = await getPageTitle(copy[language].navGallery);
  return {
    title,
    description: gallery.description,
    alternates: {
      canonical: '/gallery',
    },
    openGraph: {
      title,
      description: gallery.description,
      url: `${baseURL}/gallery`,
      type: 'website',
    },
  };
}

export default async function GalleryPage() {
  const [gallery, language] = await Promise.all([
    getGallery(),
    getSiteLanguage(),
  ]);
  const t = copy[language] ?? copy.en;
  const items = (gallery.images ?? []).filter((item) => !item.hidden);

  return (
    <>
      <Info show={['time', 'screen']} />
      <ScrollArea useScrollAreaId>
        <FloatingHeader title={t.navGallery} />
        {items.length === 0 ? (
          <div
            data-empty-state
            className="flex min-h-[calc(100dvh-3rem)] w-full flex-col items-center justify-center px-6 text-center lg:min-h-dvh lg:pb-16"
          >
            <div data-page-enter className="flex flex-col items-center gap-3">
              <div className="flex size-12 items-center justify-center rounded-2xl border border-border bg-muted/50 text-muted-foreground">
                <ImagesIcon className="size-5" />
              </div>
              <p className="font-medium text-base text-foreground">
                {t.emptyGallery}
              </p>
              <p className="max-w-sm text-muted-foreground text-sm">
                {t.emptyGalleryHint}
              </p>
            </div>
          </div>
        ) : (
          <div className="layout content-wrapper relative z-10 mb-24">
            <div className="space-y-8">
              <header className="space-y-1">
                <h1 className="font-semibold text-2xl tracking-tight sm:text-3xl">
                  {t.navGallery}
                </h1>
              </header>
              <GalleryView
                items={items}
                labels={{
                  all: t.galleryFilterAll,
                  images: t.galleryFilterImages,
                  videos: t.galleryFilterVideos,
                }}
              />
            </div>
          </div>
        )}
      </ScrollArea>
    </>
  );
}
