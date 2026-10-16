import { EmptyState } from "@/components";
import { Projects } from "@/components/work/Projects";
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
  const total = (await getPublishedPosts("project")).length;

  return (
    <Column maxWidth="m" paddingTop="24">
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
      <Heading marginBottom="l" variant="heading-strong-xl" align="center">
        {title}
      </Heading>
      {total > 0 ? (
        <Projects columns="2" compact />
      ) : (
        <EmptyState title={c.emptyProjects} description={c.emptyProjectsHint} />
      )}
    </Column>
  );
}
