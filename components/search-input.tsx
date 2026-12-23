'use client';

import { useId } from 'react';
import { MdSearch } from 'react-icons/md';

export function SearchInput({
  label,
  searchTerm,
  onSearchTermChange,
}: {
  label: string;
  searchTerm: string;
  onSearchTermChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  const inputId = useId();

  return (
    <div className="relative w-full">
      <label className="sr-only" htmlFor={inputId}>
        {label}
      </label>
      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-5 text-gray-500 dark:text-gray-400">
        <MdSearch className="h-5 w-5" />
      </div>
      <input
        id={inputId}
        name="search"
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        type="search"
        placeholder={`${label}…`}
        value={searchTerm}
        onChange={onSearchTermChange}
        className="border-border-color text-content-text shadow-custom placeholder:text-content-text/65 block w-full rounded-full border bg-(--bg) px-5 py-3 pl-12 text-base focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 focus:outline-hidden md:text-sm"
      />
    </div>
  );
}
