"use client";

import { useSiteCopy, useSiteLanguage, useSitePerson } from "@/components/SiteDataProvider";
import type { Post as PostType } from "@/types/db.types";
import { formatDate } from "@/utils/formatDate";
import { estimateReadingMinutes } from "@/utils/readingTime";
import { Avatar, Media, Row, Tag, Text } from "@once-ui-system/core";
import classNames from "classnames";
import Link from "next/link";
import styles from "./Post.module.scss";

interface PostProps {
  post: PostType;
  thumbnail: boolean;
  direction?: "row" | "column";
}

export default function Post({ post, thumbnail, direction }: PostProps) {
  const c = useSiteCopy();
  const language = useSiteLanguage();
  const person = useSitePerson();
  const minutes = estimateReadingMinutes(post.body);
  const isRow = direction === "row" && Boolean(post.coverImage && thumbnail);

  return (
    <Link
      href={`/blog/${post.slug}`}
      className={classNames(styles.card, isRow && styles.rowLayout)}
    >
      {post.coverImage && thumbnail && (
        <div className={styles.mediaWrap}>
          <Media
            priority
            sizes="(max-width: 768px) 100vw, 640px"
            src={post.coverImage}
            alt={post.title}
            aspectRatio="16 / 9"
          />
        </div>
      )}
      <div className={styles.body}>
        <div className={styles.meta}>
          <Row vertical="center" gap="8">
            <Avatar src={person.avatar} size="xs" />
            <Text variant="label-default-xs">{person.name}</Text>
          </Row>
          <Text variant="body-default-xs" onBackground="neutral-weak">
            {[
              post.publishedAt ? formatDate(post.publishedAt, false, language) : null,
              `${minutes} ${c.minRead}`,
            ]
              .filter(Boolean)
              .join(" · ")}
          </Text>
        </div>

        <Text variant="heading-strong-l" wrap="balance">
          {post.title}
        </Text>

        {post.summary?.trim() && (
          <Text className={styles.clamp} variant="body-default-s" onBackground="neutral-weak">
            {post.summary}
          </Text>
        )}

        {post.tag && (
          <Row paddingTop="4">
            <Tag size="s" variant="neutral">
              {post.tag}
            </Tag>
          </Row>
        )}
      </div>
    </Link>
  );
}
