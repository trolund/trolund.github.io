import { getAllPosts, getPostBySlug, getPublishedEntries } from '@/lib/api';
import PostHeader from '@/components/post-header';
import PostBody from '@/components/post-body';
import Container from '@/components/container';
import { pageMetadata } from '@/lib/metadata';
import { relatedEntries } from '@/lib/reading';
import ReadingList from '@/components/reading-list';
import { ContainedPage } from '@/components/site-chrome';
import { ReadingProgress } from '@/components/reading-progress';

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateStaticParams() {
  const posts = await getAllPosts(['slug']);
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug, [
    'title',
    'excerpt',
    'coverImage',
    'date',
    'isDraft',
    'technologies',
  ]);
  const description =
    post.excerpt ||
    [post.title, post.technologies?.join(', '), 'Troels Lund'].filter(Boolean).join(' · ');
  return {
    ...pageMetadata(`/posts/${slug}`, post.title, description, post.coverImage, post.date),
    ...(post.isDraft && { robots: { index: false, follow: false } }),
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug, [
    'title',
    'date',
    'slug',
    'author',
    'content',
    'tags',
    'readingMinutes',
    'coverImage',
    'language',
    'technologies',
  ]);

  const entries = await getPublishedEntries(['slug', 'title', 'technologies', 'readingMinutes']);
  const related = relatedEntries(post, entries);

  return (
    <ContainedPage>
      <ReadingProgress />
      <Container>
        <article className="mb-32">
          <PostHeader
            title={post.title}
            coverImage={post.coverImage}
            date={post.date}
            readingMinutes={post.readingMinutes}
            author={post.author}
            language={post.language}
            technologies={post.technologies}
            slug={post.slug}
          />
          <PostBody content={post.content} />
        </article>
        {related.length > 0 && (
          <section className="mx-auto mb-20 max-w-4xl">
            <h2 className="mb-6 text-3xl font-semibold tracking-tight">Related reading</h2>
            <ReadingList entries={related} />
          </section>
        )}
      </Container>
    </ContainedPage>
  );
}
