import type { BlogPost } from '../types/blogPost';

export function readingMinutes(markdown: string) {
  const text = markdown
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>\n]+>|https?:\/\/\S+/g, ' ');
  const words = text.match(/[\p{L}\p{N}]+/gu)?.length ?? 0;
  return Math.max(1, Math.ceil(words / 200));
}

type Entry = Pick<BlogPost, 'slug' | 'tags' | 'technologies' | 'isDraft'>;

export function relatedEntries<T extends Entry>(current: Entry, entries: T[]) {
  const topics = new Set(current.technologies);
  const score = (entry: Entry) =>
    (entry.technologies ?? []).filter((tech) => topics.has(tech)).length * 2 +
    Number(entry.tags.some((tag) => current.tags.includes(tag)));

  // Entries arrive newest first, so ties favor recent work.
  return entries
    .filter((entry) => !entry.isDraft && entry.slug !== current.slug && score(entry) > 0)
    .sort((a, b) => score(b) - score(a))
    .slice(0, 2);
}
