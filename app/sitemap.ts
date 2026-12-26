import type { MetadataRoute } from 'next';
import { getPublishedEntries } from '@/lib/api';
import { siteUrl } from '@/lib/metadata';

export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPublishedEntries(['slug']);
  return [
    ...['/', '/about', '/projects', '/blog'].map((path) => ({ url: siteUrl + path })),
    ...posts.map(({ slug }) => ({ url: `${siteUrl}/posts/${slug}` })),
  ];
}
