"use client";

import { useSiteCopy } from "@/components/SiteDataProvider";
import type { Gallery } from "@/types";
import { Dialog, IconButton, MasonryGrid, Media, Row, Tag, Text, ToggleButton } from "@once-ui-system/core";
import { useEffect, useMemo, useState } from "react";

type FilterValue = "all" | "image" | "video";

function parseFilter(value: string | null): FilterValue {
  if (value === "image" || value === "video") return value;
  return "all";
}

export default function GalleryView({ images }: { images: Gallery["images"] }) {
  const c = useSiteCopy();
  const [filter, setFilter] = useState<FilterValue>("all");
  const [activeVideo, setActiveVideo] = useState<Gallery["images"][number] | null>(null);

  const counts = useMemo(() => {
    let image = 0;
    let video = 0;
    for (const item of images) {
      if ((item.type ?? "image") === "video") video++;
      else image++;
    }
    return { all: images.length, image, video };
  }, [images]);

  const hasBothTypes = counts.image > 0 && counts.video > 0;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initial = parseFilter(params.get("type"));
    if (initial !== "all" && (hasBothTypes || counts[initial] > 0)) {
      setFilter(initial);
    }
  }, [counts, hasBothTypes]);

  const selectFilter = (next: FilterValue) => {
    setFilter(next);
    const url = new URL(window.location.href);
    if (next === "all") url.searchParams.delete("type");
    else url.searchParams.set("type", next);
    window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
  };

  const visible = useMemo(
    () => images.filter((item) => filter === "all" || (item.type ?? "image") === filter),
    [images, filter],
  );

  const filterOptions: Array<{ value: FilterValue; label: string; count: number }> = [
    { value: "all", label: c.galleryFilterAll, count: counts.all },
    { value: "image", label: c.galleryFilterImages, count: counts.image },
    { value: "video", label: c.galleryFilterVideos, count: counts.video },
  ];

  const emptyMessage =
    filter === "image"
      ? c.galleryEmptyImages
      : filter === "video"
        ? c.galleryEmptyVideos
        : c.galleryEmptyMedia;

  return (
    <div style={{ width: "100%" }}>
      {(hasBothTypes || filter !== "all") && (
        <Row gap="8" marginBottom="24" wrap horizontal="center">
          {filterOptions.map((option) => (
            <ToggleButton
              key={option.value}
              size="m"
              label={`${option.label} (${option.count})`}
              selected={filter === option.value}
              onClick={() => selectFilter(option.value)}
            />
          ))}
        </Row>
      )}

      {visible.length === 0 ? (
        <div style={{ minHeight: "40vh", display: "grid", placeItems: "center" }}>
          <Text variant="body-default-m" onBackground="neutral-weak" align="center">
            {emptyMessage}
          </Text>
        </div>
      ) : (
        <MasonryGrid columns={2} s={{ columns: 1 }}>
          {visible.map((item, index) =>
            (item.type ?? "image") === "video" ? (
              <div
                key={`${item.src}-${index}`}
                style={{
                  position: "relative",
                  width: "100%",
                  borderRadius: "var(--radius-m)",
                  overflow: "hidden",
                  border: "1px solid var(--neutral-alpha-weak)",
                  background: "var(--surface-background)",
                }}
              >
                <video
                  src={item.src}
                  controls
                  playsInline
                  preload="metadata"
                  aria-label={item.alt || c.galleryVideoBadge}
                  style={{
                    width: "100%",
                    display: "block",
                    aspectRatio: item.orientation === "vertical" ? "3 / 4" : "16 / 9",
                    objectFit: "cover",
                    backgroundColor: "#000",
                  }}
                />
                <Row
                  gap="4"
                  vertical="center"
                  style={{
                    position: "absolute",
                    top: "8px",
                    right: "8px",
                    zIndex: 2,
                  }}
                >
                  <Tag size="s" variant="neutral">
                    {c.galleryVideoBadge}
                  </Tag>
                  <IconButton
                    size="s"
                    variant="secondary"
                    icon="arrowUpRightFromSquare"
                    aria-label={item.alt || c.galleryVideoBadge}
                    onClick={() => setActiveVideo(item)}
                  />
                </Row>
              </div>
            ) : (
              <Media
                enlarge
                priority={index < 10}
                sizes="(max-width: 560px) 100vw, 50vw"
                key={`${item.src}-${index}`}
                radius="m"
                aspectRatio={item.orientation === "horizontal" ? "16 / 9" : "3 / 4"}
                src={item.src}
                alt={item.alt}
              />
            ),
          )}
        </MasonryGrid>
      )}

      <Dialog
        isOpen={activeVideo !== null}
        onClose={() => setActiveVideo(null)}
        title={activeVideo?.alt || c.galleryVideoBadge}
      >
        {activeVideo && (
          <video
            src={activeVideo.src}
            controls
            autoPlay
            playsInline
            style={{
              width: "100%",
              maxHeight: "75vh",
              borderRadius: "var(--radius-m)",
              backgroundColor: "#000",
            }}
          />
        )}
      </Dialog>
    </div>
  );
}
