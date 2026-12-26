/**
 * @jest-environment jsdom
 */
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import ProjectsControls from '../projects-controls';
import { INITIAL_VISIBLE_PROJECTS, PROJECTS_GRID_ID } from '../projects-constants';

function renderControls(
  collection: 'posts' | 'projects',
  titles: string[],
  technologies?: string[][],
) {
  const view = (
    <>
      <ProjectsControls
        technologies={technologies}
        collection={collection}
        searchIndex={titles.map((t) => t.toLowerCase())}
      />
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
  afterEach(() => window.history.replaceState(null, '', '/'));

  test('moves focus around the badge toolbar without filtering until activation', async () => {
    const user = userEvent.setup();
    renderControls('projects', ['Chess', 'Compiler', 'Server'], [['React'], ['F#'], ['.NET']]);
    const all = screen.getByRole('button', { name: 'All' });
    const react = screen.getByRole('button', { name: 'React' });
    all.focus();
    await user.keyboard('{ArrowLeft}');
    expect(react).toHaveFocus();
    expect(all).toHaveAttribute('aria-pressed', 'true');
    await user.keyboard('{ArrowRight}');
    expect(all).toHaveFocus();
    await user.keyboard('{End}{Enter}');
    expect(react).toHaveAttribute('aria-pressed', 'true');
    await user.tab();
    expect(screen.getByRole('combobox')).toHaveFocus();
    await user.tab({ shift: true });
    expect(react).toHaveFocus();
    await user.keyboard('{Home}');
    expect(all).toHaveFocus();
  });

  test('a superseded grid transition cannot overwrite the latest filter', async () => {
    const user = userEvent.setup();
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = jest.fn().mockReturnValue({ matches: false });
    renderControls('projects', ['Chess', 'Server'], [['React'], ['.NET']]);
    const grid = document.getElementById(PROJECTS_GRID_ID)!;
    const callbacks: (() => void)[] = [];
    const skipTransition = jest.fn();
    Object.assign(grid, {
      startViewTransition: (update: () => void) => {
        callbacks.push(update);
        return { skipTransition, ready: Promise.resolve() };
      },
    });
    try {
      await user.click(screen.getByRole('button', { name: 'React' }));
      await user.click(screen.getByRole('button', { name: '.NET' }));
      expect(skipTransition).toHaveBeenCalledTimes(1);
      act(() => {
        callbacks[1]();
        callbacks[0]();
      });
      expect(screen.getByText('Server')).toBeVisible();
      expect(screen.getByText('Chess')).not.toBeVisible();
      window.matchMedia = jest.fn().mockReturnValue({ matches: true });
      await user.click(screen.getByRole('button', { name: 'All' }));
      expect(callbacks).toHaveLength(2);
      expect(screen.getByText('Chess')).toBeVisible();
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  test('switches between the technology dropdown and a featured badge', async () => {
    const user = userEvent.setup();
    renderControls('projects', ['Chess', 'Compiler'], [['React'], ['F#']]);
    const dropdown = screen.getByRole('combobox', { name: 'More technologies' });
    const react = screen.getByRole('button', { name: 'React' });

    await user.selectOptions(dropdown, 'F#');
    expect(screen.getByText('Compiler')).toBeVisible();
    expect(screen.getByText('Chess')).not.toBeVisible();
    expect(react).toHaveAttribute('aria-pressed', 'false');

    await user.click(react);
    expect(dropdown).toHaveValue('');
    expect(react).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Chess')).toBeVisible();
    expect(screen.getByText('Compiler')).not.toBeVisible();
  });

  test('hydrates shared filters, combines search and technology, and preserves unrelated URL state', async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, '', '/projects?source=test&tech=React&q=chess#list');
    renderControls('projects', ['Chess', 'Sand', 'Chess engine'], [['React'], ['React'], ['C++']]);
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('1 result'));
    expect(screen.getByText('Chess')).toBeVisible();
    expect(screen.getByText('Sand')).not.toBeVisible();
    expect(screen.getByText('Chess engine')).not.toBeVisible();
    await user.click(screen.getByRole('button', { name: 'C++' }));
    expect(window.location.search).toContain('tech=C%2B%2B');
    expect(screen.getByText('Chess engine')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(window.location.search).toBe('?source=test');
    expect(window.location.hash).toBe('#list');
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('3 results'));
  });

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
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = jest.fn().mockReturnValue({ matches: false });
    const grid = document.getElementById(PROJECTS_GRID_ID)!;
    const startViewTransition = jest.fn((update: () => void) => ({
      ready: Promise.resolve().then(update),
      skipTransition: jest.fn(),
    }));
    Object.assign(grid, { startViewTransition });
    try {
      await user.clear(search);
      await waitFor(() => expect(screen.getByText(titles[0])).toBeVisible());
      expect(startViewTransition).toHaveBeenCalledTimes(1);
      expect(screen.getByText(titles[INITIAL_VISIBLE_PROJECTS])).not.toBeVisible();
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });
});
