import { EmptyState } from "@/components";
import GalleryView from "@/components/gallery/GalleryView";
import { getGallery, getPageTitle, getPerson } from "@/lib/data/content";
import { getSiteLanguage } from "@/lib/data/settings";
import { baseURL, copy } from "@/resources";
import { Flex, Meta, Schema } from "@once-ui-system/core";

export async function generateMetadata() {
  const c = copy[await getSiteLanguage()];
  const gallery = await getGallery();
  const title = await getPageTitle(c.galleryTitle);

  return Meta.generate({
    title,
    description: gallery.description,
    baseURL: baseURL,
    image: `/api/og/generate?title=${encodeURIComponent(title)}`,
    path: gallery.path,
  });
}

export default async function Gallery() {
  const c = copy[await getSiteLanguage()];
  const [person, gallery] = await Promise.all([getPerson(), getGallery()]);
  const title = await getPageTitle(c.galleryTitle);
  const images = gallery.images.filter((image) => !image.hidden);

  return (
    <Flex maxWidth="l" fillWidth>
      <Schema
        as="webPage"
        baseURL={baseURL}
        title={title}
        description={gallery.description}
        path={gallery.path}
        image={`/api/og/generate?title=${encodeURIComponent(title)}`}
        author={{
          name: person.name,
          url: `${baseURL}${gallery.path}`,
          image: `${baseURL}${person.avatar}`,
        }}
      />
      {images.length > 0 ? (
        <GalleryView images={images} />
      ) : (
        <EmptyState
          fillWidth
          vertical="center"
          style={{ minHeight: "70vh" }}
          title={c.emptyGallery}
          description={c.emptyGalleryHint}
        />
      )}
    </Flex>
  );
}
