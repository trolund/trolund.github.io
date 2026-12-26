import type { BlogPost } from '../types/blogPost';

export const featuredTechnologies = ['.NET', 'TypeScript', 'React', 'WebAssembly', 'AI', 'C++'];

export function projectTechnologies(post: Pick<BlogPost, 'technologies' | 'tags'>) {
  const values = new Set(post.technologies?.filter(Boolean));
  if (values.has('WASM')) {
    values.delete('WASM');
    values.add('WebAssembly');
  }
  if ([...values].some((tech) => tech.startsWith('.NET ') || tech === 'Blazor')) values.add('.NET');
  if (post.tags?.includes('AI') || values.has('Machine learning') || values.has('LLM'))
    values.add('AI');
  return [...values];
}
