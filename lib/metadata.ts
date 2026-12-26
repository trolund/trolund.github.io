import type { Metadata } from 'next';
import { TITLE } from './constants';

export const siteUrl = 'https://www.troelslund.dk';

export function pageMetadata(
  path: string,
  title: string,
  description: string,
  image = '/home.png',
  published?: Date,
): Metadata {
  const images = [{ url: image, alt: image === '/home.png' ? TITLE : title }];
  return {
    title: path === '/' ? title : `${title} | Troels Lund`,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      siteName: TITLE,
      url: path,
      images,
      ...(published
        ? { type: 'article', publishedTime: new Date(published).toISOString() }
        : { type: 'website' }),
    },
    twitter: { creator: '@trolund', card: 'summary_large_image', title, description, images },
  };
}
