import { EmptyState } from "@/components";
import { ProjectsFilterable } from "@/components/work/ProjectsFilterable";
import { getAbout, getPageTitle, getPerson, getWork } from "@/lib/data/content";
import { getPublishedPosts } from "@/lib/data/posts";
import { getSiteLanguage } from "@/lib/data/settings";
import { baseURL, copy } from "@/resources";
import { Column, Heading, Meta, Schema } from "@once-ui-system/core";

export async function generateMetadata() {
  const c = copy[await getSiteLanguage()];
  const work = await getWork();
  const title = await getPageTitle(c.workTitle);

  return Meta.generate({
    title,
    description: c.workDescription,
    baseURL: baseURL,
    image: `/api/og/generate?title=${encodeURIComponent(title)}`,
    path: work.path,
  });
}

export default async function Work() {
  const c = copy[await getSiteLanguage()];
  const [about, person, work] = await Promise.all([getAbout(), getPerson(), getWork()]);
  const title = await getPageTitle(c.workTitle);
  const projects = await getPublishedPosts("project");

  return (
    <Column maxWidth="m" fillWidth paddingTop="24">
      <Schema
        as="webPage"
        baseURL={baseURL}
        path={work.path}
        title={title}
        description={c.workDescription}
        image={`/api/og/generate?title=${encodeURIComponent(title)}`}
        author={{
          name: person.name,
          url: `${baseURL}${about.path}`,
          image: `${baseURL}${person.avatar}`,
        }}
      />
      {projects.length > 0 ? (
        <>
          <Heading marginBottom="l" variant="heading-strong-xl" align="center">
            {c.workTitle}
          </Heading>
          <ProjectsFilterable projects={projects} />
        </>
      ) : (
        <EmptyState
          fillWidth
          vertical="center"
          style={{ minHeight: "70vh" }}
          title={c.emptyProjects}
          description={c.emptyProjectsHint}
        />
      )}
    </Column>
  );
}
