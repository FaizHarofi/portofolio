import { EmptyState, Mailchimp } from "@/components";
import { PostsFilterable } from "@/components/blog/PostsFilterable";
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
  const posts = await getPublishedPosts("blog");

  return (
    <Column maxWidth="m" fillWidth paddingTop="24">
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
      {posts.length > 0 ? (
        <>
          <Heading marginBottom="l" variant="heading-strong-xl">
            {c.blogTitle}
          </Heading>
          <Column fillWidth flex={1} gap="40">
            <PostsFilterable posts={posts} />
            <Mailchimp marginBottom="l" />
          </Column>
        </>
      ) : (
        <EmptyState
          fillWidth
          vertical="center"
          style={{ minHeight: "70vh" }}
          title={c.emptyBlog}
          description={c.emptyBlogHint}
        />
      )}
    </Column>
  );
}
