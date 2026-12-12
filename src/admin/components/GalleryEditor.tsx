"use client";

import { useI18n } from "@/admin/I18nProvider";
import { AdminApiError, saveSettings } from "@/admin/api";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Field,
  Input,
  Switch,
  Textarea,
} from "@/admin/ui";
import { mediaKind } from "@/lib/media";
import type { Gallery } from "@/types";
import classNames from "classnames";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Check,
  Image as ImageIcon,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { MediaPicker } from "./MediaPicker";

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
    <div className="sa-stack">
      <div className="sa-page-header">
        <div>
          <h1 className="sa-page-title">{t("gallery.title")}</h1>
          <p className="sa-page-subtitle">
            {gallery.images.length} {t("dashboard.itemsUnit")}
          </p>
        </div>
        <div className="sa-row">
          {saved && (
            <Badge variant="success">
              <Check size={12} />
              {t("common.saved")}
            </Badge>
          )}
          <Button loading={saving} onClick={handleSave}>
            {!saving && <Save />}
            {t("common.save")}
          </Button>
        </div>
      </div>

      {error && (
        <Alert variant="destructive" icon={<AlertCircle />}>
          <span>{error}</span>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t("gallery.meta")}</CardTitle>
        </CardHeader>
        <CardContent>
          <Field id="gallery-description" label={t("gallery.pageDescription")}>
            <Textarea
              id="gallery-description"
              rows={2}
              value={gallery.description}
              onChange={(event) => update((c) => ({ ...c, description: event.target.value }))}
            />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader row>
          <CardTitle>{t("gallery.items")}</CardTitle>
          <Button size="sm" variant="outline" onClick={() => setPickerOpen(true)}>
            <Plus />
            {t("gallery.new")}
          </Button>
        </CardHeader>
        <CardContent>
          {gallery.images.length === 0 ? (
            <div
              className="sa-stack-sm"
              style={{
                border: "1px dashed var(--sa-border)",
                borderRadius: "var(--sa-radius-md)",
                padding: "36px 16px",
                alignItems: "center",
              }}
            >
              <ImageIcon size={22} className="sa-muted" />
              <span className="sa-text-sm sa-muted">{t("gallery.empty")}</span>
            </div>
          ) : (
            <div className="sa-stack">
              {gallery.images.map((image, index) => (
                <div
                  key={`${image.src}-${index}`}
                  style={{
                    border: "1px solid var(--sa-border)",
                    borderRadius: "var(--sa-radius-md)",
                    padding: 14,
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 16,
                    alignItems: "flex-start",
                  }}
                >
                  <div
                    style={{
                      width: 156,
                      aspectRatio: "4 / 3",
                      borderRadius: "var(--sa-radius-sm)",
                      overflow: "hidden",
                      border: "1px solid var(--sa-border)",
                      background: "#000",
                      flexShrink: 0,
                    }}
                  >
                    {(image.type ?? "image") === "video" ? (
                      <video
                        src={image.src}
                        controls
                        playsInline
                        preload="metadata"
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    ) : (
                      <img
                        src={image.src}
                        alt={image.alt || t("common.image")}
                        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                      />
                    )}
                  </div>

                  <div className="sa-stack-sm" style={{ flex: 1, minWidth: 220 }}>
                    <Field id={`gallery-alt-${index}`} label={t("gallery.alt")}>
                      <Input
                        id={`gallery-alt-${index}`}
                        compact
                        value={image.alt}
                        onChange={(event) => patchImage(index, { alt: event.target.value })}
                      />
                    </Field>

                    <div className="sa-row-wrap" style={{ gap: 16 }}>
                      <div className="sa-stack-xs">
                        <span className="sa-text-xs sa-muted">{t("gallery.type")}</span>
                        <div className="sa-tabs-list">
                          <button
                            type="button"
                            className={classNames(
                              "sa-tabs-trigger",
                              (image.type ?? "image") === "image" && "sa-tabs-trigger--active",
                            )}
                            onClick={() => patchImage(index, { type: "image" })}
                          >
                            {t("gallery.image")}
                          </button>
                          <button
                            type="button"
                            className={classNames(
                              "sa-tabs-trigger",
                              image.type === "video" && "sa-tabs-trigger--active",
                            )}
                            onClick={() => patchImage(index, { type: "video" })}
                          >
                            {t("gallery.video")}
                          </button>
                        </div>
                      </div>

                      <div className="sa-stack-xs">
                        <span className="sa-text-xs sa-muted">{t("gallery.orientation")}</span>
                        <div className="sa-tabs-list">
                          <button
                            type="button"
                            className={classNames(
                              "sa-tabs-trigger",
                              image.orientation !== "vertical" && "sa-tabs-trigger--active",
                            )}
                            onClick={() => patchImage(index, { orientation: "horizontal" })}
                          >
                            {t("gallery.horizontal")}
                          </button>
                          <button
                            type="button"
                            className={classNames(
                              "sa-tabs-trigger",
                              image.orientation === "vertical" && "sa-tabs-trigger--active",
                            )}
                            onClick={() => patchImage(index, { orientation: "vertical" })}
                          >
                            {t("gallery.vertical")}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="sa-row-between" style={{ paddingTop: 4 }}>
                      <div className="sa-row">
                        <Switch
                          checked={!image.hidden}
                          label={image.hidden ? t("common.disabled") : t("common.enabled")}
                          onCheckedChange={(checked) => patchImage(index, { hidden: !checked })}
                        />
                        <span className="sa-text-xs sa-muted">
                          {image.hidden ? t("common.disabled") : t("common.enabled")}
                        </span>
                      </div>

                      <div className="sa-row" style={{ gap: 6 }}>
                        <Button
                          size="icon-sm"
                          variant="outline"
                          disabled={index === 0}
                          aria-label={t("common.moveUp")}
                          title={t("common.moveUp")}
                          onClick={() => moveImage(index, -1)}
                        >
                          <ArrowUp />
                        </Button>
                        <Button
                          size="icon-sm"
                          variant="outline"
                          disabled={index === gallery.images.length - 1}
                          aria-label={t("common.moveDown")}
                          title={t("common.moveDown")}
                          onClick={() => moveImage(index, 1)}
                        >
                          <ArrowDown />
                        </Button>
                        <Button
                          size="icon-sm"
                          variant="ghost"
                          style={{ color: "var(--sa-destructive)" }}
                          aria-label={t("common.delete")}
                          title={t("common.delete")}
                          onClick={() =>
                            update((c) => ({
                              ...c,
                              images: c.images.filter((_, i) => i !== index),
                            }))
                          }
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <MediaPicker
        isOpen={pickerOpen}
        title={t("media.chooseMedia")}
        onClose={() => setPickerOpen(false)}
        onSelect={(url) => {
          const detectedType =
            mediaKind({ name: url.split("?")[0] ?? url, mimeType: null }) === "video"
              ? "video"
              : "image";
          update((c) => ({
            ...c,
            images: [
              ...c.images,
              { src: url, type: detectedType, alt: "", orientation: "horizontal" },
            ],
          }));
        }}
      />
    </div>
  );
}
