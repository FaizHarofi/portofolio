"use client";

import { ProjectCard } from "@/components/ProjectCard";
import { useSiteCopy } from "@/components/SiteDataProvider";
import { TechIcon } from "@/components/TechIcon";
import type { Post } from "@/types/db.types";
import { parseTechList, stackIconName, techIconKey } from "@/utils/techIcons";
import { Column, Grid, Row, Text, ToggleButton } from "@once-ui-system/core";
import { useMemo, useState } from "react";

export function ProjectsFilterable({ projects }: { projects: Post[] }) {
  const c = useSiteCopy();
  const [selectedTech, setSelectedTech] = useState<string>("all");

  const techCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const project of projects) {
      const unique = new Set(parseTechList(project.tag));
      for (const name of unique) {
        map.set(name, (map.get(name) ?? 0) + 1);
      }
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [projects]);

  const filtered = useMemo(() => {
    if (selectedTech === "all") return projects;
    return projects.filter((project) =>
      parseTechList(project.tag).some((item) => item.toLowerCase() === selectedTech.toLowerCase()),
    );
  }, [projects, selectedTech]);

  const toSlides = (project: Post) =>
    project.images.length > 0
      ? project.images.map((image) => image.src)
      : project.coverImage
        ? [project.coverImage]
        : [];

  return (
    <Column fillWidth gap="24">
      {projects.length >= 2 && techCounts.length >= 2 && (
        <Row gap="8" wrap horizontal="center" vertical="center">
          <ToggleButton
            size="s"
            selected={selectedTech === "all"}
            label={`${c.filterAll} (${projects.length})`}
            onClick={() => setSelectedTech("all")}
          />
          {techCounts.map(([name, count]) => {
            const hasIcon = Boolean(stackIconName(name) || techIconKey(name));
            return (
              <ToggleButton
                key={name}
                size="s"
                selected={selectedTech === name}
                onClick={() => setSelectedTech(name)}
              >
                <Row gap="8" vertical="center">
                  {hasIcon && <TechIcon name={name} size={14} />}
                  <span>
                    {name} ({count})
                  </span>
                </Row>
              </ToggleButton>
            );
          })}
        </Row>
      )}

      {filtered.length === 0 ? (
        <Column fillWidth horizontal="center" paddingY="48">
          <Text variant="body-default-m" onBackground="neutral-weak">
            {c.noMatchingItems}
          </Text>
        </Column>
      ) : (
        <Grid columns="2" s={{ columns: 1 }} fillWidth gap="20">
          {filtered.map((post, index) => (
            <ProjectCard
              key={post.slug}
              priority={index < 2}
              compact
              href={`/project/${post.slug}`}
              images={toSlides(post)}
              title={post.title}
              description={post.summary}
              tech={parseTechList(post.tag)}
              content={post.body.kind === "html" ? post.body.html : post.body.source}
              avatars={post.team
                .filter((member) => member.avatar)
                .map((member) => ({ src: member.avatar as string }))}
              link={post.link ?? ""}
            />
          ))}
        </Grid>
      )}
    </Column>
  );
}
