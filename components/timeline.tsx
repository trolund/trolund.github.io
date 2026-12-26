'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { MdExpandMore, MdOutlineWorkOutline, MdSchool } from 'react-icons/md';
import { cn } from '@/lib/utils';
import styles from './timeline.module.css';

type TimelineCategory = 'experience' | 'education';

type TimelineLogo = {
  light: string;
  dark?: string;
  width: number;
  height: number;
  borderRadius?: number;
};

type TimelineItemProps = {
  id: string;
  title: string;
  subtitle: string;
  period: string;
  description?: string;
  category: TimelineCategory;
  logo?: TimelineLogo;
  detailsTable?: ReactNode;
};

type TimelineDividerProps = {
  label: string;
  category?: TimelineCategory;
};

type TimelineProps = {
  children: ReactNode;
};

const categoryLabel: Record<TimelineCategory, string> = {
  experience: 'Experience',
  education: 'Education',
};

export default function Timeline({ children }: TimelineProps) {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (window.CSS?.supports?.('animation-delay: calc(sibling-index() * 1ms)')) return;

    list.current?.querySelectorAll<HTMLElement>(':scope > li').forEach((item, index) => {
      item.style.setProperty('--index', String(index + 1));
    });
  }, [children]);

  return (
    <ol
      ref={list}
      className={cn(styles.timeline, 'relative m-0 flex list-none flex-col gap-5 p-0')}
    >
      {children}
    </ol>
  );
}

export function TimelineItem({
  id,
  title,
  subtitle,
  period,
  description,
  category,
  logo,
  detailsTable,
}: TimelineItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const detailsId = `courses-${id}`;

  return (
    <li
      className={styles.timelineItem}
      data-category={category}
      style={{ viewTransitionName: `timeline-card-${id}` }}
    >
      <div className={styles.period}>
        <span className="sr-only">{categoryLabel[category]} </span>
        {period}
      </div>
      <div className={cn(styles.card, 'border-border-color overflow-hidden rounded-[24px] border')}>
        <div className="relative grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-3 p-5 sm:gap-x-5 sm:p-6">
          {logo && (
            <div
              className="border-border-color flex size-12 shrink-0 items-center justify-center rounded-2xl border bg-white/70 p-1.5 sm:size-14 dark:bg-white/5"
              aria-hidden="true"
            >
              <Image
                src={logo.light}
                alt=""
                width={logo.width}
                height={logo.height}
                className={cn('size-full object-contain', logo.dark && 'dark:hidden')}
                style={{ borderRadius: logo.borderRadius }}
              />
              {logo.dark && (
                <Image
                  src={logo.dark}
                  alt=""
                  width={logo.width}
                  height={logo.height}
                  className="hidden size-full object-contain dark:block"
                  style={{ borderRadius: logo.borderRadius }}
                />
              )}
            </div>
          )}
          <div className={cn('min-w-0', !logo && 'col-span-full')}>
            <h3 className="text-lg leading-tight font-semibold tracking-tight text-balance sm:text-xl">
              {title}
            </h3>
            <p className="text-content-text/70 mt-1 text-sm font-medium">{subtitle}</p>
          </div>
          {description && (
            <p
              className={cn(
                'text-content-text/75 col-span-full text-sm leading-relaxed text-pretty sm:text-[0.9375rem]',
                logo && 'sm:col-start-2',
              )}
            >
              {description}
            </p>
          )}
          {detailsTable && (
            <button
              type="button"
              aria-expanded={isExpanded}
              aria-controls={detailsId}
              onClick={() => setIsExpanded((prev) => !prev)}
              className={cn(
                'group text-content-text col-span-full inline-flex min-h-8 min-w-0 items-center gap-1 justify-self-start border-0 bg-transparent p-0 text-sm font-semibold after:absolute after:inset-0 hover:bg-transparent hover:underline',
                logo && 'sm:col-start-2',
              )}
            >
              {isExpanded ? 'Hide courses' : 'View courses'}
              <span className="sr-only"> for {title}</span>
              <MdExpandMore
                size={20}
                aria-hidden
                className="group-aria-expanded:rotate-180 motion-safe:transition-transform"
              />
            </button>
          )}
        </div>
        {detailsTable && (
          <div
            id={detailsId}
            inert={!isExpanded}
            className={cn(styles.detailsPanel, isExpanded && styles.detailsPanelOpen)}
          >
            <div className="border-border-color border-t p-5 sm:p-6">{detailsTable}</div>
          </div>
        )}
      </div>
    </li>
  );
}

export function TimelineDivider({ label, category = 'education' }: TimelineDividerProps) {
  const Icon = category === 'experience' ? MdOutlineWorkOutline : MdSchool;
  return (
    <li className={styles.categoryDivider} data-category={category} aria-hidden="true">
      <span className={styles.categoryIcon}>
        <Icon size={18} />
      </span>
      <span className="flex items-center gap-4 text-xs font-semibold tracking-[0.2em] uppercase after:h-px after:flex-1 after:bg-(--border-color)">
        {label}
      </span>
    </li>
  );
}
