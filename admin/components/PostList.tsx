"use client";

import { useI18n } from "@/admin/I18nProvider";
import { AdminApiError, deletePost, setPostStatus } from "@/admin/api";
import type { TranslationKey } from "@/admin/i18n";
import { Alert, Badge, Button, Card, CardContent, Input } from "@/admin/ui";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@repo/design-system/components/ui/table";
import type { PostRow } from "@/types/db.types";
import { formatDate } from "@/utils/formatDate";
import classNames from "classnames";
import { AlertCircle, Eye, EyeOff, Pencil, Plus, Search, Trash2, X } from "lucide-react";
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
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<AdminPost | null>(null);

  const isProject = basePath === "/admin/project";

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (statusFilter !== "all" && post.status !== statusFilter) return false;
      if (!needle) return true;
      return (
        post.title.toLowerCase().includes(needle) || post.slug.toLowerCase().includes(needle)
      );
    });
  }, [posts, query, statusFilter]);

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
    <div className="sa-stack">
      <div className="sa-page-header">
        <div>
          <h1 className="sa-page-title">{t(titleKey)}</h1>
          <p className="sa-page-subtitle">
            {posts.length} {t("dashboard.itemsUnit")}
          </p>
        </div>
        <Button href={`${basePath}/new`}>
          <Plus />
          {t("common.create")}
        </Button>
      </div>

      {error && (
        <Alert variant="destructive" icon={<AlertCircle />}>
          <span>{error}</span>
        </Alert>
      )}

      <Card>
        <CardContent style={{ paddingTop: 18 }}>
          <div className="sa-stack">
            <div className="sa-row-between">
              <div style={{ width: "100%", maxWidth: 300 }}>
                <Input
                  id="post-search"
                  compact
                  placeholder={t("blog.searchPlaceholder")}
                  value={query}
                  prefixIcon={<Search />}
                  suffixAction={
                    query.length > 0 ? (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={t("table.clear")}
                        onClick={() => setQuery("")}
                      >
                        <X />
                      </Button>
                    ) : undefined
                  }
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>
              <div className="sa-tabs-list">
                {(["all", "published", "draft"] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    className={classNames(
                      "sa-tabs-trigger",
                      statusFilter === status && "sa-tabs-trigger--active",
                    )}
                    onClick={() => setStatusFilter(status)}
                  >
                    {status === "all"
                      ? t("dashboard.all")
                      : status === "published"
                        ? t("dashboard.published")
                        : t("dashboard.drafts")}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("common.title")}</TableHead>
                    <TableHead>{t("common.status")}</TableHead>
                    <TableHead>{t("common.date")}</TableHead>
                    <TableHead className="text-right">{t("common.actions")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="py-9 text-center">
                        <span className="text-muted-foreground text-sm">
                          {isProject ? t("projects.empty") : t("blog.empty")}
                        </span>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filtered.map((post) => (
                      <TableRow key={post.id}>
                        <TableCell>
                          <div className="sa-stack-xs" style={{ minWidth: 180 }}>
                            <span style={{ fontWeight: 500 }}>{post.title}</span>
                            <span className="sa-text-xs sa-muted">
                              /{post.type === "project" ? "project" : "blog"}/{post.slug}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={post.status === "published" ? "success" : "warning"}>
                            <span
                              className={classNames(
                                "sa-dot",
                                post.status === "published" ? "sa-dot--green" : "sa-dot--yellow",
                              )}
                            />
                            {post.status === "published"
                              ? t("dashboard.published")
                              : t("dashboard.drafts")}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="sa-text-xs sa-muted">
                            {formatDate(post.published_at || post.updated_at, false, language)}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <div
                            className="sa-row-wrap"
                            style={{ justifyContent: "flex-end", gap: 6 }}
                          >
                            <Button size="sm" variant="outline" href={`${basePath}/${post.id}`}>
                              <Pencil />
                              {t("common.edit")}
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              disabled={busyId === post.id}
                              onClick={() => handleStatus(post)}
                            >
                              {post.status === "published" ? <EyeOff /> : <Eye />}
                              {post.status === "published"
                                ? t("blog.unpublish")
                                : t("blog.publish")}
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              style={{ color: "var(--sa-destructive)" }}
                              disabled={busyId === post.id}
                              aria-label={t("common.delete")}
                              onClick={() => setPendingDelete(post)}
                            >
                              <Trash2 />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>

      <ConfirmDialog
        isOpen={pendingDelete !== null}
        title={pendingDelete?.title ?? ""}
        description={t("blog.deleteConfirm")}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
