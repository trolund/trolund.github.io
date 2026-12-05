/**
 * @jest-environment jsdom
 */
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import ExperienceYears from '../experience-years';

describe('ExperienceYears', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  test.each([
    ['2026-12-31T23:59:59Z', '5+ yrs'],
    ['2027-01-01T00:00:00Z', '5+ yrs'],
    ['2027-12-31T23:59:59Z', '5+ yrs'],
    ['2028-01-01T00:00:00Z', '6+ yrs'],
    ['2030-06-01T00:00:00Z', '8+ yrs'],
    ['2025-01-01T00:00:00Z', '5+ yrs'],
  ])('shows the current experience at %s', (date, expected) => {
    jest.setSystemTime(new Date(date));
    render(<ExperienceYears />);
    expect(screen.getByText(expected)).toBeInTheDocument();
  });

  test('keeps the static export stable in future years', () => {
    jest.setSystemTime(new Date('2030-06-01T00:00:00Z'));
    expect(renderToString(<ExperienceYears />)).toContain('5');
    expect(renderToString(<ExperienceYears />)).not.toContain('8');
  });
});
