"use client";

import { useSiteCopy } from "@/components/SiteDataProvider";
import type { Post as PostItem } from "@/types/db.types";
import { Column, Grid, Row, Text, ToggleButton } from "@once-ui-system/core";
import { useMemo, useState } from "react";
import Post from "./Post";

export function PostsFilterable({ posts }: { posts: PostItem[] }) {
  const c = useSiteCopy();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const categories = useMemo(() => {
    const map = new Map<string, number>();
    for (const post of posts) {
      const cat = post.tag?.trim();
      if (!cat) continue;
      map.set(cat, (map.get(cat) ?? 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [posts]);

  const filtered = useMemo(() => {
    if (selectedCategory === "all") return posts;
    return posts.filter(
      (post) => post.tag?.trim().toLowerCase() === selectedCategory.toLowerCase(),
    );
  }, [posts, selectedCategory]);

  return (
    <Column fillWidth gap="24">
      {posts.length >= 2 && categories.length >= 2 && (
        <Row gap="8" wrap vertical="center">
          <ToggleButton
            size="s"
            selected={selectedCategory === "all"}
            label={`${c.filterAll} (${posts.length})`}
            onClick={() => setSelectedCategory("all")}
          />
          {categories.map(([cat, count]) => (
            <ToggleButton
              key={cat}
              size="s"
              selected={selectedCategory === cat}
              label={`${cat} (${count})`}
              onClick={() => setSelectedCategory(cat)}
            />
          ))}
        </Row>
      )}

      {filtered.length === 0 ? (
        <Column fillWidth horizontal="center" paddingY="48">
          <Text variant="body-default-m" onBackground="neutral-weak">
            {c.noMatchingItems}
          </Text>
        </Column>
      ) : selectedCategory === "all" && filtered.length >= 3 ? (
        <Column fillWidth gap="24">
          <Post post={filtered[0]} thumbnail direction="row" />
          <Grid columns="2" s={{ columns: 1 }} fillWidth gap="20">
            {filtered.slice(1).map((post) => (
              <Post key={post.slug} post={post} thumbnail direction="column" />
            ))}
          </Grid>
        </Column>
      ) : (
        <Grid columns="2" s={{ columns: 1 }} fillWidth gap="20">
          {filtered.map((post) => (
            <Post key={post.slug} post={post} thumbnail direction="column" />
          ))}
        </Grid>
      )}
    </Column>
  );
}
