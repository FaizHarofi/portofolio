"use client";

import { Card, Column, Media, Row, Avatar, Text } from "@once-ui-system/core";
import { useSiteLanguage, useSitePerson } from "@/components/SiteDataProvider";
import { formatDate } from "@/utils/formatDate";
import type { Post } from "@/types/db.types";

interface PostProps {
  post: Post;
  thumbnail: boolean;
  direction?: "row" | "column";
}

export default function Post({ post, thumbnail, direction }: PostProps) {
  const language = useSiteLanguage();
  const person = useSitePerson();

  return (
    <Card
      fillWidth
      href={`/blog/${post.slug}`}
      transition="micro-medium"
      direction={direction}
      border="transparent"
      background="transparent"
      padding="4"
      radius="l-4"
      gap={direction === "column" ? undefined : "24"}
      s={{ direction: "column" }}
    >
      {post.coverImage && thumbnail && (
        <Media
          priority
          sizes="(max-width: 768px) 100vw, 640px"
          border="neutral-alpha-weak"
          cursor="interactive"
          radius="l"
          src={post.coverImage}
          alt={post.title}
          aspectRatio="16 / 9"
        />
      )}
      <Row fillWidth>
        <Column maxWidth={28} paddingY="24" paddingX="l" gap="20" vertical="center">
          <Row gap="24" vertical="center">
            <Row vertical="center" gap="16">
              <Avatar src={person.avatar} size="s" />
              <Text variant="label-default-s">{person.name}</Text>
            </Row>
            {post.publishedAt && (
              <Text variant="body-default-xs" onBackground="neutral-weak">
                {formatDate(post.publishedAt, false, language)}
              </Text>
            )}
          </Row>
          <Text variant="heading-strong-l" wrap="balance">
            {post.title}
          </Text>
          {post.tag && (
            <Text variant="label-strong-s" onBackground="neutral-weak">
              {post.tag}
            </Text>
          )}
        </Column>
      </Row>
    </Card>
  );
}
