'use client';

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
  type TouchEvent,
} from 'react';
import { LuArrowLeft, LuArrowRight } from 'react-icons/lu';

type Destination = { id: string; label: string };
type Swipe = { x: number; y: number; card: HTMLElement };
export type DeckCard = Destination & { content: ReactNode; alias?: string };

type ScrollDeckProps = {
  label: string;
  /** Card IDs are page-wide fragment destinations. */
  cards: readonly DeckCard[];
  /** Include a preceding section in the desktop page navigation. */
  intro?: Destination;
};

// Each step sends the front card to the back and advances the others one place.
const moves = ['deck-deal', 'deck-promote', 'deck-advance', 'deck-reveal'];
function cardMotion(index: number, count: number): CSSProperties {
  const steps = Array.from({ length: count - 1 }, (_, step) => step);
  return {
    animationName: steps
      .map((step) => moves[(index - step + count) % count] ?? 'deck-wait')
      .join(', '),
    animationFillMode: steps.map((step) => (step === 0 ? 'both' : 'forwards')).join(', '),
  };
}

function navigateTo(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  // Next's History API integration preserves the route when returning from a detail page.
  if (location.hash !== '#' + id) window.history.pushState(null, '', '#' + id);
  target.scrollIntoView?.({ block: 'start' });
}

function followLink(event: MouseEvent<HTMLAnchorElement>) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.altKey ||
    event.shiftKey
  )
    return;
  event.preventDefault();
  navigateTo(event.currentTarget.hash.slice(1));
}

function isEditing(target: EventTarget | null) {
  return (
    target instanceof Element &&
    target.closest('input, textarea, select, [contenteditable], [role="slider"]')
  );
}

function isInView(section: HTMLElement | null) {
  const bounds = section?.getBoundingClientRect();
  return bounds && bounds.top <= 2 && bounds.bottom >= window.innerHeight - 2;
}

export default function ScrollDeck({ label, cards, intro }: ScrollDeckProps) {
  const count = cards.length;
  const story = useRef<HTMLElement>(null);
  const swipeStart = useRef<Swipe | null>(null);
  const [pinned, setPinned] = useState(false);
  const [activeStop, setActiveStop] = useState(-1);
  const current = Math.max(0, Math.min(count - 1, activeStop));
  const previous = cards[(current + count - 1) % count];
  const next = cards[(current + 1) % count];

  function resetSwipe(committed = false) {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;
    // Let the scroll-driven deal pick up the offset before easing it away.
    if (committed && start.card.dataset.swipe === 'dragging') start.card.dataset.swipe = 'released';
    else delete start.card.dataset.swipe;
    start.card.style.removeProperty('--deck-drag');
  }

  function startSwipe(event: TouchEvent<HTMLDivElement>) {
    resetSwipe();
    if (
      !pinned ||
      event.touches.length !== 1 ||
      isEditing(event.target) ||
      !isInView(story.current)
    )
      return;
    const { clientX: x, clientY: y } = event.touches[0];
    // Reserve the screen edges for browser history gestures.
    if (x < 24 || x > window.innerWidth - 24) return;
    const card = event.currentTarget.children[current];
    if (card instanceof HTMLElement) swipeStart.current = { x, y, card };
  }

  function moveSwipe(event: TouchEvent) {
    const start = swipeStart.current;
    if (!start) return;
    if (!pinned || event.touches.length !== 1 || start.card.inert) return resetSwipe();
    const dx = event.touches[0].clientX - start.x;
    const dy = event.touches[0].clientY - start.y;
    if (start.card.dataset.swipe !== 'dragging') {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return;
      if (Math.abs(dx) < Math.abs(dy) * 1.5) return resetSwipe();
      start.card.dataset.swipe = 'dragging';
    }
    // Follow the finger directly at first, then resist longer pulls.
    start.card.style.setProperty('--deck-drag', String(Math.tanh(dx / 140)));
  }

  function endSwipe(event: TouchEvent) {
    const start = swipeStart.current;
    if (!start || !pinned || event.touches.length || event.changedTouches.length !== 1)
      return resetSwipe();
    const { clientX, clientY } = event.changedTouches[0];
    const dx = clientX - start.x;
    const dy = clientY - start.y;
    // Only deliberate horizontal gestures should override the usual vertical reading order.
    if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy) * 1.5) return resetSwipe();
    resetSwipe(true);
    navigateTo(dx < 0 ? next.id : previous.id);
  }

  useEffect(() => {
    const section = story.current;
    if (
      !section ||
      count < 2 ||
      !CSS.supports('animation-range: contain') ||
      !CSS.supports('animation-timeline: view()')
    )
      return;

    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const panels = Array.from(section.querySelectorAll<HTMLElement>('.deck-track > div'));
    const checkSize = () => {
      // Allow for navigation, card edges and the site's fixed menu at high zoom.
      const tallest = Math.max(...panels.map((panel) => panel.offsetHeight));
      const clearance =
        12 * parseFloat(getComputedStyle(document.documentElement).fontSize || '16');
      setPinned(motion.matches && tallest + clearance <= window.innerHeight);
    };
    const observer = new ResizeObserver(checkSize);
    panels.forEach((panel) => observer.observe(panel));
    motion.addEventListener('change', checkSize);
    window.addEventListener('resize', checkSize);
    checkSize();
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', checkSize);
      window.removeEventListener('resize', checkSize);
    };
  }, [cards, count]);

  useEffect(() => {
    const section = story.current;
    if (!section || count < 2) return;

    // Rotation and motion preferences can swap fragment targets in either direction.
    const hash = location.hash.slice(1);
    const linked = cards.find((card) => card.id === hash || card.alias === hash);
    if (linked) document.getElementById(linked.id)?.scrollIntoView?.({ behavior: 'instant' });
    if (!pinned) return;

    const stops = section.querySelectorAll<HTMLElement>('.deck-stop');
    const sync = () => {
      const step = stops[1].offsetTop;
      if (!step) return;
      const top = section.getBoundingClientRect().top;
      setActiveStop(Math.max(-1, Math.min(count - 1, Math.round(-top / step))));
    };
    sync();
    // History restoration can scroll without firing a snap-change event.
    document.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    return () => {
      document.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
    };
  }, [cards, count, pinned]);

  useEffect(() => {
    const section = story.current;
    if (!section) return;

    const route = location.pathname + location.search;
    // Scrolling edits the current entry. Explicit links still create history entries.
    const updateHash = () => {
      if (!section.isConnected || location.pathname + location.search !== route) return;
      const bounds = section.getBoundingClientRect();
      let id: string | undefined;
      if (intro && location.hash && (window.scrollY < 1 || bounds.top >= innerHeight - 2)) {
        id = intro.id;
      } else if (pinned) {
        const stop = Array.from(section.querySelectorAll<HTMLElement>('.deck-stop')).find(
          (stop) => Math.abs(bounds.top + stop.offsetTop) <= 2,
        );
        id = stop?.id;
      } else if (bounds.top < innerHeight / 2 && bounds.bottom > 0) {
        const panels = Array.from(section.querySelectorAll<HTMLElement>('.deck-track > div'));
        // Several static cards may share the same final scroll position.
        const linked = panels
          .find((panel) => '#' + panel.id === location.hash)
          ?.getBoundingClientRect();
        if (linked && linked.top >= 0 && linked.bottom <= innerHeight) return;
        const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
        id = atEnd
          ? panels.at(-1)?.id
          : panels.findLast((panel) => panel.getBoundingClientRect().top <= innerHeight / 4)?.id;
      }
      if (id && location.hash !== '#' + id) {
        window.history.replaceState(window.history.state, '', '#' + id);
      }
    };
    if ('onscrollend' in document.documentElement) {
      document.addEventListener('scrollend', updateHash);
      return () => document.removeEventListener('scrollend', updateHash);
    }
    let timer: number;
    const schedule = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(updateHash, 120);
    };
    document.addEventListener('scroll', schedule, { passive: true });
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('scroll', schedule);
    };
  }, [intro, pinned]);

  useEffect(() => {
    if (!pinned) return;
    function onKey(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')
      )
        return;
      if (isEditing(event.target) || !isInView(story.current)) return;
      event.preventDefault();
      navigateTo(event.key === 'ArrowRight' ? next.id : previous.id);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, previous, pinned]);

  if (!count) return null;
  const ranges = cards
    .slice(1)
    .map((_, i) => `calc(var(--step) * ${i}) calc(var(--step) * ${i + 1})`);
  return (
    <section
      ref={story}
      className="scroll-deck"
      data-pinned={pinned || undefined}
      style={{ '--steps': count - 1, '--ranges': ranges.join(', ') } as CSSProperties}
      aria-label={label}
      aria-roledescription={pinned ? 'carousel' : undefined}
    >
      {pinned && intro && (
        <nav
          aria-label="On this page"
          className="deck-dots fixed top-1/2 right-5 z-30 hidden -translate-y-1/2 flex-col min-[1152px]:flex"
        >
          {[intro, ...cards].map(({ id, label }, index) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={followLink}
              aria-current={index === activeStop + 1 ? 'location' : undefined}
            >
              <span>{label}</span>
            </a>
          ))}
        </nav>
      )}
      {pinned &&
        cards.map(({ id, alias }, index) => (
          <div
            key={id}
            id={id}
            className="deck-stop"
            aria-hidden
            style={{ top: `calc(var(--step) * ${index})` }}
          >
            {alias && <span id={alias} className="absolute inset-0" />}
          </div>
        ))}
      <div className="deck-stage">
        {pinned && (
          <nav
            aria-label={`${label} cards`}
            className="deck-navigation flex flex-wrap items-center justify-between gap-2"
          >
            <div className="flex flex-1 flex-wrap justify-between gap-2 sm:flex-none sm:gap-8">
              {cards.map(({ id, label }, index) => (
                <a
                  key={id}
                  className="deck-marker"
                  onClick={followLink}
                  aria-current={current === index || undefined}
                  href={`#${id}`}
                >
                  {label}
                </a>
              ))}
            </div>
            <div className="hidden gap-2 min-[410px]:flex">
              <a
                className="deck-arrow"
                onClick={followLink}
                href={`#${previous.id}`}
                aria-label="Previous slide"
              >
                <LuArrowLeft size={20} aria-hidden />
              </a>
              <a
                className="deck-arrow"
                onClick={followLink}
                href={`#${next.id}`}
                aria-label="Next slide"
              >
                <LuArrowRight size={20} aria-hidden />
              </a>
            </div>
          </nav>
        )}
        <div
          className="deck-track"
          onTouchStart={startSwipe}
          onTouchMove={moveSwipe}
          onTouchEnd={endSwipe}
          onTouchCancel={() => resetSwipe()}
          onTransitionEnd={(event) => {
            if (event.propertyName === '--deck-drag' && event.target instanceof HTMLElement) {
              delete event.target.dataset.swipe;
            }
          }}
        >
          {cards.map(({ id, label, content, alias }, index) => (
            <div
              key={id}
              id={pinned ? undefined : id}
              role="group"
              aria-roledescription={pinned ? 'slide' : undefined}
              aria-label={`${label}, ${index + 1} of ${count}`}
              inert={pinned && current !== index}
              style={pinned ? cardMotion(index, count) : undefined}
            >
              {!pinned && alias && <span id={alias} className="absolute top-0" />}
              {content}
            </div>
          ))}
        </div>
        {pinned && (
          <p className="sr-only" role="status">
            {cards[current].label}, {current + 1} of {count}
          </p>
        )}
      </div>
    </section>
  );
}
