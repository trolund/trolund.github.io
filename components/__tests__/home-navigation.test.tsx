/**
 * @jest-environment jsdom
 */
import '@testing-library/jest-dom';
import { act, fireEvent, render, screen } from '@testing-library/react';
import HomeNavigation from '../home-navigation';
import ScrollDeck from '../scroll-deck';

const original = {
  scrollY: window.scrollY,
  CSS: window.CSS,
  matchMedia: window.matchMedia,
  ResizeObserver: window.ResizeObserver,
};
const motion = { matches: true, addEventListener: jest.fn(), removeEventListener: jest.fn() };

beforeEach(() => {
  motion.matches = true;
  Object.assign(window, {
    CSS: { supports: () => true },
    matchMedia: () => motion,
    ResizeObserver: jest.fn(() => ({ observe: jest.fn(), disconnect: jest.fn() })),
  });
});

afterEach(() => {
  Object.assign(window, original);
  window.history.replaceState(null, '', '/');
  jest.restoreAllMocks();
});

function renderCarousel(projects = true) {
  render(
    <HomeNavigation
      work="Current work"
      projects={projects && 'Selected projects'}
      writing="Latest writing"
      contact="Get in touch"
    />,
  );
  return screen.getByRole('region', { name: 'Portfolio' });
}

test('vertical scrolling in either direction changes the active slide and its keyboard access', () => {
  const section = renderCarousel();
  const top = jest.spyOn(section, 'getBoundingClientRect');
  section.querySelectorAll('.deck-stop').forEach((stop, index) => {
    Object.defineProperty(stop, 'offsetTop', { value: index * 504 });
  });
  const scroll = (y: number) => {
    top.mockReturnValue(new DOMRect(0, 900 - y, 984, 1908));
    fireEvent.scroll(document);
    return screen.getByRole('link', { current: 'location' });
  };
  expect(scroll(0)).toHaveAttribute('href', '#intro');
  expect(scroll(900)).toHaveAttribute('href', '#work');
  expect(scroll(1404)).toHaveAttribute('href', '#projects');
  expect(screen.getByRole('link', { current: true })).toHaveTextContent('Projects');
  expect(screen.getByText('Selected projects')).not.toHaveAttribute('inert');
  expect(screen.getByText('Current work')).toHaveAttribute('inert');
  expect(scroll(1908)).toHaveAttribute('href', '#writing');
  expect(scroll(2412)).toHaveAttribute('href', '#contact');
  expect(screen.getByText('Get in touch')).not.toHaveAttribute('inert');
  expect(screen.getByRole('status')).toHaveTextContent('Contact, 4 of 4');
  expect(document.getElementById('contact')).toContainElement(document.getElementById('footer'));
  expect(scroll(900)).toHaveAttribute('href', '#work');
  expect(screen.getByRole('status')).toHaveTextContent('Work, 1 of 4');
});

test('labels and arrows navigate to the corresponding vertical stops, skipping missing panels', () => {
  renderCarousel(false);
  expect(screen.queryByRole('link', { name: 'Projects' })).toBeNull();
  expect(screen.getByRole('link', { name: 'Next slide' })).toHaveAttribute('href', '#writing');
  expect(screen.getByRole('link', { name: 'Previous slide' })).toHaveAttribute('href', '#contact');
  for (const link of screen.getAllByRole('link')) {
    if (link.getAttribute('href') !== '#intro')
      expect(document.querySelector(link.getAttribute('href')!)).not.toBeNull();
  }
});

test('card links push one route-aware entry and follow the same card when unpinned', () => {
  const push = jest.spyOn(history, 'pushState');
  renderCarousel();
  const link = screen
    .getByRole('navigation', { name: 'Portfolio cards' })
    .querySelector('a[href="#projects"]')!;
  const scroll = jest.fn();
  document.getElementById('projects')!.scrollIntoView = scroll;
  fireEvent.click(link);
  fireEvent.click(link);
  expect(push).toHaveBeenCalledTimes(1);
  expect(push).toHaveBeenCalledWith(null, '', '#projects');
  expect(scroll).toHaveBeenCalledWith({ block: 'start' });

  const panel = screen.getByText('Selected projects');
  panel.scrollIntoView = jest.fn();
  motion.matches = false;
  fireEvent.resize(window);
  expect(document.getElementById('projects')).toBe(panel);
  expect(panel.scrollIntoView).toHaveBeenCalledWith({ behavior: 'instant' });
});

test('arrow shortcuts only act within the pinned deck and respect editing and browser shortcuts', () => {
  const section = renderCarousel();
  const top = jest.spyOn(section, 'getBoundingClientRect');
  top.mockReturnValue(new DOMRect(0, 900, 984, 2400));
  fireEvent.keyDown(window, { key: 'ArrowRight' });
  top.mockReturnValue(new DOMRect(0, 0, 984, 2400));
  fireEvent.keyDown(window, { key: 'ArrowRight', altKey: true });
  render(<input aria-label="Example" />);
  fireEvent.keyDown(screen.getByRole('textbox'), { key: 'ArrowRight' });
  expect(window.location.hash).toBe('');
  fireEvent.keyDown(window, { key: 'ArrowRight' });
  expect(window.location.hash).toBe('#projects');
  fireEvent.keyDown(window, { key: 'ArrowLeft' });
  expect(window.location.hash).toBe('#contact');
});

test('horizontal swipes on the pinned stack use the same destinations as the arrows', () => {
  const section = renderCarousel();
  jest.spyOn(section, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 390, 2400));
  const panel = screen.getByText('Current work');
  const start = { clientX: 180, clientY: 310 };
  const finish = (clientX: number, clientY: number) =>
    fireEvent.touchEnd(panel, { touches: [], changedTouches: [{ clientX, clientY }] });

  fireEvent.touchStart(panel, { touches: [start] });
  fireEvent.touchMove(panel, { touches: [{ clientX: 80, clientY: 315 }] });
  expect(Number(panel.style.getPropertyValue('--deck-drag'))).toBeLessThan(0);
  expect(screen.getByText('Selected projects').style.getPropertyValue('--deck-drag')).toBe('');
  expect(location.hash).toBe('');
  finish(60, 321);
  expect(panel.style.getPropertyValue('--deck-drag')).toBe('');
  expect(location.hash).toBe('#projects');

  fireEvent.touchStart(panel, { touches: [start] });
  finish(290, 300);
  expect(location.hash).toBe('#contact');
});

test('a short drag or cancellation returns the front card without navigating', () => {
  const section = renderCarousel();
  jest.spyOn(section, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 390, 2400));
  const panel = screen.getByText('Current work');
  const start = { clientX: 100, clientY: 300 };
  const end = { clientX: 132, clientY: 300 };
  const offset = () => panel.style.getPropertyValue('--deck-drag');

  fireEvent.touchStart(panel, { touches: [start] });
  fireEvent.touchMove(panel, { touches: [end] });
  expect(Number(offset())).toBeGreaterThan(0);
  fireEvent.touchEnd(panel, { touches: [], changedTouches: [end] });
  expect(offset()).toBe('');

  fireEvent.touchStart(panel, { touches: [start] });
  fireEvent.touchMove(panel, { touches: [{ clientX: 300, clientY: 300 }] });
  expect(Number(offset())).toBeLessThan(1);
  fireEvent.touchCancel(panel);
  expect(offset()).toBe('');
  expect(panel).not.toHaveAttribute('data-swipe');
  expect(location.hash).toBe('');
});

test('taps, diagonal swipes, screen edges, pinch and cancelled touches leave navigation alone', () => {
  const section = renderCarousel();
  jest.spyOn(section, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 390, 2400));
  const panel = screen.getByText('Current work');
  const start = { clientX: 180, clientY: 300 };
  const end = { clientX: 310, clientY: 310 };
  const finish = (point: typeof start) =>
    fireEvent.touchEnd(panel, { touches: [], changedTouches: [point] });

  fireEvent.touchStart(panel, { touches: [start] });
  finish({ clientX: 185, clientY: 303 });
  fireEvent.touchStart(panel, { touches: [start] });
  fireEvent.touchMove(panel, { touches: [{ clientX: 250, clientY: 210 }] });
  expect(panel.style.getPropertyValue('--deck-drag')).toBe('');
  finish({ clientX: 250, clientY: 210 });
  fireEvent.touchStart(panel, { touches: [{ clientX: 12, clientY: 300 }] });
  finish(end);
  fireEvent.touchStart(panel, { touches: [start] });
  fireEvent.touchStart(panel, { touches: [start, end] });
  finish(end);
  fireEvent.touchStart(panel, { touches: [start] });
  fireEvent.touchCancel(panel);
  finish(end);
  expect(location.hash).toBe('');
});

test('reduced motion keeps the sections in normal reading order', () => {
  motion.matches = false;
  renderCarousel();
  expect(document.querySelector('[data-pinned]')).toBeNull();
  expect(document.getElementById('projects')).toHaveTextContent('Selected projects');
  expect(document.querySelector('[inert]')).toBeNull();
});

test('omits controls when only current work is available', () => {
  render(
    <ScrollDeck label="Demo" cards={[{ id: 'one', label: 'One', content: 'Current work' }]} />,
  );
  expect(screen.getByText('Current work')).toBeVisible();
  expect(screen.queryByRole('navigation')).toBeNull();
});

test('settling on a card updates the shareable URL without adding history entries', () => {
  jest.useFakeTimers();
  try {
    window.history.replaceState({ key: 'kept' }, '', '/?preview=true');
    const before = window.history.length;
    const section = renderCarousel();
    const top = jest.spyOn(section, 'getBoundingClientRect');
    section.querySelectorAll('.deck-stop').forEach((stop, index) => {
      Object.defineProperty(stop, 'offsetTop', { value: index * 504 });
    });
    const settle = (y: number) => {
      top.mockReturnValue(new DOMRect(0, 900 - y, 984, 2400));
      Object.assign(window, { scrollY: y });
      fireEvent.scroll(document);
      fireEvent(document, new Event('scrollend'));
      act(() => jest.advanceTimersByTime(150));
    };
    settle(1404);
    expect(location.hash).toBe('#projects');
    settle(2412);
    expect(location.hash).toBe('#contact');
    settle(900);
    expect(location.hash).toBe('#work');
    settle(100);
    expect(location.hash).toBe('#intro');
    settle(0);
    expect(location.hash).toBe('#intro');
    expect(location.search).toBe('?preview=true');
    expect(history.state).toEqual({ key: 'kept' });
    expect(history.length).toBe(before);
    window.history.replaceState(null, '', '/posts/example');
    settle(900);
    expect(location.hash).toBe('');
  } finally {
    jest.useRealTimers();
  }
});

test('the last stacked card owns the fragment at the bottom of a tall screen', () => {
  jest.useFakeTimers();
  try {
    motion.matches = false;
    const section = renderCarousel();
    jest.spyOn(section, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, -500, 768, 1500));
    jest
      .spyOn(document.getElementById('contact')!, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 600, 768, 240));
    jest
      .spyOn(document.documentElement, 'scrollHeight', 'get')
      .mockReturnValue(window.innerHeight + 500);
    Object.assign(window, { scrollY: 500 });
    fireEvent.scroll(document);
    fireEvent(document, new Event('scrollend'));
    act(() => jest.advanceTimersByTime(150));
    expect(location.hash).toBe('#contact');
  } finally {
    jest.useRealTimers();
  }
});
