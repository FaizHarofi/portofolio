"use client";

import { useI18n } from "@/admin/I18nProvider";
import { AdminApiError, savePost } from "@/admin/api";
import { documentToHtml } from "@/admin/editor";
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Field,
  Input,
  Textarea,
} from "@/admin/ui";
import {
  type MediaRef,
  type PostRow,
  type PostType,
  type TeamMember,
  isMdxContent,
} from "@/types/db.types";
import type { JSONContent } from "@tiptap/core";
import classNames from "classnames";
import { AlertCircle, ArrowLeft, Image as ImageIcon, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { slugify } from "transliteration";
import { Editor } from "./Editor";
import { MediaPicker } from "./MediaPicker";
import { TechStackMultiSelect } from "./TechIconSelect";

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

function toCleanSlug(value: string): string {
  return slugify(value, { lowercase: true, separator: "-" })
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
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
        next.slug = toCleanSlug(value);
      }
      return next;
    });
  };

  const messageFor = (code: string) => {
    if (code === "duplicate-slug" || code.startsWith("duplicate key")) {
      return t("editor.slugTaken");
    }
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
        return code && code !== "request" ? `${t("error.request")} (${code})` : t("error.request");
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
        slug: toCleanSlug(form.slug || form.title),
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
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="sa-stack">
      <div className="sa-page-header">
        <div className="sa-row" style={{ gap: 10 }}>
          <Button href={basePath} variant="outline" size="icon">
            <ArrowLeft />
          </Button>
          <div>
            <h1 className="sa-page-title">
              {initial
                ? t(type === "project" ? "projects.edit" : "blog.edit")
                : t(type === "project" ? "projects.new" : "blog.new")}
            </h1>
          </div>
        </div>
        <div className="sa-row-wrap">
          {!initial && (
            <Button variant="outline" loading={saving} onClick={() => handleSave("draft")}>
              {t("editor.saveDraft")}
            </Button>
          )}
          {initial && (
            <Button
              loading={saving}
              onClick={() => handleSave(initial.status === "published" ? "published" : "draft")}
            >
              {t("common.save")}
            </Button>
          )}
          {(!initial || initial.status !== "published") && (
            <Button loading={saving} onClick={() => handleSave("published")}>
              {t("editor.savePublish")}
            </Button>
          )}
          {initial?.status === "published" && (
            <Button variant="outline" loading={saving} onClick={() => handleSave("draft")}>
              {t("blog.unpublish")}
            </Button>
          )}
        </div>
      </div>

      {error && (
        <Alert variant="destructive" icon={<AlertCircle />}>
          <span>{error}</span>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t("common.title")} &amp; Metadata</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="sa-stack">
            <Field id="post-title" label={t("editor.title")}>
              <Input
                id="post-title"
                value={form.title}
                onChange={(event) => update("title", event.target.value)}
              />
            </Field>

            <Field
              id="post-slug"
              label={t("common.slug")}
              hint={type === "project" ? t("projects.slugHint") : t("common.slugHint")}
            >
              <Input
                id="post-slug"
                value={form.slug}
                onChange={(event) => {
                  setSlugTouched(true);
                  update("slug", event.target.value.toLowerCase());
                }}
              />
            </Field>

            {type === "project" ? (
              <>
                <Field id="post-subtitle" label={t("common.subtitle")}>
                  <Input
                    id="post-subtitle"
                    value={form.subtitle}
                    onChange={(event) => update("subtitle", event.target.value)}
                  />
                </Field>
                <Field
                  id="post-tag"
                  label={t("post.techStack")}
                  hint={t("post.techStackHint")}
                >
                  <TechStackMultiSelect
                    id="post-tag"
                    value={form.tag}
                    onChange={(next) => update("tag", next)}
                  />
                </Field>
              </>
            ) : (
              <div className="sa-grid-2">
                <Field id="post-subtitle" label={t("common.subtitle")}>
                  <Input
                    id="post-subtitle"
                    value={form.subtitle}
                    onChange={(event) => update("subtitle", event.target.value)}
                  />
                </Field>
                <Field id="post-tag" label={t("post.category")}>
                  <Input
                    id="post-tag"
                    value={form.tag}
                    onChange={(event) => update("tag", event.target.value)}
                  />
                </Field>
              </div>
            )}

            <Field id="post-summary" label={t("common.summary")}>
              <Textarea
                id="post-summary"
                rows={3}
                value={form.summary}
                onChange={(event) => update("summary", event.target.value)}
              />
            </Field>

            <div className="sa-grid-2">
              <Field id="post-date" label={t("common.date")}>
                <Input
                  id="post-date"
                  type="date"
                  value={form.published_at}
                  onChange={(event) => update("published_at", event.target.value)}
                />
              </Field>
              {type === "project" && (
                <Field id="post-link" label={t("projects.link")}>
                  <Input
                    id="post-link"
                    placeholder="https://..."
                    value={form.link}
                    onChange={(event) => update("link", event.target.value)}
                  />
                </Field>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader row>
          <CardTitle>{t("common.cover")}</CardTitle>
          <div className="sa-row">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setPickerTarget("cover");
                setPickerOpen(true);
              }}
            >
              <ImageIcon />
              {t("common.chooseImage")}
            </Button>
            {form.cover_image && (
              <Button size="sm" variant="ghost" onClick={() => update("cover_image", "")}>
                <Trash2 />
                {t("common.delete")}
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {form.cover_image ? (
            <div
              style={{
                width: "100%",
                maxWidth: 520,
                aspectRatio: "16 / 9",
                borderRadius: "var(--sa-radius-md)",
                overflow: "hidden",
                border: "1px solid var(--sa-border)",
              }}
            >
              <img
                src={form.cover_image}
                alt={form.title || t("common.cover")}
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              />
            </div>
          ) : (
            <p className="sa-text-xs sa-muted" style={{ margin: 0 }}>
              {t("common.noImage")}
            </p>
          )}
        </CardContent>
      </Card>

      {type === "project" && (
        <Card>
          <CardHeader row>
            <CardTitle>{t("projects.gallery")}</CardTitle>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setPickerTarget("gallery");
                setPickerOpen(true);
              }}
            >
              <Plus />
              {t("common.uploadImage")}
            </Button>
          </CardHeader>
          <CardContent>
            {images.length === 0 ? (
              <p className="sa-text-xs sa-muted" style={{ margin: 0 }}>
                {t("common.noImage")}
              </p>
            ) : (
              <div className="sa-stack-sm">
                {images.map((image, index) => (
                  <div
                    key={`${image.src}-${index}`}
                    className="sa-row-between"
                    style={{
                      padding: 10,
                      border: "1px solid var(--sa-border)",
                      borderRadius: "var(--sa-radius-md)",
                    }}
                  >
                    <div className="sa-row" style={{ gap: 12, minWidth: 0, flex: 1 }}>
                      <img
                        src={image.src}
                        alt={image.alt ?? form.title}
                        style={{
                          width: 88,
                          aspectRatio: "16 / 9",
                          objectFit: "cover",
                          borderRadius: "var(--sa-radius-sm)",
                          border: "1px solid var(--sa-border)",
                          flexShrink: 0,
                        }}
                      />
                      <span className="sa-text-xs sa-muted sa-truncate">
                        {image.alt || image.src}
                      </span>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      style={{ color: "var(--sa-destructive)" }}
                      onClick={() => setImages((current) => current.filter((_, i) => i !== index))}
                    >
                      <Trash2 />
                      {t("common.delete")}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {type === "project" && (
        <Card>
          <CardHeader row>
            <CardTitle>{t("projects.team")}</CardTitle>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setTeam([...team, { name: "", role: "", avatar: "" }])}
            >
              <Plus />
              {t("projects.addTeam")}
            </Button>
          </CardHeader>
          <CardContent>
            {team.length === 0 ? (
              <p className="sa-text-xs sa-muted" style={{ margin: 0 }}>
                {t("common.empty")}
              </p>
            ) : (
              <div className="sa-stack-sm">
                {team.map((member, index) => (
                  <div
                    key={index}
                    className="sa-grid-2"
                    style={{
                      padding: 12,
                      border: "1px solid var(--sa-border)",
                      borderRadius: "var(--sa-radius-md)",
                      alignItems: "end",
                    }}
                  >
                    <Field id={`team-name-${index}`} label={t("projects.teamName")}>
                      <Input
                        id={`team-name-${index}`}
                        value={member.name}
                        onChange={(event) =>
                          setTeam((current) =>
                            current.map((item, i) =>
                              i === index ? { ...item, name: event.target.value } : item,
                            ),
                          )
                        }
                      />
                    </Field>
                    <div className="sa-row" style={{ alignItems: "flex-end", gap: 8 }}>
                      <Field id={`team-role-${index}`} label={t("projects.teamRole")}>
                        <Input
                          id={`team-role-${index}`}
                          value={member.role ?? ""}
                          onChange={(event) =>
                            setTeam((current) =>
                              current.map((item, i) =>
                                i === index ? { ...item, role: event.target.value } : item,
                              ),
                            )
                          }
                        />
                      </Field>
                      <Button
                        size="icon"
                        variant="ghost"
                        style={{ color: "var(--sa-destructive)" }}
                        aria-label={t("common.delete")}
                        onClick={() => setTeam((current) => current.filter((_, i) => i !== index))}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader row>
          <CardTitle>{t("editor.modeLabel")}</CardTitle>
          <div className="sa-tabs-list">
            <button
              type="button"
              className={classNames(
                "sa-tabs-trigger",
                mode === "rich" && "sa-tabs-trigger--active",
              )}
              onClick={() => setMode("rich")}
            >
              {t("editor.modeRich")}
            </button>
            <button
              type="button"
              className={classNames("sa-tabs-trigger", mode === "mdx" && "sa-tabs-trigger--active")}
              onClick={() => setMode("mdx")}
            >
              {t("editor.modeMdx")}
            </button>
          </div>
        </CardHeader>
        <CardContent>
          {mode === "mdx" ? (
            <Field id="post-mdx" hint={t("editor.mdxPlaceholder")}>
              <Textarea
                id="post-mdx"
                rows={18}
                placeholder={t("editor.mdxPlaceholder")}
                value={mdxSource}
                onChange={(event) => setMdxSource(event.target.value)}
                style={{ fontFamily: "var(--font-code, monospace)", fontSize: 13 }}
              />
            </Field>
          ) : (
            <Editor value={content} onChange={setContent} />
          )}
        </CardContent>
      </Card>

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
    </div>
  );
}
