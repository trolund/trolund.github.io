'use client';

import { ChangeEvent, useEffect, useMemo, useState } from 'react';
import { MdArrowDownward } from 'react-icons/md';
import { useDebouncedTransitionValue } from '../hooks/useDebouncedTransitionValue';
import { useLazyScroll } from '../hooks/useLazyScroll';
import { cn } from '../lib/utils';
import { SearchInput } from './search-input';
import { type Collection, INITIAL_VISIBLE_PROJECTS, PROJECTS_GRID_ID } from './projects-constants';

interface ProjectsControlsProps {
  searchIndex: string[];
  collection: Collection;
}

const getProjectCards = (): HTMLElement[] => {
  const grid = document.getElementById(PROJECTS_GRID_ID);
  if (!grid) return [];

  return Array.from(grid.querySelectorAll<HTMLElement>('[data-project-card]'));
};

export default function ProjectsControls({ searchIndex, collection }: ProjectsControlsProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_PROJECTS);
  const debouncedSearchTerm = useDebouncedTransitionValue(searchTerm, 300);
  const matchedIndexes = useMemo(() => {
    const term = debouncedSearchTerm.trim().toLowerCase();

    return searchIndex.reduce<number[]>((matches, entry, index) => {
      if (entry.includes(term)) {
        matches.push(index);
      }

      return matches;
    }, []);
  }, [debouncedSearchTerm, searchIndex]);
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
  const [scrollProgress, isLoading] = useLazyScroll(
    loadMore,
    matchedCount,
    Math.min(visibleCount, matchedCount),
  );

  const shouldShowScrollLabel = scrollProgress > 0 && visibleCount < matchedCount;
  const canLoadMore = visibleCount < matchedCount;

  const onSearchTermChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
    setVisibleCount(INITIAL_VISIBLE_PROJECTS);
  };

  return (
    <>
      <search className="w-full max-w-3xl">
        <SearchInput
          label={collection === 'posts' ? 'Search older posts' : 'Search projects'}
          searchTerm={searchTerm}
          onSearchTermChange={onSearchTermChange}
        />
        <p role="status" className={matchedCount ? 'sr-only' : 'mt-8 text-center'}>
          {matchedCount === 0
            ? `No ${collection} match that search.`
            : `${matchedCount} ${matchedCount === 1 ? 'result' : 'results'}`}
        </p>
      </search>
      <div
        className={cn(
          'col-span-full flex items-center justify-center transition-opacity duration-300',
          shouldShowScrollLabel ? 'opacity-100' : 'hidden',
        )}
      >
        <div className="mb-12 flex flex-col items-center justify-center gap-4">
          <button
            type="button"
            className="border-border-color text-content-text shadow-custom hover:shadow-custom-low inline-flex items-center justify-center rounded-full border bg-(--bg) px-6 py-2 text-sm font-semibold transition-transform duration-200 hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-0"
            onClick={loadMore}
            disabled={!canLoadMore}
          >
            Load more {collection}
          </button>
          <div
            aria-live="polite"
            className={cn(
              'ml-2 text-sm text-gray-500 dark:text-gray-400',
              canLoadMore ? 'opacity-100' : 'opacity-0',
            )}
          >
            {isLoading ? 'Loading more…' : 'Scroll to load more'}
          </div>
          <div className={cn('animate-ping', canLoadMore ? 'opacity-100' : 'opacity-0')}>
            <MdArrowDownward className="text-gray-500 dark:text-gray-400" />
          </div>
        </div>
      </div>
    </>
  );
}
