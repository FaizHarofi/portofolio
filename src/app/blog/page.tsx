import { EmptyState, Mailchimp } from "@/components";
import { Posts } from "@/components/blog/Posts";
import { getBlog, getPageTitle, getPerson } from "@/lib/data/content";
import { getPublishedPosts } from "@/lib/data/posts";
import { getSiteLanguage } from "@/lib/data/settings";
import { baseURL, copy } from "@/resources";
import { Column, Heading, Meta, Schema } from "@once-ui-system/core";

export async function generateMetadata() {
  const c = copy[await getSiteLanguage()];
  const blog = await getBlog();
  const title = await getPageTitle(blog.label);

  return Meta.generate({
    title,
    description: c.blogDescription,
    baseURL: baseURL,
    image: `/api/og/generate?title=${encodeURIComponent(title)}`,
    path: blog.path,
  });
}

export default async function Blog() {
  const c = copy[await getSiteLanguage()];
  const [blog, person] = await Promise.all([getBlog(), getPerson()]);
  const title = await getPageTitle(blog.label);
  const total = (await getPublishedPosts("blog")).length;

  return (
    <Column maxWidth="m" paddingTop="24">
      <Schema
        as="blogPosting"
        baseURL={baseURL}
        title={title}
        description={c.blogDescription}
        path={blog.path}
        image={`/api/og/generate?title=${encodeURIComponent(title)}`}
        author={{
          name: person.name,
          url: `${baseURL}/blog`,
          image: `${baseURL}${person.avatar}`,
        }}
      />
      <Heading marginBottom="l" variant="heading-strong-xl" marginLeft="24">
        {c.blogTitle}
      </Heading>
      <Column fillWidth flex={1} gap="40">
        {total > 0 ? (
          <>
            <Posts range={[1, 1]} thumbnail />
            {total >= 2 && <Posts range={[2, 3]} columns="2" thumbnail direction="column" />}
            <Mailchimp marginBottom="l" />
            {total >= 4 && (
              <>
                <Heading as="h2" variant="heading-strong-xl" marginLeft="l">
                  {c.earlierPosts}
                </Heading>
                <Posts range={[4]} columns="2" />
              </>
            )}
          </>
        ) : (
          <EmptyState title={c.emptyBlog} description={c.emptyBlogHint} />
        )}
      </Column>
    </Column>
  );
}
