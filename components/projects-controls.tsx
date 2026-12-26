'use client';

import { type ReactNode, useEffect, useMemo, useState } from 'react';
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

const getProjectCards = (): HTMLElement[] => {
  const grid = document.getElementById(PROJECTS_GRID_ID);
  if (!grid) return [];

  return Array.from(grid.querySelectorAll<HTMLElement>('[data-project-card]'));
};

export default function ProjectsControls({
  searchIndex,
  collection,
  technologies,
  children,
}: ProjectsControlsProps) {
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

  useEffect(() => {
    const cards = getProjectCards();
    const visibleIndexes = new Set(matchedIndexes.slice(0, visibleCount));

    cards.forEach((card, index) => {
      card.hidden = !visibleIndexes.has(index);
    });
  }, [matchedIndexes, visibleCount]);

  // Measure the footer only after the filtered cards have changed the grid height.
  useLazyScroll(loadMore, matchedCount, Math.min(visibleCount, matchedCount));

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
            <div className="flex flex-wrap justify-center gap-x-1.5 gap-y-1 md:justify-start lg:gap-x-2">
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
