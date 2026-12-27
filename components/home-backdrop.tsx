'use client';

import { FC, useEffect, useRef, useState } from 'react';
import NightParticleCanvas from '../components/canvas/NightParticleCanvas';
import NoiseParticleCanvas from '../components/canvas/NoiseParticleCanvas';
import { useTheme } from 'next-themes';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

const FrontBackDrop: FC = () => {
  const { resolvedTheme } = useTheme();
  const prefersReducedMotion = usePrefersReducedMotion();
  const backdrop = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!backdrop.current || prefersReducedMotion) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(backdrop.current);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  return (
    <div
      ref={backdrop}
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 *:transition-opacity *:duration-600 *:ease-in-out starting:*:opacity-0"
    >
      {visible &&
        !prefersReducedMotion &&
        (resolvedTheme === 'dark' ? <NightParticleCanvas /> : <NoiseParticleCanvas />)}
    </div>
  );
};

export default FrontBackDrop;
