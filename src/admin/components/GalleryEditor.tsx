"use client";

import { useI18n } from "@/admin/I18nProvider";
import { AdminApiError, saveSettings } from "@/admin/api";
import type { Gallery } from "@/types";
import {
  Button,
  Column,
  Heading,
  Input,
  Media,
  Row,
  Text,
  Textarea,
  ToggleButton,
} from "@once-ui-system/core";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { MediaPicker } from "./MediaPicker";
import { PanelSection } from "./PanelSection";

interface GalleryEditorProps {
  initial: Gallery;
}

export function GalleryEditor({ initial }: GalleryEditorProps) {
  const { t } = useI18n();
  const router = useRouter();

  const [gallery, setGallery] = useState<Gallery>(initial);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (mutate: (current: Gallery) => Gallery) => {
    setGallery(mutate);
    setSaved(false);
  };

  const patchImage = (index: number, patch: Partial<Gallery["images"][number]>) =>
    update((current) => ({
      ...current,
      images: current.images.map((image, i) => (i === index ? { ...image, ...patch } : image)),
    }));

  const moveImage = (index: number, delta: number) =>
    update((current) => {
      const target = index + delta;
      if (target < 0 || target >= current.images.length) return current;
      const images = [...current.images];
      const [moved] = images.splice(index, 1);
      images.splice(target, 0, moved);
      return { ...current, images };
    });

  const messageFor = (code: string) => {
    switch (code) {
      case "unauthorized":
        return t("error.unauthorized");
      default:
        return t("error.request");
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);

    try {
      await saveSettings({ gallery });
      setSaved(true);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof AdminApiError ? messageFor(caught.code) : t("error.request"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Column fillWidth gap="24" maxWidth="xl">
      <Row fillWidth horizontal="between" vertical="center" wrap gap="12">
        <Heading variant="display-strong-s">{t("gallery.title")}</Heading>
        <Row gap="8" wrap vertical="center">
          {saved && (
            <Text variant="body-default-s" onBackground="success-strong">
              {t("common.saved")}
            </Text>
          )}
          <Button type="button" loading={saving} onClick={handleSave}>
            {t("common.save")}
          </Button>
        </Row>
      </Row>

      {error && (
        <Text variant="body-default-s" onBackground="danger-strong">
          {error}
        </Text>
      )}

      <PanelSection title={t("settings.title")}>
        <Textarea
          id="gallery-description"
          label={t("gallery.pageDescription")}
          lines={2}
          value={gallery.description}
          onChange={(event) => update((c) => ({ ...c, description: event.target.value }))}
        />
      </PanelSection>

      <PanelSection title={t("gallery.meta")}>
        <Row horizontal="between" vertical="center" fillWidth>
          <Text variant="label-default-s">{t("common.images")}</Text>
          <Button
            size="s"
            variant="tertiary"
            type="button"
            prefixIcon="image"
            onClick={() => setPickerOpen(true)}
          >
            {t("gallery.new")}
          </Button>
        </Row>

        {gallery.images.length === 0 ? (
          <Text variant="body-default-xs" onBackground="neutral-weak">
            {t("gallery.empty")}
          </Text>
        ) : (
          <Column fillWidth gap="16">
            {gallery.images.map((image, index) => (
              <Column
                key={`${image.src}-${index}`}
                fillWidth
                gap="8"
                padding="12"
                border="neutral-alpha-weak"
                radius="m"
              >
                <Row
                  fillWidth
                  gap="12"
                  vertical="start"
                  s={{ direction: "column", vertical: "start" }}
                >
                  <Column style={{ width: "144px", flexShrink: 0 }}>
                    {(image.type ?? "image") === "video" ? (
                      <video src={image.src} controls preload="metadata" style={{ width: "100%" }} />
                    ) : (
                      <Media
                        src={image.src}
                        alt={image.alt || t("common.image")}
                        aspectRatio="4 / 3"
                        radius="s"
                        border="neutral-alpha-weak"
                        unoptimized
                        sizes="144px"
                      />
                    )}
                  </Column>
                  <Column fillWidth gap="8" minWidth="0">
                    <Column fillWidth gap="4">
                      <Input
                        id={`gallery-alt-${index}`}
                        label={t("gallery.alt")}
                        value={image.alt}
                        onChange={(event) => patchImage(index, { alt: event.target.value })}
                      />
                    </Column>
                    <Column fillWidth gap="4">
                      <Text variant="label-default-s">{t("gallery.type")}</Text>
                      <Row gap="8" wrap>
                        <ToggleButton
                          size="s"
                          label={t("gallery.image")}
                          selected={(image.type ?? "image") === "image"}
                          onClick={() => patchImage(index, { type: "image" })}
                        />
                        <ToggleButton
                          size="s"
                          label={t("gallery.video")}
                          selected={image.type === "video"}
                          onClick={() => patchImage(index, { type: "video" })}
                        />
                      </Row>
                      <Text variant="label-default-s" paddingTop="8">{t("gallery.orientation")}</Text>
                      <Row gap="8" wrap>
                        <ToggleButton
                          size="s"
                          label={t("gallery.horizontal")}
                          selected={image.orientation !== "vertical"}
                          onClick={() => patchImage(index, { orientation: "horizontal" })}
                        />
                        <ToggleButton
                          size="s"
                          label={t("gallery.vertical")}
                          selected={image.orientation === "vertical"}
                          onClick={() => patchImage(index, { orientation: "vertical" })}
                        />
                      </Row>
                    </Column>
                    <Row gap="8" wrap>
                      <ToggleButton
                        size="s"
                        prefixIcon={image.hidden ? "eyeOff" : "eye"}
                        label={image.hidden ? t("common.disabled") : t("common.enabled")}
                        selected={!image.hidden}
                        onClick={() => patchImage(index, { hidden: !image.hidden })}
                      />
                      <Button
                        size="s"
                        variant="secondary"
                        type="button"
                        onClick={() => moveImage(index, -1)}
                      >
                        {t("common.moveUp")}
                      </Button>
                      <Button
                        size="s"
                        variant="secondary"
                        type="button"
                        onClick={() => moveImage(index, 1)}
                      >
                        {t("common.moveDown")}
                      </Button>
                      <Button
                        size="s"
                        variant="tertiary"
                        type="button"
                        onClick={() =>
                          update((c) => ({
                            ...c,
                            images: c.images.filter((_, i) => i !== index),
                          }))
                        }
                      >
                        {t("common.delete")}
                      </Button>
                    </Row>
                  </Column>
                </Row>
              </Column>
            ))}
          </Column>
        )}
      </PanelSection>

      <MediaPicker
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(url) =>
          update((c) => ({
            ...c,
            images: [...c.images, { src: url, alt: "", orientation: "horizontal" }],
          }))
        }
      />
    </Column>
  );
}
