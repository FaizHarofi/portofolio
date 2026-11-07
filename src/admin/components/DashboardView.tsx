"use client";

import { useI18n } from "@/admin/I18nProvider";
import { Table1, type TableColumn } from "@/admin/components/Table1";
import type { PublicationTrend } from "@/admin/trends";
import type { IconName } from "@/resources/icons";
import type { AdminLanguage, PostRow } from "@/types/db.types";
import { formatDate } from "@/utils/formatDate";
import {
  Avatar,
  Button,
  Card,
  Column,
  Grid,
  Heading,
  Icon,
  LineChart,
  Row,
  Scroller,
  StatusIndicator,
  Tag,
  Text,
} from "@once-ui-system/core";
import type React from "react";
import { useMemo, useState } from "react";

type RecentPost = Pick<PostRow, "id" | "title" | "slug" | "status" | "type" | "updated_at">;

const MONTH_LABELS: Record<AdminLanguage, string[]> = {
  id: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};

function pointLabel(date: string, language: AdminLanguage): string {
  const month = MONTH_LABELS[language][Number(date.slice(5, 7)) - 1] ?? "";
  return `${month} ${date.slice(2, 4)}`;
}

interface StatCardProps {
  title: string;
  value: string | number;
  href?: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, href }) => (
  <Card
    minWidth={12}
    href={href}
    paddingX="20"
    paddingY="20"
    radius="l"
    fillWidth
    direction="column"
    border="neutral-alpha-weak"
    background="transparent"
    style={{ position: "relative", overflow: "hidden" }}
  >
    <Column fillWidth gap="12">
      <Row fillWidth textVariant="label-default-s" onBackground="neutral-medium">
        {title}
      </Row>
      <Heading variant="display-strong-xs">{value}</Heading>
    </Column>
  </Card>
);

interface ActivityItemProps {
  avatar?: string;
  action: string;
  time: string;
  href?: string;
  icon: IconName;
}

const ActivityItem: React.FC<ActivityItemProps> = ({ avatar, action, time, href, icon }) => (
  <Row fillWidth borderBottom="neutral-alpha-weak">
    <Card
      direction="column"
      fitHeight
      href={href}
      background="transparent"
      border="transparent"
      fillWidth
    >
      <Row fillWidth horizontal="between" paddingX="24" height="64" vertical="center">
        <Column fillWidth gap="8" minWidth="0">
          <Text variant="body-default-s" truncate>
            {action}
          </Text>
          <Row vertical="center" gap="12" data-scaling="90">
            {avatar && <Avatar size="xs" src={avatar} />}
            <Text variant="label-default-s" onBackground="neutral-weak">
              {time}
            </Text>
          </Row>
        </Column>
        <Icon name={icon} size="xs" onBackground="neutral-weak" />
      </Row>
    </Card>
  </Row>
);

const getStatusVariant = (status: string): "green" | "yellow" | "red" | "gray" => {
  switch (status.toLowerCase()) {
    case "on track":
    case "active":
    case "published":
    case "online":
      return "green";
    case "at risk":
    case "draft":
    case "pending":
      return "yellow";
    case "delayed":
    case "error":
      return "red";
    default:
      return "gray";
  }
};

interface StatusItemProps {
  name: string;
  status: string;
  href?: string;
  icon: IconName;
}

const StatusItem: React.FC<StatusItemProps> = ({ name, status, icon, href = "#" }) => (
  <Row fillWidth borderBottom="neutral-alpha-weak">
    <Card direction="column" background="transparent" href={href} border="transparent" fillWidth>
      <Row fillWidth horizontal="between" height="64" vertical="center" paddingX="24">
        <Row vertical="center" gap="12">
          <Icon name={icon} size="xs" onBackground="neutral-weak" />
          <Text variant="body-default-s">{name}</Text>
        </Row>
        <Row vertical="center" gap="12">
          <Text variant="body-default-xs" onBackground="neutral-weak">
            {status}
          </Text>
          <StatusIndicator color={getStatusVariant(status)} />
        </Row>
      </Row>
    </Card>
  </Row>
);

export function DashboardView({
  stats,
  recent,
  posts = [],
  trend,
}: {
  stats: { posts: number; published: number; drafts: number; projects: number };
  recent: RecentPost[];
  posts?: RecentPost[];
  trend: PublicationTrend;
}) {
  const { t, language } = useI18n();
  const [statusTab, setStatusTab] = useState<"all" | "blog" | "project">("all");

  const tableData = posts.length > 0 ? posts : recent;

  const trendData = useMemo(
    () => trend.data.map((point) => ({ ...point, label: pointLabel(point.date, language) })),
    [trend, language],
  );

  const tableColumns: TableColumn<RecentPost>[] = [
    {
      key: "title",
      title: <Text variant="label-default-s">Item</Text>,
      render: (item) => (
        <Column gap="2" minWidth="0">
          <Text variant="label-default-s" truncate>
            {item.title}
          </Text>
          <Text variant="body-default-xs" onBackground="neutral-weak">
            /{item.type === "project" ? "work" : "blog"}/{item.slug}
          </Text>
        </Column>
      ),
    },
    {
      key: "type",
      title: <Text variant="label-default-s">Type</Text>,
      render: (item) => (
        <Tag size="s" variant={item.type === "project" ? "brand" : "neutral"}>
          {item.type === "project" ? t("projects.title") : t("blog.title")}
        </Tag>
      ),
    },
    {
      key: "date",
      title: <Text variant="label-default-s">Date</Text>,
      render: (item) => (
        <Text variant="label-default-s" onBackground="neutral-weak">
          {formatDate(item.updated_at)}
        </Text>
      ),
    },
    {
      key: "status",
      title: <Text variant="label-default-s">Status</Text>,
      render: (item) => (
        <Row gap="8" vertical="center">
          <StatusIndicator color={item.status === "published" ? "green" : "yellow"} />
          <Text variant="label-default-s">
            {item.status === "published" ? t("dashboard.published") : t("dashboard.drafts")}
          </Text>
        </Row>
      ),
    },
    {
      key: "actions",
      title: <Text variant="label-default-s">Action</Text>,
      align: "end",
      render: (item) => (
        <Button
          size="s"
          variant="tertiary"
          href={item.type === "project" ? `/admin/project/${item.id}` : `/admin/blog/${item.id}`}
          prefixIcon="pencil"
        >
          {t("common.edit")}
        </Button>
      ),
    },
  ];

  const statusItems = [
    {
      name: `${t("blog.title")}: ${stats.posts} items`,
      status: stats.published > 0 ? "Active" : "Draft",
      icon: "book" as const,
      type: "blog",
      href: "/admin/blog",
    },
    {
      name: `${t("projects.title")}: ${stats.projects} showcase`,
      status: stats.projects > 0 ? "On Track" : "Pending",
      icon: "grid" as const,
      type: "project",
      href: "/admin/project",
    },
    {
      name: "Gallery & Portfolio Media",
      status: "Active",
      icon: "gallery" as const,
      type: "all",
      href: "/admin/gallery",
    },
    {
      name: "About Page & Bio",
      status: "On Track",
      icon: "person" as const,
      type: "all",
      href: "/admin/about",
    },
    {
      name: "Social Media Links",
      status: "Active",
      icon: "openLink" as const,
      type: "all",
      href: "/admin/social",
    },
    {
      name: "Site Status",
      status: "Online",
      icon: "globe" as const,
      type: "all",
      href: "/",
    },
  ];

  const filteredStatusItems = statusItems.filter(
    (item) => statusTab === "all" || item.type === "all" || item.type === statusTab,
  );

  return (
    <Column fillWidth gap="m">
      {/* Header with Title and Quick Action Buttons */}
      <Column fillWidth gap="4" paddingTop="s" paddingX="16">
        <Row vertical="center" fillWidth horizontal="between" gap="8" wrap>
          <Heading variant="display-strong-s">{t("dashboard.title")}</Heading>
          <Row gap="8">
            <Button href="/admin/blog/new" prefixIcon="plus" size="s" data-border="rounded">
              {t("dashboard.newPost")}
            </Button>
            <Button
              href="/admin/project/new"
              prefixIcon="plus"
              size="s"
              variant="secondary"
              data-border="rounded"
            >
              {t("dashboard.newProject")}
            </Button>
          </Row>
        </Row>
        <Text variant="body-default-m" onBackground="neutral-medium">
          {t("dashboard.subtitle")}
        </Text>
      </Column>

      {/* Scroller with Stat Cards & Sparkline charts */}
      <Scroller fadeColor="surface">
        <Row fitWidth flex={1} gap="8">
          <StatCard title={t("dashboard.posts")} value={stats.posts} href="/admin/blog" />
          <StatCard title={t("dashboard.published")} value={stats.published} href="/admin/blog" />
          <StatCard title={t("dashboard.drafts")} value={stats.drafts} href="/admin/blog" />
          <StatCard title={t("dashboard.projects")} value={stats.projects} href="/admin/project" />
        </Row>
      </Scroller>

      {/* Publication trends */}
      <Column fillWidth gap="4" marginTop="s">
        <LineChart
          height={12}
          minHeight={12}
          border="neutral-alpha-weak"
          axis="x"
          grid="y"
          title={t("dashboard.trendsTitle")}
          description={t("dashboard.trendsDescription")}
          date={{ format: "MMM" }}
          series={[{ key: "published", color: "blue" }]}
          legend={{ display: false }}
          data={trendData}
          emptyState={t("dashboard.trendsEmpty")}
        />
      </Column>

      {/* 2-Column Grid: Status overview & Recent activity */}
      <Grid columns="2" m={{ columns: 1 }} gap="m" fillWidth>
        {/* Column 1: Status */}
        <Column fillWidth border="neutral-alpha-weak" radius="l" overflow="hidden" height={22}>
          <Row
            vertical="center"
            horizontal="between"
            fillWidth
            paddingLeft="24"
            paddingRight="12"
            paddingY="12"
            gap="m"
            wrap
          >
            <Heading wrap="nowrap" variant="heading-strong-s">
              Content status
            </Heading>
            <Row gap="4">
              <Button
                weight="default"
                variant={statusTab === "all" ? "primary" : "secondary"}
                size="s"
                onClick={() => setStatusTab("all")}
              >
                All
              </Button>
              <Button
                weight="default"
                variant={statusTab === "blog" ? "primary" : "secondary"}
                size="s"
                onClick={() => setStatusTab("blog")}
              >
                {t("blog.title")}
              </Button>
              <Button
                weight="default"
                variant={statusTab === "project" ? "primary" : "secondary"}
                size="s"
                onClick={() => setStatusTab("project")}
              >
                {t("projects.title")}
              </Button>
            </Row>
          </Row>

          <Column fillWidth border="neutral-alpha-weak" topRadius="l" overflowY="auto">
            {filteredStatusItems.map((item, index) => (
              <StatusItem
                key={index}
                name={item.name}
                status={item.status}
                icon={item.icon}
                href={item.href}
              />
            ))}
          </Column>
        </Column>

        {/* Column 2: Recent Activity */}
        <Column border="neutral-alpha-weak" radius="l" fillWidth overflow="hidden" height={22}>
          <Row
            fillWidth
            vertical="center"
            horizontal="between"
            paddingLeft="24"
            paddingRight="12"
            paddingY="12"
            gap="16"
            wrap
          >
            <Heading wrap="nowrap" variant="heading-strong-s">
              Recent activity
            </Heading>
            <Button
              size="s"
              weight="default"
              variant="secondary"
              suffixIcon="chevronRight"
              href="/admin/blog"
            >
              View all
            </Button>
          </Row>
          <Column fillWidth border="neutral-alpha-weak" topRadius="l" overflowY="auto">
            {recent.length === 0 ? (
              <Column padding="24" center fill>
                <Text variant="body-default-m" onBackground="neutral-weak">
                  {t("dashboard.noPosts")}
                </Text>
              </Column>
            ) : (
              recent.map((post, index) => (
                <ActivityItem
                  key={post.id || index}
                  action={`Updated "${post.title}"`}
                  time={formatDate(post.updated_at)}
                  icon={post.type === "project" ? "grid" : "pencil"}
                  href={
                    post.type === "project" ? `/admin/project/${post.id}` : `/admin/blog/${post.id}`
                  }
                />
              ))
            )}
          </Column>
        </Column>
      </Grid>

      {/* Interactive Data Table referencing Table1 */}
      <Table1
        background="surface"
        heading={
          <Row gap="8" vertical="center">
            <Text variant="label-default-m">
              {t("blog.title")} &amp; {t("projects.title")}
            </Text>
            <Tag size="s" variant="neutral">
              {tableData.length}
            </Tag>
          </Row>
        }
        data={tableData}
        columns={tableColumns}
        selectable
        getId={(i) => i.id}
        showSearch
        initialItemsPerPage={5}
        itemsPerPageOptions={[5, 10, 25, 50]}
        filterFn={(item, q) =>
          [item.id, item.title, item.slug, item.type, item.status]
            .filter(Boolean)
            .some((v) => String(v).toLowerCase().includes(q))
        }
      />
    </Column>
  );
}
