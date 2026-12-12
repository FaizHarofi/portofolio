import { ProjectCard } from "@/components";
import { type Post, getPublishedPosts } from "@/lib/data/posts";
import { parseTechList } from "@/utils/techIcons";
import { Grid } from "@once-ui-system/core";
import type { ReactNode } from "react";

interface ProjectsProps {
  items?: Post[];
  range?: [number, number?];
  columns?: "1" | "2";
  compact?: boolean;
  exclude?: string[];
  fallback?: ReactNode;
}

export async function Projects({
  items,
  range,
  columns = "1",
  compact = false,
  exclude,
  fallback,
}: ProjectsProps) {
  let allProjects = items ?? (await getPublishedPosts("project"));

  if (exclude && exclude.length > 0) {
    allProjects = allProjects.filter((post) => !exclude.includes(post.slug));
  }

  const displayedProjects = range
    ? allProjects.slice(range[0] - 1, range[1] ?? allProjects.length)
    : allProjects;

  if (displayedProjects.length === 0) {
    return <>{fallback}</>;
  }

  const toSlides = (project: (typeof displayedProjects)[number]) =>
    project.images.length > 0
      ? project.images.map((image) => image.src)
      : project.coverImage
        ? [project.coverImage]
        : [];

  return (
    <Grid
      columns={columns}
      s={{ columns: 1 }}
      fillWidth
      marginBottom={compact ? "0" : "40"}
      paddingX={compact ? "0" : "l"}
      gap="20"
    >
      {displayedProjects.map((post, index) => (
        <ProjectCard
          priority={index < 2}
          key={post.slug}
          compact={compact}
          href={`/project/${post.slug}`}
          images={toSlides(post)}
          title={post.title}
          description={post.summary}
          tech={parseTechList(post.tag)}
          content={post.body.kind === "html" ? post.body.html : post.body.source}
          avatars={post.team
            .filter((member) => member.avatar)
            .map((member) => ({
              src: member.avatar as string,
            }))}
          link={post.link ?? ""}
        />
      ))}
    </Grid>
  );
}
