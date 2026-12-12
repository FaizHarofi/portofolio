import { type Post as PostItem, getPublishedPosts } from "@/lib/data/posts";
import { Grid } from "@once-ui-system/core";
import type { ReactNode } from "react";
import Post from "./Post";

interface PostsProps {
  items?: PostItem[];
  range?: [number] | [number, number];
  columns?: "1" | "2" | "3";
  thumbnail?: boolean;
  direction?: "row" | "column";
  exclude?: string[];
  fallback?: ReactNode;
}

export async function Posts({
  items,
  range,
  columns = "1",
  thumbnail = false,
  exclude = [],
  direction,
  fallback,
}: PostsProps) {
  let allBlogs = items ?? (await getPublishedPosts("blog"));

  if (exclude.length) {
    allBlogs = allBlogs.filter((post) => !exclude.includes(post.slug));
  }

  const displayedBlogs = range
    ? allBlogs.slice(range[0] - 1, range.length === 2 ? range[1] : allBlogs.length)
    : allBlogs;

  if (displayedBlogs.length === 0) {
    return <>{fallback}</>;
  }

  return (
    <Grid columns={columns} s={{ columns: 1 }} fillWidth marginBottom="40" gap="16">
      {displayedBlogs.map((post) => (
        <Post key={post.slug} post={post} thumbnail={thumbnail} direction={direction} />
      ))}
    </Grid>
  );
}
