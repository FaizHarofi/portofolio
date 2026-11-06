"use client";

import { useI18n } from "@/admin/I18nProvider";
import { AdminApiError, savePost } from "@/admin/api";
import { documentToHtml } from "@/admin/editor";
import {
  type MediaRef,
  type PostRow,
  type PostType,
  type TeamMember,
  isMdxContent,
} from "@/types/db.types";
import { Button, Column, Heading, Input, Media, Row, Text, Textarea } from "@once-ui-system/core";
import type { JSONContent } from "@tiptap/core";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { slugify } from "transliteration";
import { Editor } from "./Editor";
import { MediaPicker } from "./MediaPicker";

interface PostEditorProps {
  type: PostType;
  initial?: PostRow;
}

interface FormState {
  title: string;
  slug: string;
  subtitle: string;
  summary: string;
  tag: string;
  cover_image: string;
  published_at: string;
  link: string;
}

function initialState(post?: PostRow): FormState {
  return {
    title: post?.title ?? "",
    slug: post?.slug ?? "",
    subtitle: post?.subtitle ?? "",
    summary: post?.summary ?? "",
    tag: post?.tag ?? "",
    cover_image: post?.cover_image ?? "",
    published_at: post?.published_at ?? "",
    link: post?.link ?? "",
  };
}

export function PostEditor({ type, initial }: PostEditorProps) {
  const { t } = useI18n();
  const router = useRouter();

  const [form, setForm] = useState<FormState>(() => initialState(initial));
  const [content, setContent] = useState<JSONContent | null>(
    isMdxContent(initial?.content) ? null : ((initial?.content as JSONContent | null) ?? null),
  );
  const [mode, setMode] = useState<"rich" | "mdx">(isMdxContent(initial?.content) ? "mdx" : "rich");
  const [mdxSource, setMdxSource] = useState<string>(
    isMdxContent(initial?.content) ? initial.content.source : "",
  );
  const [team, setTeam] = useState<TeamMember[]>(initial?.team ?? []);
  const [images, setImages] = useState<MediaRef[]>(initial?.images ?? []);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial));
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<"cover" | "gallery">("cover");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const basePath = type === "project" ? "/admin/project" : "/admin/blog";

  const update = (key: keyof FormState, value: string) => {
    setForm((current) => {
      const next = { ...current, [key]: value };

      if (key === "title" && !slugTouched) {
        next.slug = slugify(value);
      }

      return next;
    });
  };

  const messageFor = (code: string) => {
    if (code.startsWith("duplicate key")) return t("editor.slugTaken");
    switch (code) {
      case "invalid-slug":
        return t("error.invalidSlug");
      case "invalid-title":
        return t("error.invalidTitle");
      case "unauthorized":
        return t("error.unauthorized");
      case "not-found":
        return t("error.notFound");
      default:
        return t("error.request");
    }
  };

  const handleSave = async (status: "draft" | "published") => {
    setSaving(true);
    setError(null);

    try {
      const payload: Record<string, unknown> = {
        type,
        status,
        title: form.title,
        slug: form.slug || slugify(form.title),
        subtitle: form.subtitle,
        summary: form.summary,
        tag: form.tag,
        cover_image: form.cover_image,
        published_at: form.published_at,
        ...(mode === "mdx"
          ? { content: { kind: "mdx", source: mdxSource }, content_html: null }
          : { content: content ?? undefined, content_html: documentToHtml(content) }),
      };

      if (type === "project") {
        payload.link = form.link;
        payload.team = team;
        const gallery: MediaRef[] = images.length
          ? images
          : form.cover_image
            ? [{ src: form.cover_image }]
            : [];
        payload.images = gallery;
        if (!form.cover_image && gallery.length > 0) {
          payload.cover_image = gallery[0].src;
        }
      }

      await savePost(initial?.id ?? null, payload);
      router.push(basePath);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof AdminApiError ? messageFor(caught.code) : t("error.request"));
      setSaving(false);
    }
  };

  return (
    <Column fillWidth gap="24" maxWidth="xl">
      <Row fillWidth horizontal="between" vertical="center" wrap gap="12">
        <Heading variant="display-strong-s">
          {initial
            ? t(type === "project" ? "projects.edit" : "blog.edit")
            : t(type === "project" ? "projects.new" : "blog.new")}
        </Heading>
        <Row gap="8" wrap>
          <Button href={basePath} variant="tertiary" type="button">
            {t("common.back")}
          </Button>
          {!initial && (
            <Button
              type="button"
              variant="secondary"
              loading={saving}
              onClick={() => handleSave("draft")}
            >
              {t("editor.saveDraft")}
            </Button>
          )}
          {initial && (
            <Button
              type="button"
              loading={saving}
              onClick={() => handleSave(initial.status === "published" ? "published" : "draft")}
            >
              {t("common.save")}
            </Button>
          )}
          {(!initial || initial.status !== "published") && (
            <Button type="button" loading={saving} onClick={() => handleSave("published")}>
              {t("editor.savePublish")}
            </Button>
          )}
          {initial?.status === "published" && (
            <Button
              type="button"
              variant="secondary"
              loading={saving}
              onClick={() => handleSave("draft")}
            >
              {t("blog.unpublish")}
            </Button>
          )}
        </Row>
      </Row>

      {error && (
        <Text variant="body-default-s" onBackground="danger-strong">
          {error}
        </Text>
      )}

      <Column fillWidth gap="16">
        <Input
          id="post-title"
          label={t("editor.title")}
          value={form.title}
          onChange={(event) => update("title", event.target.value)}
        />

        <Column fillWidth gap="4">
          <Input
            id="post-slug"
            label={t("common.slug")}
            description={t("common.slugHint")}
            value={form.slug}
            onChange={(event) => {
              setSlugTouched(true);
              update("slug", event.target.value.toLowerCase());
            }}
          />
        </Column>

        <Row fillWidth gap="16" s={{ direction: "column" }}>
          <Column fillWidth gap="4">
            <Input
              id="post-subtitle"
              label={t("common.subtitle")}
              value={form.subtitle}
              onChange={(event) => update("subtitle", event.target.value)}
            />
          </Column>
          <Column fillWidth gap="4">
            <Input
              id="post-tag"
              label={type === "project" ? t("post.techStack") : t("post.category")}
              description={type === "project" ? t("post.techStackHint") : undefined}
              value={form.tag}
              onChange={(event) => update("tag", event.target.value)}
            />
          </Column>
        </Row>

        <Textarea
          id="post-summary"
          label={t("common.summary")}
          lines={3}
          value={form.summary}
          onChange={(event) => update("summary", event.target.value)}
        />

        <Row fillWidth gap="16" s={{ direction: "column" }}>
          <Column fillWidth gap="0">
            <Input
              id="post-date"
              aria-label={t("common.date")}
              placeholder={t("common.date")}
              type="date"
              value={form.published_at}
              onChange={(event) => update("published_at", event.target.value)}
            />
          </Column>
          {type === "project" && (
            <Column fillWidth gap="4">
              <Input
                id="post-link"
                label={t("projects.link")}
                value={form.link}
                onChange={(event) => update("link", event.target.value)}
              />
            </Column>
          )}
        </Row>

        <Column fillWidth gap="8">
          <Text variant="label-default-s">{t("common.cover")}</Text>
          {form.cover_image ? (
            <Column fillWidth gap="8">
              <Media
                src={form.cover_image}
                alt={form.title}
                aspectRatio="16 / 9"
                radius="m"
                border="neutral-alpha-weak"
                unoptimized
                sizes="(max-width: 640px) 100vw, 40rem"
              />
              <Row gap="8">
                <Button
                  size="s"
                  variant="secondary"
                  type="button"
                  onClick={() => {
                    setPickerTarget("cover");
                    setPickerOpen(true);
                  }}
                >
                  {t("common.chooseImage")}
                </Button>
                <Button
                  size="s"
                  variant="tertiary"
                  type="button"
                  onClick={() => update("cover_image", "")}
                >
                  {t("common.delete")}
                </Button>
              </Row>
            </Column>
          ) : (
            <Button
              variant="secondary"
              prefixIcon="image"
              type="button"
              onClick={() => {
                setPickerTarget("cover");
                setPickerOpen(true);
              }}
            >
              {t("common.chooseImage")}
            </Button>
          )}
        </Column>

        {type === "project" && (
          <Column fillWidth gap="8">
            <Row horizontal="between" vertical="center" fillWidth>
              <Text variant="label-default-s">{t("projects.gallery")}</Text>
              <Button
                size="s"
                variant="tertiary"
                type="button"
                onClick={() => {
                  setPickerTarget("gallery");
                  setPickerOpen(true);
                }}
              >
                {t("common.uploadImage")}
              </Button>
            </Row>
            {images.length === 0 ? (
              <Text variant="body-default-xs" onBackground="neutral-weak">
                {t("common.noImage")}
              </Text>
            ) : (
              <Column fillWidth gap="8">
                {images.map((image, index) => (
                  <Row
                    key={`${image.src}-${index}`}
                    fillWidth
                    gap="12"
                    vertical="center"
                    s={{ direction: "column", vertical: "start" }}
                  >
                    <Column style={{ width: "96px", flexShrink: 0 }}>
                      <Media
                        src={image.src}
                        alt={image.alt ?? form.title}
                        aspectRatio="16 / 9"
                        radius="s"
                        border="neutral-alpha-weak"
                        unoptimized
                        sizes="96px"
                      />
                    </Column>
                    <Text variant="body-default-xs" onBackground="neutral-weak" truncate>
                      {image.alt || image.src}
                    </Text>
                    <Button
                      size="s"
                      variant="tertiary"
                      type="button"
                      onClick={() => setImages((current) => current.filter((_, i) => i !== index))}
                    >
                      {t("common.delete")}
                    </Button>
                  </Row>
                ))}
              </Column>
            )}
          </Column>
        )}

        {type === "project" && (
          <Column fillWidth gap="8">
            <Row horizontal="between" vertical="center" fillWidth>
              <Text variant="label-default-s">{t("projects.team")}</Text>
              <Button
                size="s"
                variant="tertiary"
                type="button"
                onClick={() => setTeam([...team, { name: "", role: "", avatar: "" }])}
              >
                {t("projects.addTeam")}
              </Button>
            </Row>
            {team.map((member, index) => (
              <Row key={index} fillWidth gap="8" vertical="end" s={{ direction: "column" }}>
                <Column fillWidth gap="4">
                  <Input
                    id={`team-name-${index}`}
                    label={t("projects.teamName")}
                    value={member.name}
                    onChange={(event) =>
                      setTeam((current) =>
                        current.map((item, i) =>
                          i === index ? { ...item, name: event.target.value } : item,
                        ),
                      )
                    }
                  />
                </Column>
                <Column fillWidth gap="4">
                  <Input
                    id={`team-role-${index}`}
                    label={t("projects.teamRole")}
                    value={member.role ?? ""}
                    onChange={(event) =>
                      setTeam((current) =>
                        current.map((item, i) =>
                          i === index ? { ...item, role: event.target.value } : item,
                        ),
                      )
                    }
                  />
                </Column>
                <Button
                  size="s"
                  variant="tertiary"
                  type="button"
                  onClick={() => setTeam((current) => current.filter((_, i) => i !== index))}
                >
                  {t("common.delete")}
                </Button>
              </Row>
            ))}
          </Column>
        )}
      </Column>

      <Column fillWidth gap="8">
        <Row fillWidth horizontal="between" vertical="center" wrap gap="8">
          <Text variant="label-default-s">{t("editor.modeLabel")}</Text>
          <Row gap="4">
            <Button
              size="s"
              type="button"
              variant={mode === "rich" ? "secondary" : "tertiary"}
              onClick={() => setMode("rich")}
            >
              {t("editor.modeRich")}
            </Button>
            <Button
              size="s"
              type="button"
              variant={mode === "mdx" ? "secondary" : "tertiary"}
              onClick={() => setMode("mdx")}
            >
              {t("editor.modeMdx")}
            </Button>
          </Row>
        </Row>

        {mode === "mdx" ? (
          <Textarea
            id="post-mdx"
            label={t("editor.modeMdx")}
            placeholder={t("editor.mdxPlaceholder")}
            lines={18}
            value={mdxSource}
            onChange={(event) => setMdxSource(event.target.value)}
            style={{ fontFamily: "var(--font-code)", fontSize: "var(--font-size-body-s)" }}
          />
        ) : (
          <Editor value={content} onChange={setContent} />
        )}

        {mode === "mdx" && (
          <Text variant="body-default-xs" onBackground="neutral-weak">
            {t("editor.mdxPlaceholder")}
          </Text>
        )}
      </Column>

      <MediaPicker
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(url) => {
          if (pickerTarget === "cover") {
            update("cover_image", url);
            return;
          }
          setImages((current) => [...current, { src: url, alt: form.title }]);
        }}
      />
    </Column>
  );
}
