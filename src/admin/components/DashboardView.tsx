"use client";

import { useI18n } from "@/admin/I18nProvider";
import { Table1, type TableColumn } from "@/admin/components/Table1";
import type { PublicationTrend } from "@/admin/trends";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/admin/ui";
import type { AdminLanguage, PostRow } from "@/types/db.types";
import { formatDate } from "@/utils/formatDate";
import classNames from "classnames";
import {
  ArrowUpRight,
  CheckCircle2,
  FileEdit,
  FilePlus2,
  FileText,
  FolderKanban,
  FolderPlus,
  Globe,
  Images,
  Pencil,
  Share2,
  User,
} from "lucide-react";
import Link from "next/link";
import type React from "react";
import { useMemo, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type RecentPost = Pick<PostRow, "id" | "title" | "slug" | "status" | "type" | "updated_at">;
type IndicatorColor = "green" | "yellow" | "gray";

export interface DashboardStats {
  posts: number;
  blogPublished: number;
  projects: number;
  projectPublished: number;
  published: number;
  drafts: number;
}

export interface DashboardOverview {
  galleryCount: number;
  aboutSections: number;
  socialCount: number;
}

const MONTH_LABELS: Record<AdminLanguage, string[]> = {
  id: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};

function pointLabel(date: string, language: AdminLanguage): string {
  const month = MONTH_LABELS[language][Number(date.slice(5, 7)) - 1] ?? "";
  return `${month} ${date.slice(2, 4)}`;
}

function KpiCard({
  title,
  value,
  sub,
  href,
  icon: IconComp,
}: {
  title: string;
  value: number;
  sub: string;
  href?: string;
  icon: React.ComponentType<{ size?: number }>;
}) {
  const inner = (
    <Card className={href ? "sa-card-link" : undefined}>
      <CardHeader row>
        <span className="sa-text-sm" style={{ fontWeight: 500 }}>
          {title}
        </span>
        <span className="sa-muted" style={{ display: "inline-flex" }}>
          <IconComp size={16} />
        </span>
      </CardHeader>
      <CardContent>
        <div className="sa-kpi-value">{value}</div>
        <p className="sa-text-xs sa-muted" style={{ margin: "4px 0 0" }}>
          {sub}
        </p>
      </CardContent>
    </Card>
  );

  if (!href) return inner;
  return <Link href={href}>{inner}</Link>;
}

export function DashboardView({
  stats,
  overview,
  recent,
  posts = [],
  trend,
}: {
  stats: DashboardStats;
  overview: DashboardOverview;
  recent: RecentPost[];
  posts?: RecentPost[];
  trend: PublicationTrend;
}) {
  const { t, language } = useI18n();
  const [activeTab, setActiveTab] = useState<"overview" | "content">("overview");
  const [statusTab, setStatusTab] = useState<"all" | "blog" | "project">("all");
  const [tableType, setTableType] = useState<"all" | "blog" | "project">("all");

  const tableData = useMemo(() => {
    const base = posts.length > 0 ? posts : recent;
    if (tableType === "all") return base;
    return base.filter((item) => item.type === tableType);
  }, [posts, recent, tableType]);

  const trendData = useMemo(
    () =>
      trend.data.map((point) => ({
        name: pointLabel(point.date, language),
        published: point.published,
      })),
    [trend, language],
  );

  const tableColumns: TableColumn<RecentPost>[] = [
    {
      key: "title",
      title: t("dashboard.tableItem"),
      render: (item) => (
        <div className="sa-stack-xs" style={{ minWidth: 180 }}>
          <span style={{ fontWeight: 500 }} className="sa-truncate">
            {item.title}
          </span>
          <span className="sa-text-xs sa-muted">
            /{item.type === "project" ? "project" : "blog"}/{item.slug}
          </span>
        </div>
      ),
    },
    {
      key: "type",
      title: t("dashboard.tableType"),
      render: (item) => (
        <Badge variant={item.type === "project" ? "default" : "secondary"}>
          {item.type === "project" ? t("projects.title") : t("blog.title")}
        </Badge>
      ),
    },
    {
      key: "date",
      title: t("dashboard.tableDate"),
      render: (item) => (
        <span className="sa-text-xs sa-muted">{formatDate(item.updated_at, false, language)}</span>
      ),
    },
    {
      key: "status",
      title: t("dashboard.tableStatus"),
      render: (item) => (
        <Badge variant={item.status === "published" ? "success" : "warning"}>
          <span
            className={classNames(
              "sa-dot",
              item.status === "published" ? "sa-dot--green" : "sa-dot--yellow",
            )}
          />
          {item.status === "published" ? t("dashboard.published") : t("dashboard.drafts")}
        </Badge>
      ),
    },
    {
      key: "actions",
      title: t("dashboard.tableAction"),
      align: "end",
      render: (item) => (
        <Button
          size="sm"
          variant="outline"
          href={item.type === "project" ? `/admin/project/${item.id}` : `/admin/blog/${item.id}`}
        >
          <Pencil />
          {t("common.edit")}
        </Button>
      ),
    },
  ];

  const statusItems: Array<{
    name: string;
    detail: string;
    status: string;
    color: IndicatorColor;
    icon: React.ComponentType<{ size?: number }>;
    type: "all" | "blog" | "project";
    href: string;
  }> = [
    {
      name: t("blog.title"),
      detail: `${stats.posts} ${t("dashboard.itemsUnit")} (${stats.blogPublished} ${t("dashboard.published").toLowerCase()})`,
      status:
        stats.blogPublished > 0
          ? t("dashboard.statusActive")
          : stats.posts > 0
            ? t("dashboard.statusDraft")
            : t("dashboard.statusEmpty"),
      color: stats.blogPublished > 0 ? "green" : stats.posts > 0 ? "yellow" : "gray",
      icon: FileText,
      type: "blog",
      href: "/admin/blog",
    },
    {
      name: t("projects.title"),
      detail: `${stats.projects} ${t("dashboard.itemsUnit")} (${stats.projectPublished} ${t("dashboard.published").toLowerCase()})`,
      status:
        stats.projectPublished > 0
          ? t("dashboard.statusActive")
          : stats.projects > 0
            ? t("dashboard.statusDraft")
            : t("dashboard.statusEmpty"),
      color: stats.projectPublished > 0 ? "green" : stats.projects > 0 ? "yellow" : "gray",
      icon: FolderKanban,
      type: "project",
      href: "/admin/project",
    },
    {
      name: t("dashboard.gallerySection"),
      detail: `${overview.galleryCount} ${t("dashboard.itemsUnit")}`,
      status: overview.galleryCount > 0 ? t("dashboard.statusActive") : t("dashboard.statusEmpty"),
      color: overview.galleryCount > 0 ? "green" : "gray",
      icon: Images,
      type: "all",
      href: "/admin/gallery",
    },
    {
      name: t("dashboard.aboutSection"),
      detail: `${overview.aboutSections} ${t("dashboard.sectionsUnit")}`,
      status: overview.aboutSections > 0 ? t("dashboard.statusActive") : t("dashboard.statusEmpty"),
      color: overview.aboutSections > 0 ? "green" : "gray",
      icon: User,
      type: "all",
      href: "/admin/about",
    },
    {
      name: t("dashboard.socialSection"),
      detail: `${overview.socialCount} ${t("dashboard.linksUnit")}`,
      status: overview.socialCount > 0 ? t("dashboard.statusActive") : t("dashboard.statusEmpty"),
      color: overview.socialCount > 0 ? "green" : "gray",
      icon: Share2,
      type: "all",
      href: "/admin/social",
    },
    {
      name: t("dashboard.siteStatus"),
      detail: t("nav.viewSite"),
      status: t("dashboard.statusOnline"),
      color: "green",
      icon: Globe,
      type: "all",
      href: "/",
    },
  ];

  const filteredStatusItems = statusItems.filter(
    (item) => statusTab === "all" || item.type === "all" || item.type === statusTab,
  );

  return (
    <div className="sa-stack">
      <div className="sa-page-header">
        <div>
          <h1 className="sa-page-title">{t("dashboard.title")}</h1>
          <p className="sa-page-subtitle">{t("dashboard.subtitle")}</p>
        </div>
        <div className="sa-row-wrap">
          <Button href="/admin/blog/new">
            <FilePlus2 />
            {t("dashboard.newPost")}
          </Button>
          <Button href="/admin/project/new" variant="outline">
            <FolderPlus />
            {t("dashboard.newProject")}
          </Button>
        </div>
      </div>

      <div>
        <div className="sa-tabs-list" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "overview"}
            className={classNames(
              "sa-tabs-trigger",
              activeTab === "overview" && "sa-tabs-trigger--active",
            )}
            onClick={() => setActiveTab("overview")}
          >
            {t("nav.sectionOverview")}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "content"}
            className={classNames(
              "sa-tabs-trigger",
              activeTab === "content" && "sa-tabs-trigger--active",
            )}
            onClick={() => setActiveTab("content")}
          >
            {t("blog.title")} &amp; {t("projects.title")} ({posts.length || recent.length})
          </button>
        </div>
      </div>

      {activeTab === "overview" ? (
        <div className="sa-stack">
          <div className="sa-grid-4">
            <KpiCard
              title={t("dashboard.posts")}
              value={stats.posts}
              sub={`${stats.blogPublished} ${t("dashboard.published").toLowerCase()}`}
              href="/admin/blog"
              icon={FileText}
            />
            <KpiCard
              title={t("dashboard.projects")}
              value={stats.projects}
              sub={`${stats.projectPublished} ${t("dashboard.published").toLowerCase()}`}
              href="/admin/project"
              icon={FolderKanban}
            />
            <KpiCard
              title={t("dashboard.published")}
              value={stats.published}
              sub={`${t("blog.title")} & ${t("projects.title")}`}
              icon={CheckCircle2}
            />
            <KpiCard
              title={t("dashboard.drafts")}
              value={stats.drafts}
              sub={`${t("blog.title")} & ${t("projects.title")}`}
              icon={FileEdit}
            />
          </div>

          <div className="sa-grid-7">
            <Card className="sa-col-4">
              <CardHeader>
                <CardTitle>{t("dashboard.trendsTitle")}</CardTitle>
                <CardDescription>{t("dashboard.trendsDescription")}</CardDescription>
              </CardHeader>
              <CardContent>
                {trendData.length === 0 ? (
                  <div
                    className="sa-muted sa-text-sm"
                    style={{
                      height: 280,
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    {t("dashboard.trendsEmpty")}
                  </div>
                ) : (
                  <div style={{ width: "100%", height: 280 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={trendData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                        <XAxis
                          dataKey="name"
                          stroke="var(--sa-muted-fg)"
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          allowDecimals={false}
                          stroke="var(--sa-muted-fg)"
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip
                          cursor={{ fill: "var(--sa-muted)", opacity: 0.55 }}
                          contentStyle={{
                            background: "var(--sa-popover)",
                            color: "var(--sa-popover-fg)",
                            border: "1px solid var(--sa-border)",
                            borderRadius: "var(--sa-radius-md)",
                            fontSize: 12.5,
                          }}
                        />
                        <Bar
                          dataKey="published"
                          name={t("dashboard.published")}
                          fill="var(--sa-primary)"
                          radius={[5, 5, 0, 0]}
                          maxBarSize={42}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="sa-col-3">
              <CardHeader row>
                <div className="sa-stack-xs">
                  <CardTitle>{t("dashboard.recentActivity")}</CardTitle>
                  <CardDescription>
                    {recent.length} {t("dashboard.itemsUnit")}
                  </CardDescription>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setActiveTab("content")}
                >
                  {t("dashboard.viewAll")}
                  <ArrowUpRight />
                </Button>
              </CardHeader>
              <CardContent>
                {recent.length === 0 ? (
                  <div
                    className="sa-muted sa-text-sm"
                    style={{ padding: "48px 12px", textAlign: "center" }}
                  >
                    {t("dashboard.noPosts")}
                  </div>
                ) : (
                  <div className="sa-stack-xs">
                    {recent.map((post) => (
                      <Link
                        key={post.id}
                        href={
                          post.type === "project"
                            ? `/admin/project/${post.id}`
                            : `/admin/blog/${post.id}`
                        }
                        className="sa-list-item"
                      >
                        <div className="sa-row" style={{ gap: 10, minWidth: 0, flex: 1 }}>
                          <span className="sa-avatar sa-avatar--sm">
                            {post.type === "project" ? (
                              <FolderKanban size={14} />
                            ) : (
                              <FileText size={14} />
                            )}
                          </span>
                          <div className="sa-stack-xs" style={{ minWidth: 0, flex: 1 }}>
                            <span
                              className="sa-text-sm sa-truncate"
                              style={{ fontWeight: 500 }}
                            >
                              {post.title}
                            </span>
                            <span className="sa-text-xs sa-muted sa-truncate">
                              {formatDate(post.updated_at, false, language)}
                            </span>
                          </div>
                        </div>
                        <Badge variant={post.status === "published" ? "success" : "warning"}>
                          {post.status === "published"
                            ? t("dashboard.published")
                            : t("dashboard.drafts")}
                        </Badge>
                      </Link>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader row>
              <div className="sa-stack-xs">
                <CardTitle>{t("dashboard.contentStatus")}</CardTitle>
                <CardDescription>{t("dashboard.subtitle")}</CardDescription>
              </div>
              <div className="sa-tabs-list">
                {(["all", "blog", "project"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    className={classNames(
                      "sa-tabs-trigger",
                      statusTab === tab && "sa-tabs-trigger--active",
                    )}
                    onClick={() => setStatusTab(tab)}
                  >
                    {tab === "all"
                      ? t("dashboard.all")
                      : tab === "blog"
                        ? t("blog.title")
                        : t("projects.title")}
                  </button>
                ))}
              </div>
            </CardHeader>
            <CardContent>
              <div className="sa-grid-2">
                {filteredStatusItems.map((item) => {
                  const IconComp = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="sa-list-item"
                      style={{ border: "1px solid var(--sa-border)" }}
                    >
                      <div className="sa-row" style={{ gap: 10, minWidth: 0 }}>
                        <span className="sa-avatar sa-avatar--sm">
                          <IconComp size={14} />
                        </span>
                        <div className="sa-stack-xs" style={{ minWidth: 0 }}>
                          <span className="sa-text-sm" style={{ fontWeight: 500 }}>
                            {item.name}
                          </span>
                          <span className="sa-text-xs sa-muted">{item.detail}</span>
                        </div>
                      </div>
                      <Badge
                        variant={
                          item.color === "green"
                            ? "success"
                            : item.color === "yellow"
                              ? "warning"
                              : "outline"
                        }
                      >
                        <span className={classNames("sa-dot", `sa-dot--${item.color}`)} />
                        {item.status}
                      </Badge>
                    </Link>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>
              {t("blog.title")} &amp; {t("projects.title")}
            </CardTitle>
            <CardDescription>{t("dashboard.subtitle")}</CardDescription>
          </CardHeader>
          <CardContent>
            <Table1
              id="dashboard-content-table"
              data={tableData}
              columns={tableColumns}
              selectable={false}
              getId={(i) => i.id}
              showSearch
              initialItemsPerPage={10}
              itemsPerPageOptions={[5, 10, 25, 50]}
              toolbarExtra={
                <div className="sa-tabs-list">
                  {(["all", "blog", "project"] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      className={classNames(
                        "sa-tabs-trigger",
                        tableType === tab && "sa-tabs-trigger--active",
                      )}
                      onClick={() => setTableType(tab)}
                    >
                      {tab === "all"
                        ? t("dashboard.all")
                        : tab === "blog"
                          ? t("blog.title")
                          : t("projects.title")}
                    </button>
                  ))}
                </div>
              }
              filterFn={(item, q) =>
                [item.id, item.title, item.slug, item.type, item.status]
                  .filter(Boolean)
                  .some((v) => String(v).toLowerCase().includes(q))
              }
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
