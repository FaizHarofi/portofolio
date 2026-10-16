import { ScrollToHash } from "@/components";
import { CustomMDX } from "@/components/mdx";
import { Projects } from "@/components/work/Projects";
import { getAbout, getPageTitle, getPerson, getWork } from "@/lib/data/content";
import { getPublishedPostBySlug, getPublishedPostSlugs, getPublishedPosts } from "@/lib/data/posts";
import { getSiteLanguage } from "@/lib/data/settings";
import { baseURL, copy } from "@/resources";
import { formatDate } from "@/utils/formatDate";
import { parseTechList, techIconKey } from "@/utils/techIcons";
import {
  AvatarGroup,
  Column,
  Heading,
  Line,
  Media,
  Meta,
  Row,
  Schema,
  SmartLink,
  Tag,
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

  const hero = post.images[0]?.src ?? post.coverImage;
  const tech = parseTechList(post.tag);

  return (
    <Column as="section" maxWidth="m" horizontal="center" gap="l">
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
        {tech.length > 0 && (
          <Row gap="8" wrap horizontal="center">
            {tech.map((name) => (
              <Tag key={name} size="s" prefixIcon={techIconKey(name) ?? undefined}>
                {name}
              </Tag>
            ))}
          </Row>
        )}
      </Column>
      {post.team.length > 0 && (
        <Row marginBottom="32" horizontal="center">
          <Row gap="16" vertical="center">
            <AvatarGroup reverse avatars={avatars} size="s" />
            <Text variant="label-default-m" onBackground="brand-weak">
              {post.team.map((member, idx) => (
                <span key={idx}>
                  {idx > 0 && (
                    <Text as="span" onBackground="neutral-weak">
                      ,{" "}
                    </Text>
                  )}
                  <SmartLink href={member.linkedIn}>{member.name}</SmartLink>
                </span>
              ))}
            </Text>
          </Row>
        </Row>
      )}
      {hero && (
        <Media
          priority
          aspectRatio="16 / 9"
          radius="m"
          alt={post.images[0]?.alt ?? post.title}
          src={hero}
        />
      )}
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
