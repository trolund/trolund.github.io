'use client';

import React, { ViewTransition, useEffect, useRef, useState } from 'react';
import popoverStyles from './nav-popover.module.css';
import { MenuItem } from '@/types/MenuItem';
import { useLinkStatus } from 'next/link';
import { usePathname } from 'next/navigation';
import LinkTransition from './link-transition';
import { cn } from '@/lib/utils';
import { usePrefersReducedTransparency } from '@/hooks/usePrefersReducedTransparency';
import { useTheme } from 'next-themes';
import { Themes } from '@/types/theme';
import { trackCronitorEvent } from '@/hooks/useCronitor';
import { useMounted } from '@/hooks/useMounted';
import { MdLightMode, MdDarkMode, MdAutoMode, MdCheck } from 'react-icons/md';

type MenuProps = {
  items: MenuItem[];
  spacing?: boolean;
  noBackground?: boolean;
};

type NavLinkProps = {
  item: MenuItem;
  isActive: boolean;
};

const THEME_OPTIONS = [
  { value: Themes.LIGHT, Icon: MdLightMode, label: 'Light' },
  { value: Themes.SYSTEM, Icon: MdAutoMode, label: 'System' },
  { value: Themes.DARK, Icon: MdDarkMode, label: 'Dark' },
] as const;

function ThemeIcon({ theme, size }: { theme: Themes; size: number }) {
  const opt = THEME_OPTIONS.find((o) => o.value === theme) ?? THEME_OPTIONS[1];
  return <opt.Icon size={size} />;
}

type ThemeDropdownProps = {
  theme: Themes;
  onSelect: (t: Themes) => void;
};

function ThemeDropdown({ theme, onSelect }: ThemeDropdownProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  return (
    <>
      <button
        type="button"
        popoverTarget="theme-popover"
        aria-label="Theme"
        className="nav-theme flex size-11 min-w-0 shrink-0 items-center justify-center rounded-full border-0 bg-transparent p-0 text-(color:--nav-muted)"
      >
        <ThemeIcon theme={theme} size={19} />
      </button>
      <div
        ref={panelRef}
        id="theme-popover"
        popover="auto"
        role="group"
        aria-label="Theme"
        className={cn(
          'shadow-medium min-w-[148px] rounded-2xl border border-(color:--nav-border) bg-(--nav-surface) dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)]',
          popoverStyles.panel,
        )}
      >
        <div className="flex flex-col gap-0.5 p-1">
          {THEME_OPTIONS.map(({ value, Icon, label }) => {
            const isActive = theme === value;
            return (
              <button
                key={value}
                aria-pressed={isActive}
                type="button"
                onClick={() => {
                  if (!isActive) {
                    void trackCronitorEvent('ThemeChange', { message: value });
                    onSelect(value);
                  }
                  panelRef.current?.hidePopover?.();
                }}
                className={cn(
                  'flex min-h-11 w-full items-center gap-2.5 rounded-lg border border-transparent bg-transparent px-2.5 py-2 text-sm transition-colors duration-100',
                  isActive
                    ? 'text-content-text bg-(--nav-selected) font-semibold'
                    : 'hover:bg-content-text/5 hover:text-content-text font-medium text-(color:--nav-muted) hover:border-(color:--nav-border)',
                )}
              >
                <Icon size={16} />
                <span className="flex-1 text-left">{label}</span>
                {isActive && <MdCheck size={14} className="shrink-0 text-(color:--nav-muted)" />}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}

function NavLabel({ label }: { label: string }) {
  const { pending } = useLinkStatus();

  return (
    <span aria-busy={pending || undefined}>
      {label}
      {pending && (
        <span className="nav-loading" aria-hidden>
          <span />
          <span />
          <span />
        </span>
      )}
    </span>
  );
}

function NavLink({ item, isActive }: NavLinkProps) {
  return (
    <LinkTransition
      href={item.link}
      aria-current={isActive ? 'page' : undefined}
      className="nav-link"
    >
      {isActive && <span className="nav-pill" aria-hidden />}
      <NavLabel label={item.itemName} />
    </LinkTransition>
  );
}

const NavBar = ({ items, spacing, noBackground = false }: MenuProps) => {
  const pathname = usePathname();
  const reduceTransparency = usePrefersReducedTransparency();
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();
  const [isMobileHidden, setIsMobileHidden] = useState(false);
  const lastScrollY = useRef(0);
  const scrollRaf = useRef<number | null>(null);
  const shouldUseSolidShell = reduceTransparency || noBackground;
  const currentTheme = mounted ? ((theme as Themes) ?? Themes.SYSTEM) : Themes.SYSTEM;

  useEffect(() => {
    // Older engines support scroll-state containers but not the scrolled query.
    if (getComputedStyle(document.body).getPropertyValue('--native-scroll-direction')) return;
    const onScroll = () => {
      if (scrollRaf.current !== null) return;
      scrollRaf.current = window.requestAnimationFrame(() => {
        scrollRaf.current = null;
        const currentY = window.scrollY;
        const delta = currentY - lastScrollY.current;
        if (Math.abs(delta) > 6) {
          setIsMobileHidden(delta > 0 && currentY > 80);
          lastScrollY.current = currentY;
        }
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (scrollRaf.current !== null) cancelAnimationFrame(scrollRaf.current);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <>
      {spacing && <div className="mb-5 hidden h-16 md:block" />}

      <ViewTransition
        name="site-nav"
        default="none"
        share={{ 'site-navigation': 'auto', default: 'none' }}
      >
        <nav
          aria-label="Primary"
          className={cn(
            'nav-shell',
            shouldUseSolidShell && 'nav-shell-solid',
            isMobileHidden && 'nav-hidden',
          )}
        >
          {items.map((item) => (
            <NavLink key={item.link} item={item} isActive={pathname === item.link} />
          ))}
          <span className="bg-content-text/15 mx-0.75 h-4.5 w-px shrink-0" aria-hidden />
          <ThemeDropdown theme={currentTheme} onSelect={setTheme} />
        </nav>
      </ViewTransition>
    </>
  );
};

export default NavBar;
