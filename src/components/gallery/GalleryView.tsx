"use client";

import { Media, MasonryGrid, Row, Text, ToggleButton } from "@once-ui-system/core";
import type { Gallery } from "@/types";
import { useMemo, useState } from "react";

export default function GalleryView({ images }: { images: Gallery["images"] }) {
  const [filter, setFilter] = useState<"all" | "image" | "video">("all");
  const visible = useMemo(
    () => images.filter((item) => filter === "all" || (item.type ?? "image") === filter),
    [images, filter],
  );

  return (
    <div style={{ width: "100%" }}>
      <Row gap="8" marginBottom="24" wrap>
        {(["all", "image", "video"] as const).map((value) => (
          <ToggleButton
            key={value}
            label={value === "all" ? "All" : value === "image" ? "Images" : "Videos"}
            selected={filter === value}
            onClick={() => setFilter(value)}
          />
        ))}
      </Row>
      {visible.length === 0 ? (
        <div style={{ minHeight: "40vh", display: "grid", placeItems: "center" }}>
          <Text variant="body-default-m" onBackground="neutral-weak" align="center">
            {filter === "image" ? "Belum ada gambar." : filter === "video" ? "Belum ada video." : "Belum ada media."}
          </Text>
        </div>
      ) : (
        <MasonryGrid columns={2} s={{ columns: 1 }}>
          {visible.map((item, index) =>
            (item.type ?? "image") === "video" ? (
              <video
                key={item.src}
                src={item.src}
                controls
                preload="metadata"
                style={{ width: "100%", borderRadius: "var(--radius-m)" }}
              />
            ) : (
              <Media
                enlarge
                priority={index < 10}
                sizes="(max-width: 560px) 100vw, 50vw"
                key={item.src}
                radius="m"
                aspectRatio={item.orientation === "horizontal" ? "16 / 9" : "3 / 4"}
                src={item.src}
                alt={item.alt}
              />
            ),
          )}
        </MasonryGrid>
      )}
    </div>
  );
}
