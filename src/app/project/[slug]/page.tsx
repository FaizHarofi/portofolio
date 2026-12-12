import { ScrollToHash } from "@/components";
import { CopyButton } from "@/components/CopyButton";
import { ReadingProgress } from "@/components/ReadingProgress";
import { TechIcon } from "@/components/TechIcon";
import { CustomMDX } from "@/components/mdx";
import { Projects } from "@/components/work/Projects";
import { getAbout, getPageTitle, getPerson, getWork } from "@/lib/data/content";
import { getPublishedPostBySlug, getPublishedPostSlugs, getPublishedPosts } from "@/lib/data/posts";
import { getSiteLanguage } from "@/lib/data/settings";
import { baseURL, copy } from "@/resources";
import { formatDate } from "@/utils/formatDate";
import { parseTechList, stackIconName, techIconKey } from "@/utils/techIcons";
import cardStyles from "@/components/ProjectCard.module.scss";
import {
  AvatarGroup,
  Button,
  Carousel,
  Column,
  Heading,
  Line,
  Media,
  Meta,
  Row,
  Schema,
  SmartLink,
  Text,
} from "@once-ui-system/core";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const slugs = await getPublishedPostSlugs("project");
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string | string[] }>;
}): Promise<Metadata> {
  const routeParams = await params;
  const slugPath = Array.isArray(routeParams.slug)
    ? routeParams.slug.join("/")
    : routeParams.slug || "";

  const post = await getPublishedPostBySlug("project", slugPath);

  if (!post) return {};

  const work = await getWork();
  const title = await getPageTitle(post.title);

  return Meta.generate({
    title,
    description: post.summary,
    baseURL: baseURL,
    image: post.coverImage || `/api/og/generate?title=${encodeURIComponent(title)}`,
    path: `${work.path}/${post.slug}`,
  });
}

export default async function Project({
  params,
}: {
  params: Promise<{ slug: string | string[] }>;
}) {
  const routeParams = await params;
  const slugPath = Array.isArray(routeParams.slug)
    ? routeParams.slug.join("/")
    : routeParams.slug || "";

  const post = await getPublishedPostBySlug("project", slugPath);

  if (!post) {
    notFound();
  }

  const language = await getSiteLanguage();
  const c = copy[language];
  const [about, person, work] = await Promise.all([getAbout(), getPerson(), getWork()]);
  const allPosts = await getPublishedPosts("project");
  const relatedCount = allPosts.length - 1;

  const avatars = post.team
    .filter((member) => member.avatar)
    .map((member) => ({
      src: member.avatar as string,
    }));

  const slides =
    post.images.length > 0
      ? post.images.map((image) => ({
          slide: image.src,
          alt: image.alt ?? post.title,
        }))
      : post.coverImage
        ? [{ slide: post.coverImage, alt: post.title }]
        : [];
  const tech = parseTechList(post.tag);

  return (
    <Column as="section" maxWidth="m" horizontal="center" gap="l">
      <ReadingProgress />
      <Schema
        as="blogPosting"
        baseURL={baseURL}
        path={`${work.path}/${post.slug}`}
        title={post.title}
        description={post.summary}
        datePublished={post.publishedAt ?? undefined}
        dateModified={post.updatedAt}
        image={post.coverImage || `/api/og/generate?title=${encodeURIComponent(post.title)}`}
        author={{
          name: person.name,
          url: `${baseURL}${about.path}`,
          image: `${baseURL}${person.avatar}`,
        }}
      />
      <Column maxWidth="s" gap="16" horizontal="center" align="center">
        <SmartLink href="/project">
          <Text variant="label-strong-m">{work.label}</Text>
        </SmartLink>
        <Text variant="body-default-xs" onBackground="neutral-weak" marginBottom="12">
          {post.publishedAt && formatDate(post.publishedAt, false, language)}
        </Text>
        <Heading variant="display-strong-m">{post.title}</Heading>
        {tech.some((name) => Boolean(stackIconName(name) || techIconKey(name))) && (
          <Row gap="12" wrap horizontal="center" vertical="center">
            {tech
              .filter((name) => Boolean(stackIconName(name) || techIconKey(name)))
              .map((name) => (
                <span
                  key={name}
                  className={cardStyles.techIconOnly}
                  title={name}
                  aria-label={name}
                >
                  <TechIcon name={name} label={name} size={22} />
                </span>
              ))}
          </Row>
        )}
        <Row paddingTop="8" gap="8" wrap horizontal="center" vertical="center">
          {post.link && (
            <Button
              href={post.link}
              variant="secondary"
              size="s"
              suffixIcon="arrowUpRightFromSquare"
              data-border="rounded"
            >
              {c.viewProject}
            </Button>
          )}
          <CopyButton mode="url" size="s" variant="tertiary" />
        </Row>
      </Column>
      {post.team.length > 0 && (
        <Row marginBottom="32" horizontal="center">
          <Row gap="16" vertical="center">
            {avatars.length > 0 && <AvatarGroup reverse avatars={avatars} size="s" />}
            <Text variant="label-default-m" onBackground="brand-weak">
              {post.team.map((member, idx) => (
                <span key={`${member.name}-${idx}`}>
                  {idx > 0 && (
                    <Text as="span" onBackground="neutral-weak">
                      ,{" "}
                    </Text>
                  )}
                  {member.linkedIn ? (
                    <SmartLink href={member.linkedIn}>{member.name}</SmartLink>
                  ) : (
                    <span>{member.name}</span>
                  )}
                  {member.role && (
                    <Text as="span" onBackground="neutral-weak">
                      {" "}
                      ({member.role})
                    </Text>
                  )}
                </span>
              ))}
            </Text>
          </Row>
        </Row>
      )}
      {slides.length > 1 ? (
        <Carousel
          priority
          aspectRatio="16 / 9"
          sizes="(max-width: 960px) 100vw, 960px"
          items={slides}
        />
      ) : slides.length === 1 ? (
        <Media
          enlarge
          priority
          aspectRatio="16 / 9"
          radius="m"
          alt={slides[0].alt}
          src={slides[0].slide}
        />
      ) : null}
      <Column style={{ margin: "auto" }} as="article" maxWidth="xs">
        <Column className="article-body">
          {post.body.kind === "mdx" ? (
            <CustomMDX source={post.body.source} />
          ) : (
            <Column dangerouslySetInnerHTML={{ __html: post.body.html }} />
          )}
        </Column>
      </Column>
      {relatedCount > 0 && (
        <Column fillWidth gap="40" horizontal="center" marginTop="40">
          <Line maxWidth="40" />
          <Heading as="h2" variant="heading-strong-xl" marginBottom="24">
            {c.relatedProjects}
          </Heading>
          <Projects exclude={[post.slug]} range={[1, 3]} columns="2" compact />
        </Column>
      )}
      <ScrollToHash />
    </Column>
  );
}
