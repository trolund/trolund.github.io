'use client';

import { usePathname } from 'next/navigation';
import { useLayoutEffect, useRef } from 'react';

export function NavigationProgress() {
  const pathname = usePathname();
  const previous = useRef(pathname);

  useLayoutEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;

    // Leave fragment navigation and focus already handled by the destination alone.
    if (!location.hash && document.activeElement === document.body) {
      document.getElementById('main-content')?.focus({ preventScroll: true });
    }
  }, [pathname]);

  return null;
}
