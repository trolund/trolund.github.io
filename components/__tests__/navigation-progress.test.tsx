/**
 * @jest-environment jsdom
 */
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { useLinkStatus } from 'next/link';
import { usePathname } from 'next/navigation';
import LinkTransition from '../link-transition';
import NavBar from '../nav-bar';
import { NavigationProgress } from '../navigation-progress';

jest.mock('next/navigation', () => ({ usePathname: jest.fn() }));
jest.mock('@/hooks/usePrefersReducedTransparency', () => ({
  usePrefersReducedTransparency: () => false,
}));
jest.mock('next/link', () => ({
  __esModule: true,
  default: jest.fn(({ children }) => children),
  useLinkStatus: jest.fn(),
}));

afterEach(() => {
  window.history.replaceState(null, '', '/');
  jest.clearAllMocks();
});

test('links delegate the page transition to Next without intercepting navigation', () => {
  const Link = jest.requireMock('next/link').default;
  const onClick = jest.fn();
  render(
    <LinkTransition href="/blog" onClick={onClick}>
      Blog
    </LinkTransition>,
  );

  expect(Link.mock.calls[0][0]).toMatchObject({
    href: '/blog',
    transitionTypes: ['site-navigation'],
    onClick,
  });
});

test('the menu shows pending feedback without prematurely selecting the destination', () => {
  const items = [{ itemName: 'Blog', link: '/blog' }];
  jest.mocked(usePathname).mockReturnValue('/about');
  jest.mocked(useLinkStatus).mockReturnValue({ pending: true });
  const { rerender } = render(<NavBar items={items} />);
  const label = screen.getByText('Blog');
  expect(label).toHaveAttribute('aria-busy', 'true');
  expect(label.querySelector('.nav-loading')).toBeInTheDocument();
  expect(screen.getByRole('navigation').querySelector('.nav-pill')).toBeNull();

  jest.mocked(useLinkStatus).mockReturnValue({ pending: false });
  jest.mocked(usePathname).mockReturnValue('/blog');
  rerender(<NavBar items={items} />);
  expect(screen.getByText('Blog')).not.toHaveAttribute('aria-busy');
  expect(screen.getByRole('navigation').querySelector('.nav-loading')).toBeNull();
  expect(screen.getByRole('navigation').querySelector('.nav-pill')).toBeInTheDocument();
});

function Page() {
  return (
    <>
      <main id="main-content" tabIndex={-1} />
      <NavigationProgress />
    </>
  );
}

test('focus moves only when a new page commits and leaves fragment targets alone', () => {
  const pathname = jest.mocked(usePathname);
  pathname.mockReturnValue('/');
  const { rerender } = render(<Page />);
  const main = screen.getByRole('main');
  expect(main).not.toHaveFocus();

  pathname.mockReturnValue('/blog');
  rerender(<Page />);
  expect(main).toHaveFocus();

  main.blur();
  window.history.replaceState(null, '', '/#writing');
  pathname.mockReturnValue('/');
  rerender(<Page />);
  expect(main).not.toHaveFocus();
});
