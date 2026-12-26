import { getPublishedEntries } from '../api';
import { projectTechnologies } from '../project-filters';
import { readingMinutes, relatedEntries } from '../reading';
import sitemap from '../../app/sitemap';
import home from '../../_content/home.json';

test('homepage selections link to distinct published projects', async () => {
  const entries = await getPublishedEntries(['slug', 'tags']);
  const projects = entries.filter((entry) => entry.tags?.includes('project'));
  const slugs = home.projects.map((project) => project.slug);
  expect(new Set(slugs).size).toBe(slugs.length);
  expect(projects.map((project) => project.slug)).toEqual(expect.arrayContaining(slugs));
});

test('the sitemap includes all published entries and excludes drafts', async () => {
  const entries = await getPublishedEntries(['slug']);
  const urls = (await sitemap()).map(({ url }) => new URL(url).pathname);
  expect(urls.filter((url) => url.startsWith('/posts/')).sort()).toEqual(
    entries.map(({ slug }) => `/posts/${slug}`).sort(),
  );
  expect(entries.some((entry) => entry.isDraft)).toBe(false);
});

test('reading estimates count text and code but skip image and link destinations', () => {
  expect(readingMinutes('')).toBe(1);
  const paragraph = 'ord '.repeat(199);
  expect(readingMinutes(paragraph + '[here](https://a.com) ![image](image.jpg)')).toBe(1);
  expect(readingMinutes(paragraph + 'compute(input)')).toBe(2);
});

test('related entries prefer matching technologies and skip drafts and the current article', () => {
  const current = { slug: 'current', tags: ['post'], technologies: ['React'] };
  const similar = { ...current, slug: 'similar', tags: ['project'] };
  const recent = { ...current, slug: 'recent', technologies: [] };
  const draft = { ...current, slug: 'draft', isDraft: true };
  expect(relatedEntries(current, [current, draft, recent, similar])).toEqual([similar, recent]);
});

test('filters recognize WebAssembly, AI and .NET variants without changing project tags', () => {
  expect(projectTechnologies({ technologies: ['WASM'], tags: ['AI'] })).toEqual([
    'WebAssembly',
    'AI',
  ]);
  expect(projectTechnologies({ technologies: ['.NET 8'], tags: [] })).toContain('.NET');
  expect(projectTechnologies({ technologies: ['Machine learning'], tags: [] })).toContain('AI');
});
