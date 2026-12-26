'use client';

import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { MdExpandMore, MdGridView } from 'react-icons/md';
import Ship from './ship';
import { featuredTechnologies } from '@/lib/project-filters';
import { useDebouncedTransitionValue } from '../hooks/useDebouncedTransitionValue';
import { useLazyScroll } from '../hooks/useLazyScroll';
import { cn } from '../lib/utils';
import { SearchInput } from './search-input';
import { type Collection, INITIAL_VISIBLE_PROJECTS, PROJECTS_GRID_ID } from './projects-constants';

interface ProjectsControlsProps {
  searchIndex: string[];
  collection: Collection;
  technologies?: string[][];
  children?: ReactNode;
}

type ProjectGrid = HTMLElement & {
  startViewTransition?: (update: () => void) => ViewTransition;
};

function useFilterToolbar() {
  const toolbar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const group = toolbar.current;
    if (!group || 'focusGroup' in HTMLElement.prototype) return;

    const buttons = Array.from(group.querySelectorAll('button'));
    const setTabStop = (active: EventTarget | null) => {
      buttons.forEach((button) => (button.tabIndex = button === active ? 0 : -1));
    };
    const onFocus = (event: FocusEvent) => setTabStop(event.target);
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const index = buttons.indexOf(event.target as HTMLButtonElement);
      const step = getComputedStyle(group).direction === 'rtl' ? -1 : 1;
      const targets: Record<string, number> = {
        ArrowLeft: index - step,
        ArrowRight: index + step,
        Home: 0,
        End: buttons.length - 1,
      };
      if (!Object.hasOwn(targets, event.key)) return;
      event.preventDefault();
      buttons[(targets[event.key] + buttons.length) % buttons.length].focus();
    };
    setTabStop(buttons[0]);
    group.addEventListener('focusin', onFocus);
    group.addEventListener('keydown', onKey);
    return () => {
      group.removeEventListener('focusin', onFocus);
      group.removeEventListener('keydown', onKey);
    };
  }, []);

  return toolbar;
}

export default function ProjectsControls({
  searchIndex,
  collection,
  technologies,
  children,
}: ProjectsControlsProps) {
  const toolbar = useFilterToolbar();
  const available = useMemo(() => [...new Set(technologies?.flat())].sort(), [technologies]);
  const featured = featuredTechnologies.filter((tech) => available.includes(tech));
  const others = available.filter((tech) => !featured.includes(tech));
  const [selected, setSelected] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_PROJECTS);
  useEffect(() => {
    if (!technologies) return;
    const restore = () => {
      const params = new URLSearchParams(window.location.search);
      const tech = params.get('tech') ?? '';
      setSelected(available.includes(tech) ? tech : '');
      setSearchTerm(params.get('q') ?? '');
      setVisibleCount(INITIAL_VISIBLE_PROJECTS);
    };
    restore();
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, [available, technologies]);

  function updateFilters(tech: string, query: string) {
    setSelected(tech);
    setSearchTerm(query);
    setVisibleCount(INITIAL_VISIBLE_PROJECTS);
    if (!technologies) return;
    const url = new URL(window.location.href);
    if (tech) url.searchParams.set('tech', tech);
    else url.searchParams.delete('tech');
    if (query) url.searchParams.set('q', query);
    else url.searchParams.delete('q');
    window.history.replaceState(null, '', url);
  }

  const debouncedSearchTerm = useDebouncedTransitionValue(searchTerm, 300);
  const matchedIndexes = useMemo(() => {
    const term = debouncedSearchTerm.trim().toLowerCase();

    return searchIndex.reduce<number[]>((matches, entry, index) => {
      if (entry.includes(term) && (!selected || technologies?.[index]?.includes(selected))) {
        matches.push(index);
      }

      return matches;
    }, []);
  }, [debouncedSearchTerm, searchIndex, selected, technologies]);
  const matchedCount = matchedIndexes.length;

  const loadMore = () => {
    setVisibleCount((prev) => Math.min(prev + INITIAL_VISIBLE_PROJECTS, matchedCount));
  };

  const previousMatches = useRef(matchedIndexes);
  const [displayedMatches, setDisplayedMatches] = useState(matchedIndexes);
  useEffect(() => {
    const grid: ProjectGrid | null = document.getElementById(PROJECTS_GRID_ID);
    if (!grid) return;
    const filtering = collection === 'projects' && previousMatches.current !== matchedIndexes;
    previousMatches.current = matchedIndexes;
    const visibleIndexes = new Set(matchedIndexes.slice(0, visibleCount));
    let cancelled = false;
    const update = () => {
      if (cancelled) return;
      grid.querySelectorAll<HTMLElement>('[data-project-card]').forEach((card, index) => {
        card.hidden = !visibleIndexes.has(index);
      });
      setDisplayedMatches(matchedIndexes);
    };
    if (filtering) grid.dataset.filtered = '';
    if (
      !filtering ||
      !grid.startViewTransition ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      update();
      return;
    }
    const transition = grid.startViewTransition(update);
    // A faster filter can skip the snapshot before the transition is ready.
    void transition.ready.catch(() => {});
    return () => {
      cancelled = true;
      transition.skipTransition();
    };
  }, [collection, matchedIndexes, visibleCount]);

  // The outgoing grid may still be empty while the browser captures a snapshot.
  const readyCount = displayedMatches === matchedIndexes ? matchedCount : 0;
  useLazyScroll(loadMore, readyCount, Math.min(visibleCount, readyCount));

  return (
    <>
      <search className="w-full max-w-3xl">
        <SearchInput
          label={collection === 'posts' ? 'Search older posts' : 'Search projects'}
          searchTerm={searchTerm}
          onSearchTermChange={(event) => updateFilters(selected, event.target.value)}
        />
        {available.length > 0 && (
          <div
            role="group"
            aria-label="Filter by technology"
            className="mt-4 flex flex-col items-center justify-between gap-4 md:flex-row"
          >
            <div
              ref={toolbar}
              role="toolbar"
              aria-label="Featured technologies"
              aria-controls={PROJECTS_GRID_ID}
              {...{ focusgroup: 'toolbar wrap' }}
              className="technology-badges flex justify-center gap-x-1.5 gap-y-1 md:justify-start lg:gap-x-2"
            >
              {['', ...featured].map((tech) => (
                <button
                  type="button"
                  key={tech}
                  aria-pressed={selected === tech}
                  onClick={() => updateFilters(tech, searchTerm)}
                  className="focus-visible:outline-content-text inline-flex min-h-10 min-w-0 items-center rounded-lg border-0 bg-transparent p-0 hover:bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <Ship
                    value={tech || 'All'}
                    icon={tech ? undefined : <MdGridView />}
                    className={cn(
                      'min-h-8 px-2 transition-colors motion-reduce:transition-none lg:px-2.5',
                      selected === tech
                        ? 'bg-content-text text-bg dark:bg-content-text [&_svg]:text-current!'
                        : 'hover:bg-slate-300/75 dark:hover:bg-white/20',
                    )}
                  />
                </button>
              ))}
            </div>
            {others.length > 0 && (
              <label className="text-content-text relative w-full shrink-0 md:w-48">
                <span className="sr-only">More technologies</span>
                <select
                  name="tech"
                  value={others.includes(selected) ? selected : ''}
                  onChange={(event) => updateFilters(event.target.value, searchTerm)}
                  className={cn(
                    'bg-bg focus-visible:outline-content-text min-h-11 w-full cursor-pointer appearance-none rounded-md border py-2 pr-9 pl-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 md:min-h-10 md:text-sm forced-colors:appearance-auto',
                    others.includes(selected)
                      ? 'border-content-text font-semibold'
                      : 'border-border-color hover:border-content-text/50',
                  )}
                >
                  <option value="">More technologies</option>
                  {others.map((tech) => (
                    <option key={tech}>{tech}</option>
                  ))}
                </select>
                <MdExpandMore
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-xl forced-colors:hidden"
                />
              </label>
            )}
          </div>
        )}
        <div
          className={
            technologies
              ? 'mt-4 flex min-h-7 flex-wrap items-center justify-center gap-x-4'
              : undefined
          }
        >
          <p
            role="status"
            className={
              matchedCount && !technologies ? 'sr-only' : 'text-content-text/75 text-center text-sm'
            }
          >
            {matchedCount === 0
              ? `No ${collection} match that search.`
              : `${matchedCount} ${matchedCount === 1 ? 'result' : 'results'}`}
          </p>
          {technologies && (selected || searchTerm) && (
            <button
              type="button"
              className="text-content-text min-w-0 border-0 bg-transparent px-1 py-0 text-sm underline underline-offset-4 hover:bg-transparent"
              onClick={() => updateFilters('', '')}
            >
              Clear filters
            </button>
          )}
        </div>
      </search>
      {children}
      {visibleCount < matchedCount && (
        <button
          type="button"
          className="border-border-color text-content-text bg-bg hover:bg-content-text/10 rounded-full border px-6 py-3 text-sm font-semibold"
          onClick={loadMore}
        >
          Load more {collection}
        </button>
      )}
    </>
  );
}
