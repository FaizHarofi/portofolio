import { Mailchimp } from "@/components";
import { Posts } from "@/components/blog/Posts";
import { Projects } from "@/components/work/Projects";
import { getAbout, getHome, getPerson } from "@/lib/data/content";
import { getPublishedPosts } from "@/lib/data/posts";
import { getSiteLanguage } from "@/lib/data/settings";
import { baseURL, copy, routes } from "@/resources";
import type { SiteLanguage } from "@/types/db.types";
import { isWithinRecentWindow, normalizeRecentWindowDays } from "@/utils/recentWindow";
import {
  Avatar,
  Badge,
  Button,
  Column,
  Heading,
  Line,
  Meta,
  RevealFx,
  Row,
  Schema,
  SmartLink,
  Text,
} from "@once-ui-system/core";

export const revalidate = 3600;

function formatAchievementDate(value: string | undefined, language: SiteLanguage) {
  if (!value) return "";
  const parts = value.split("-").map(Number);
  const locale = language === "id" ? "id-ID" : "en-US";
  if (parts.length === 3 && parts[0] && parts[1] && parts[2]) {
    return new Date(parts[0], parts[1] - 1, parts[2]).toLocaleDateString(locale, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }
  const [year, month] = parts;
  return year && month
    ? new Date(year, month - 1).toLocaleDateString(locale, { month: "short", year: "numeric" })
    : value;
}

export async function generateMetadata() {
  const home = await getHome();

  return Meta.generate({
    title: home.title,
    description: home.description,
    baseURL: baseURL,
    path: home.path,
    image: home.image,
  });
}

export default async function Home() {
  const language = await getSiteLanguage();
  const c = copy[language];
  const [home, about, person, allBlogs, allProjects] = await Promise.all([
    getHome(),
    getAbout(),
    getPerson(),
    routes["/blog"] ? getPublishedPosts("blog") : Promise.resolve([]),
    getPublishedPosts("project"),
  ]);

  const windowDays = normalizeRecentWindowDays(home.recentWindowDays);
  const recentProjects = allProjects.filter((post) =>
    isWithinRecentWindow(post.publishedAt ?? post.updatedAt, windowDays),
  );
  const recentBlogs = allBlogs.filter((post) =>
    isWithinRecentWindow(post.publishedAt ?? post.updatedAt, windowDays),
  );
  const recentAchievements =
    about.achievements?.display && about.achievements.items.length > 0
      ? about.achievements.items
          .flatMap((parent) =>
            parent.items && parent.items.length > 0
              ? parent.items.map((sub) => ({
                  title: sub.title,
                  issuer: [parent.title, parent.issuer].filter(Boolean).join(" · "),
                  date: sub.date || parent.date,
                  link: sub.link || parent.link,
                }))
              : [
                  {
                    title: parent.title,
                    issuer: parent.issuer,
                    date: parent.date,
                    link: parent.link,
                  },
                ],
          )
          .filter((item) => isWithinRecentWindow(item.date, windowDays))
          .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""))
          .slice(0, 3)
      : [];

  return (
    <Column maxWidth="m" gap="xl" paddingY="12" horizontal="center">
      <Schema
        as="webPage"
        baseURL={baseURL}
        path={home.path}
        title={home.title}
        description={home.description}
        image={`/api/og/generate?title=${encodeURIComponent(home.title)}`}
        author={{
          name: person.name,
          url: `${baseURL}${about.path}`,
          image: `${baseURL}${person.avatar}`,
        }}
      />
      <Column fillWidth horizontal="center" gap="m">
        <Column maxWidth="s" horizontal="center" align="center">
          {home.featured.display && (
            <RevealFx
              fillWidth
              horizontal="center"
              paddingTop="16"
              paddingBottom="32"
              paddingLeft="12"
            >
              <Badge
                background="brand-alpha-weak"
                paddingX="12"
                paddingY="4"
                onBackground="neutral-strong"
                textVariant="label-default-s"
                arrow={false}
              >
                <Row paddingY="2">{home.featured.title}</Row>
              </Badge>
            </RevealFx>
          )}
          <RevealFx translateY="4" fillWidth horizontal="center" paddingBottom="16">
            <Heading wrap="balance" variant="display-strong-l">
              {home.headline}
            </Heading>
          </RevealFx>
          <RevealFx translateY="8" delay={0.2} fillWidth horizontal="center" paddingBottom="32">
            <Text wrap="balance" onBackground="neutral-weak" variant="heading-default-xl">
              {home.subline}
            </Text>
          </RevealFx>
          <RevealFx paddingTop="12" delay={0.4} horizontal="center" paddingLeft="12">
            <Button
              id="about"
              data-border="rounded"
              href={about.path}
              variant="secondary"
              size="m"
              weight="default"
              arrowIcon
            >
              <Row gap="8" vertical="center" paddingRight="4">
                {about.avatar.display && (
                  <Avatar
                    marginRight="8"
                    style={{ marginLeft: "-0.75rem" }}
                    src={person.avatar}
                    size="m"
                  />
                )}
                {about.title}
              </Row>
            </Button>
          </RevealFx>
        </Column>
      </Column>
      {recentProjects.length > 0 && (
        <RevealFx translateY="16" delay={0.6} fillWidth>
          <Column fillWidth gap="24" marginBottom="l">
            <Row fillWidth horizontal="between" vertical="center" wrap gap="12">
              <Heading as="h2" variant="display-strong-xs">
                {c.recentProjects}
              </Heading>
              <Button href="/project" variant="tertiary" size="s" arrowIcon>
                {c.viewAllProjects}
              </Button>
            </Row>
            <Projects items={recentProjects} range={[1, 4]} columns="2" compact />
          </Column>
        </RevealFx>
      )}
      {routes["/blog"] && recentBlogs.length > 0 && (
        <Column fillWidth gap="24" marginBottom="l">
          <Row fillWidth paddingRight="64">
            <Line maxWidth={48} />
          </Row>
          <Row fillWidth gap="24" marginTop="40" s={{ direction: "column" }}>
            <Row flex={1} paddingLeft="l" paddingTop="24">
              <Heading as="h2" variant="display-strong-xs" wrap="balance">
                {c.latestFromBlog}
              </Heading>
            </Row>
            <Row flex={3} paddingX="20">
              <Posts items={recentBlogs} range={[1, 2]} columns="2" />
            </Row>
          </Row>
          <Row fillWidth paddingLeft="64" horizontal="end">
            <Line maxWidth={48} />
          </Row>
        </Column>
      )}
      {recentAchievements.length > 0 && (
        <Column fillWidth gap="20" marginBottom="l">
          <Row fillWidth horizontal="between" vertical="center" wrap gap="12">
            <Heading as="h2" variant="display-strong-xs">
              {c.recentAchievements}
            </Heading>
            <Button
              href={`${about.path}#${encodeURIComponent(c.achievementsSection)}`}
              variant="tertiary"
              size="s"
              arrowIcon
            >
              {c.viewAllAchievements}
            </Button>
          </Row>
          <Column fillWidth gap="12">
            {recentAchievements.map((item, index) => (
              <Row
                key={`${item.title}-${index}`}
                fillWidth
                padding="16"
                radius="l"
                background="surface"
                border="neutral-alpha-weak"
                horizontal="between"
                vertical="center"
                gap="16"
                wrap
              >
                <Column gap="4" style={{ minWidth: 0, flex: 1 }}>
                  <Text variant="heading-strong-s">{item.title}</Text>
                  {item.issuer && (
                    <Text variant="body-default-xs" onBackground="brand-weak">
                      {item.issuer}
                    </Text>
                  )}
                </Column>
                <Row gap="16" vertical="center" wrap>
                  {item.date && (
                    <Text variant="body-default-xs" onBackground="neutral-weak">
                      {formatAchievementDate(item.date, language)}
                    </Text>
                  )}
                  {item.link && (
                    <SmartLink
                      href={item.link}
                      suffixIcon="arrowUpRightFromSquare"
                      style={{ margin: "0", width: "fit-content" }}
                    >
                      <Text variant="body-default-xs">{c.viewCredential}</Text>
                    </SmartLink>
                  )}
                </Row>
              </Row>
            ))}
          </Column>
        </Column>
      )}
      <Mailchimp />
    </Column>
  );
}
