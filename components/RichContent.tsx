import type { PostBody } from '@/types/db.types';
import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';

export async function RichContent({ body }: { body: PostBody }) {
  if (body.kind === 'html') {
    if (!body.html.trim()) return null;
    return (
      <div
        className="rich-text prose prose-neutral dark:prose-invert max-w-none"
        dangerouslySetInnerHTML={{ __html: body.html }}
      />
    );
  }

  if (!body.source.trim()) return null;

  return (
    <div className="prose prose-neutral dark:prose-invert max-w-none">
      <MDXRemote
        source={body.source}
        options={{
          mdxOptions: {
            remarkPlugins: [remarkGfm],
          },
        }}
      />
    </div>
  );
}
