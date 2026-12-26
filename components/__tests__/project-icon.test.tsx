import { renderToStaticMarkup } from 'react-dom/server';
import ProjectIcon from '../project-icon';

test('missing and unknown project icons use the decorative code icon', () => {
  const fallback = renderToStaticMarkup(<ProjectIcon name="code" />);
  expect(fallback).toContain('aria-hidden="true"');
  expect(renderToStaticMarkup(<ProjectIcon />)).toBe(fallback);
  expect(renderToStaticMarkup(<ProjectIcon name="unknown" />)).toBe(fallback);
  expect(renderToStaticMarkup(<ProjectIcon name="waves" />)).not.toBe(fallback);
});
