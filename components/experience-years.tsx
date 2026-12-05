'use client';

import { useMounted } from '@/hooks/useMounted';

// Experience confirmed as 5+ years in 2027; advance once per calendar year.
const baselineYear = 2027;
const baselineYears = 5;

export default function ExperienceYears() {
  const mounted = useMounted();
  // Keep the static export and initial hydration identical, then use the visitor's date.
  const year = mounted ? new Date().getUTCFullYear() : baselineYear;
  const years = baselineYears + Math.max(0, year - baselineYear);

  return <>{years}+ yrs</>;
}
