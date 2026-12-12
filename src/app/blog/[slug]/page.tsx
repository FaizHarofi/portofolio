import { ScrollToHash } from "@/components";
import { CopyButton } from "@/components/CopyButton";
import { ReadingProgress } from "@/components/ReadingProgress";
import { CustomMDX } from "@/components/mdx";
import { Posts } from "@/components/blog/Posts";
import { getAbout, getBlog, getPageTitle, getPerson } from "@/lib/data/content";
import { getPublishedPostBySlug, getPublishedPostSlugs, getPublishedPosts } from "@/lib/data/posts";
import { getSiteLanguage } from "@/lib/data/settings";
import { baseURL, copy } from "@/resources";
import { formatDate } from "@/utils/formatDate";
import { estimateReadingMinutes } from "@/utils/readingTime";
import {
  Avatar,
  Column,
  Heading,
  HeadingNav,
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
  const slugs = await getPublishedPostSlugs("blog");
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

  const post = await getPublishedPostBySlug("blog", slugPath);

  if (!post) return {};

  const blog = await getBlog();
  const title = await getPageTitle(post.title);

  return Meta.generate({
    title,
    description: post.summary,
    baseURL: baseURL,
    image: post.coverImage || `/api/og/generate?title=${encodeURIComponent(title)}`,
    path: `${blog.path}/${post.slug}`,
  });
}

export default async function Blog({ params }: { params: Promise<{ slug: string | string[] }> }) {
  const routeParams = await params;
  const slugPath = Array.isArray(routeParams.slug)
    ? routeParams.slug.join("/")
    : routeParams.slug || "";

  const post = await getPublishedPostBySlug("blog", slugPath);

  if (!post) {
    notFound();
  }

  const language = await getSiteLanguage();
  const c = copy[language];
  const [about, blog, person] = await Promise.all([getAbout(), getBlog(), getPerson()]);
  const allPosts = await getPublishedPosts("blog");
  const relatedCount = allPosts.length - 1;
  const readingMinutes = estimateReadingMinutes(post.body);

  return (
    <Row fillWidth>
      <ReadingProgress />
      <Row maxWidth={12} m={{ hide: true }} />
      <Row fillWidth horizontal="center">
        <Column as="section" maxWidth="m" horizontal="center" gap="l" paddingTop="24">
          <Schema
            as="blogPosting"
            baseURL={baseURL}
            path={`${blog.path}/${post.slug}`}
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
            <SmartLink href="/blog">
              <Text variant="label-strong-m">{blog.label}</Text>
            </SmartLink>
            <Text variant="body-default-xs" onBackground="neutral-weak" marginBottom="12">
              {[
                post.publishedAt ? formatDate(post.publishedAt, false, language) : null,
                `${readingMinutes} ${c.minRead}`,
              ]
                .filter(Boolean)
                .join(" · ")}
            </Text>
            <Heading variant="display-strong-m">{post.title}</Heading>
            {post.subtitle && (
              <Text
                variant="body-default-l"
                onBackground="neutral-weak"
                align="center"
                style={{ fontStyle: "italic" }}
              >
                {post.subtitle}
              </Text>
            )}
          </Column>
          <Row marginBottom="32" horizontal="center" vertical="center" gap="16" wrap>
            <Row gap="12" vertical="center">
              <Avatar size="s" src={person.avatar} />
              <Text variant="label-default-m" onBackground="brand-weak">
                {person.name}
              </Text>
            </Row>
            <CopyButton mode="url" size="s" variant="tertiary" />
          </Row>
          {post.coverImage && (
            <Media
              src={post.coverImage}
              alt={post.title}
              aspectRatio="16/9"
              priority
              sizes="(min-width: 768px) 100vw, 768px"
              border="neutral-alpha-weak"
              radius="l"
              marginTop="12"
              marginBottom="8"
            />
          )}
          <Column as="article" maxWidth="s">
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
              <Text as="h2" id="recent-posts" variant="heading-strong-xl" marginBottom="24">
                {c.recentPosts}
              </Text>
              <Posts
                exclude={[post.slug]}
                range={[1, 2]}
                columns="2"
                thumbnail
                direction="column"
              />
            </Column>
          )}
          <ScrollToHash />
        </Column>
      </Row>
      <Column
        maxWidth={12}
        paddingLeft="40"
        fitHeight
        position="sticky"
        top="80"
        gap="16"
        m={{ hide: true }}
      >
        <HeadingNav fitHeight />
      </Column>
    </Row>
  );
}
