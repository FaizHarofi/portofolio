"use client";

import { useI18n } from "@/admin/I18nProvider";
import { AdminApiError, deletePost, setPostStatus } from "@/admin/api";
import type { TranslationKey } from "@/admin/i18n";
import type { PostRow } from "@/types/db.types";
import { formatDate } from "@/utils/formatDate";
import { Button, Column, Heading, Input, Row, Tag, Text } from "@once-ui-system/core";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ConfirmDialog } from "./ConfirmDialog";

type AdminPost = Pick<
  PostRow,
  "id" | "slug" | "title" | "status" | "type" | "published_at" | "updated_at"
>;

export function PostList({
  posts,
  basePath,
  titleKey,
}: {
  posts: AdminPost[];
  basePath: string;
  titleKey: TranslationKey;
}) {
  const { t, language } = useI18n();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Post waiting for a Yes in the delete confirm dialog.
  const [pendingDelete, setPendingDelete] = useState<AdminPost | null>(null);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return posts;
    return posts.filter(
      (post) =>
        post.title.toLowerCase().includes(needle) || post.slug.toLowerCase().includes(needle),
    );
  }, [posts, query]);

  const run = async (id: string, action: () => Promise<unknown>) => {
    setBusyId(id);
    setError(null);
    try {
      await action();
      router.refresh();
    } catch (caught) {
      setError(
        caught instanceof AdminApiError && caught.code === "unauthorized"
          ? t("error.unauthorized")
          : t("error.request"),
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = (post: AdminPost) => {
    setPendingDelete(post);
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    const post = pendingDelete;
    setPendingDelete(null);
    await run(post.id, () => deletePost(post.id));
  };

  const handleStatus = async (post: AdminPost) => {
    const next = post.status === "published" ? "draft" : "published";
    await run(post.id, () => setPostStatus(post.id, next));
  };

  return (
    <Column fillWidth gap="16">
      <Column fillWidth gap="4">
        <Heading variant="display-strong-s">{t(titleKey)}</Heading>
      </Column>
      <Row fillWidth gap="12" vertical="center" wrap>
        <Column fillWidth style={{ minWidth: "16rem", maxWidth: "24rem" }}>
          <Input
            id="post-search"
            label={t("common.search")}
            placeholder={t("blog.searchPlaceholder")}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </Column>
        <Button href={`${basePath}/new`} prefixIcon="plus">
          {t("common.create")}
        </Button>
      </Row>

      {error && (
        <Text variant="body-default-s" onBackground="danger-strong">
          {error}
        </Text>
      )}

      {filtered.length === 0 ? (
        <Text variant="body-default-m" onBackground="neutral-weak">
          {t("blog.empty")}
        </Text>
      ) : (
        <Column fillWidth gap="8">
          <Row
            fillWidth
            gap="12"
            paddingX="12"
            paddingY="8"
            vertical="center"
            hidden
            s={{ hidden: false }}
          >
            <Text variant="label-strong-xs" onBackground="neutral-weak">
              {t("common.title")}
            </Text>
          </Row>

          {filtered.map((post) => (
            <Row
              key={post.id}
              fillWidth
              gap="12"
              padding="12"
              background="surface"
              border="neutral-alpha-weak"
              radius="m"
              vertical="center"
              horizontal="between"
              wrap
              s={{ direction: "column", vertical: "start" }}
            >
              <Column fillWidth minWidth="0" gap="2">
                <Row gap="8" vertical="center" wrap>
                  <Text variant="body-default-m" weight="strong" truncate>
                    {post.title}
                  </Text>
                  <Tag size="s" variant={post.status === "published" ? "success" : "neutral"}>
                    {post.status === "published" ? t("dashboard.published") : t("dashboard.drafts")}
                  </Tag>
                </Row>
                <Text variant="body-default-xs" onBackground="neutral-weak">
                  /{post.type === "project" ? "work" : "blog"}/{post.slug} ·{" "}
                  {formatDate(post.published_at || post.updated_at, false, language)}
                </Text>
              </Column>

              <Row gap="8" fitWidth wrap>
                <Button size="s" variant="secondary" href={`${basePath}/${post.id}`}>
                  {t("common.edit")}
                </Button>
                <Button
                  size="s"
                  variant="tertiary"
                  disabled={busyId === post.id}
                  onClick={() => handleStatus(post)}
                >
                  {post.status === "published" ? t("blog.unpublish") : t("blog.publish")}
                </Button>
                <Button
                  size="s"
                  variant="danger"
                  disabled={busyId === post.id}
                  onClick={() => handleDelete(post)}
                >
                  {busyId === post.id ? t("common.deleting") : t("common.delete")}
                </Button>
              </Row>
            </Row>
          ))}
        </Column>
      )}

      <Link href={`${basePath}/new`} hidden>
        {t("common.create")}
      </Link>

      <ConfirmDialog
        isOpen={pendingDelete !== null}
        title={pendingDelete?.title ?? ""}
        description={t("blog.deleteConfirm")}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </Column>
  );
}
