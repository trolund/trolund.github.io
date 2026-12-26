import { BlogPost } from '../types/blogPost';
import { projectTechnologies } from '@/lib/project-filters';
import ProjectItem from './project-item';
import ProjectsControls from './projects-controls';
import { type Collection, INITIAL_VISIBLE_PROJECTS, PROJECTS_GRID_ID } from './projects-constants';

interface ProjectsViewProps {
  posts: BlogPost[];
  collection?: Collection;
}

const getSearchContent = (post: BlogPost): string => {
  return [post.title, post.excerpt, ...(post.technologies ?? [])]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
};

export default function ProjectsView({ posts, collection = 'projects' }: ProjectsViewProps) {
  const searchIndex = posts.map(getSearchContent);
  const technologies = collection === 'projects' ? posts.map(projectTechnologies) : undefined;

  return (
    <section className="pb-20">
      <div className="flex flex-col items-center justify-center gap-8">
        <ProjectsControls
          searchIndex={searchIndex}
          collection={collection}
          technologies={technologies}
        >
          <div
            id={PROJECTS_GRID_ID}
            className="grid w-full max-w-6xl grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3"
          >
            {posts.map((post, index) => (
              <div
                key={post.slug}
                data-project-card={true}
                hidden={index >= INITIAL_VISIBLE_PROJECTS}
                style={{ '--i': index } as React.CSSProperties}
              >
                <ProjectItem
                  title={post.title}
                  coverImage={post.coverImage}
                  date={post.date}
                  readingMinutes={post.readingMinutes}
                  author={post.author}
                  slug={post.slug}
                  excerpt={post.excerpt}
                  technologies={post.technologies}
                  content={''}
                  language={post.language}
                  priority={index < 3}
                />
              </div>
            ))}
          </div>
        </ProjectsControls>
      </div>
    </section>
  );
}
