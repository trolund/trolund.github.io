import { promises as fs } from 'fs';
import { join } from 'path';
import { readingMinutes } from './reading';
import matter from 'gray-matter';
import { BlogPost } from '../types/blogPost';

const postsDirectory = join(process.cwd(), '_posts');
const contentDirectory = join(process.cwd(), '_content');

type BlogFields = (keyof BlogPost)[];

async function getPostSlugs() {
  return await fs.readdir(postsDirectory);
}

export async function getContent(name: string, fields: BlogFields = []) {
  const realSlug = name.replace(/\.md$/, '');
  const fullPath = join(contentDirectory, `${realSlug}.md`);
  const fileContents = await fs.readFile(fullPath, 'utf8');
  const { data, content } = matter(fileContents);

  const items = {} as Partial<BlogPost>;

  // Ensure only the minimal needed data is exposed
  fields.forEach((field) => {
    if (field === 'slug') {
      items[field] = realSlug;
    }
    if (field === 'content') {
      items[field] = content;
    }

    if (data[field]) {
      items[field] = data[field];
    }
  });

  return items as BlogPost;
}

export async function getPostBySlug(slug: string, fields: BlogFields = []) {
  const realSlug = slug.replace(/\.md$/, '');
  const fullPath = join(postsDirectory, `${realSlug}.md`);
  const fileContents = await fs.readFile(fullPath, 'utf8');
  const { data, content } = matter(fileContents);

  const items = {} as Partial<BlogPost>;

  // Ensure only the minimal needed data is exposed
  fields.forEach((field) => {
    if (field === 'slug') {
      items[field] = realSlug;
    }
    if (field === 'content') {
      items[field] = content;
    }
    if (field === 'readingMinutes') {
      items.readingMinutes = readingMinutes(content);
      return;
    }
    if (data[field]) {
      items[field] = data[field];
    }
  });

  return items as BlogPost;
}

async function getEntries(fields: BlogFields) {
  const slugs = await getPostSlugs();
  const posts = await Promise.all(
    slugs.map(async (slug) => await getPostBySlug(slug, [...fields, 'tags', 'isDraft'])),
  );

  if (!fields.includes('date')) return posts;
  return posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function getPublishedEntries(fields: BlogFields) {
  const entries = await getEntries([...fields, 'date']);
  return entries.filter((entry) => !entry.isDraft);
}

export async function getAllPosts(fields: BlogFields = []) {
  const posts = await getEntries(fields);
  return fields.includes('tags')
    ? posts.filter((post) => post.tags?.includes('post') && !post.isDraft)
    : posts;
}

export async function getAllProjects(fields: BlogFields = []) {
  const projects = await getEntries(fields);
  return fields.includes('tags')
    ? projects.filter((project) => project.tags?.includes('project') && !project.isDraft)
    : projects;
}
