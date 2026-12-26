import Container from '@/components/container';
import { getAllPosts, getContent } from '@/lib/api';
import PostTitle from '@/components/post-title';
import ProjectsView from '@/components/projects';
import PostBody from '@/components/post-body';
import HeroPost from '@/components/hero-post';
import SubPostTitle from '@/components/sub-post-title';
import { pageMetadata } from '@/lib/metadata';
import { ContainedPage } from '@/components/site-chrome';

export const metadata = pageMetadata(
  '/blog',
  'Blog',
  'Notes by Troels Lund on software development, AI experiments, automation and studying engineering at DTU.',
);

export default async function BlogPage() {
  const allPosts = await getAllPosts([
    'title',
    'date',
    'slug',
    'author',
    'coverImage',
    'excerpt',
    'tags',
    'technologies',
    'language',
    'readingMinutes',
  ]);

  const blog = await getContent('blog', ['title', 'content']);

  const heroPost = allPosts[0];
  const morePosts = allPosts.slice(1);

  return (
    <ContainedPage>
      <Container>
        <PostTitle>Blog</PostTitle>
        <PostBody className="mx-auto" content={blog.content} />
        {heroPost && (
          <HeroPost
            title={heroPost.title}
            coverImage={heroPost.coverImage}
            date={heroPost.date}
            readingMinutes={heroPost.readingMinutes}
            author={heroPost.author}
            slug={heroPost.slug}
            excerpt={heroPost.excerpt}
            className="glow:bg-opacity-10 glow:bg-purple-800 glow:border-violet-900"
            technologies={heroPost.technologies}
          />
        )}
        <div className="h-10" aria-hidden="true" />
        <SubPostTitle>Older posts</SubPostTitle>
        {morePosts.length > 0 && <ProjectsView posts={morePosts} collection="posts" />}
      </Container>
    </ContainedPage>
  );
}
