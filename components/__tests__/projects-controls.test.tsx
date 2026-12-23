/**
 * @jest-environment jsdom
 */
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import ProjectsControls from '../projects-controls';
import { INITIAL_VISIBLE_PROJECTS, PROJECTS_GRID_ID } from '../projects-constants';

function renderControls(collection: 'posts' | 'projects', titles: string[]) {
  const view = (
    <>
      <ProjectsControls collection={collection} searchIndex={titles.map((t) => t.toLowerCase())} />
      <div id={PROJECTS_GRID_ID}>
        {titles.map((title) => (
          <div key={title} data-project-card>
            {title}
          </div>
        ))}
      </div>
      <footer id="footer" />
    </>
  );
  const container = document.body.appendChild(document.createElement('div'));
  container.innerHTML = renderToString(view);
  const footer = container.querySelector('footer')!;
  jest.spyOn(footer, 'getBoundingClientRect').mockImplementation(() => {
    const hasCards = container.querySelector('[data-project-card]:not([hidden])');
    return new DOMRect(0, hasCards ? window.innerHeight + 200 : 0, 100, 100);
  });
  render(view, { container, hydrate: true });
}

describe('ProjectsControls', () => {
  test.each([
    ['posts', 'Search older posts'],
    ['projects', 'Search projects'],
  ] as const)('labels and filters %s and announces results', async (collection, label) => {
    const user = userEvent.setup();
    renderControls(collection, ['React', 'TypeScript']);

    const search = screen.getByRole('searchbox', { name: label });
    expect(search).toHaveAttribute('placeholder', `${label}…`);
    await user.type(search, 'React');
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('1 result'));
    expect(screen.getByText('React')).toBeVisible();
    expect(screen.getByText('TypeScript')).not.toBeVisible();

    await user.type(search, 'xyz');
    expect(await screen.findByText(`No ${collection} match that search.`)).toBeVisible();
    expect(screen.getByText('React')).not.toBeVisible();

    await user.clear(search);
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('2 results'));
    expect(screen.getByText('TypeScript')).toBeVisible();
  });

  test('clearing an empty search restores only the first page when it fills the viewport', async () => {
    const user = userEvent.setup();
    const titles = Array.from({ length: INITIAL_VISIBLE_PROJECTS + 1 }, (_, i) => `Project ${i}`);
    renderControls('projects', titles);
    const search = screen.getByRole('searchbox');
    await user.type(search, 'xyz');
    expect(await screen.findByText('No projects match that search.')).toBeVisible();
    await user.clear(search);
    await waitFor(() => expect(screen.getByText(titles[0])).toBeVisible());
    expect(screen.getByText(titles[INITIAL_VISIBLE_PROJECTS])).not.toBeVisible();
  });
});
