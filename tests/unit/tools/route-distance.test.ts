import { describe, it, expect } from 'vitest';
import {
  haversineMeters,
  routeSegments,
  routeTotalMeters,
  lapsTotalMeters,
  calculatePace,
  formatPace,
  METERS_PER_MILE,
} from '@/lib/geo/route-distance';

describe('route distance', () => {
  it('measures one degree of latitude as ~111.2 km', () => {
    const d = haversineMeters({ lat: 40, lng: -100 }, { lat: 41, lng: -100 });
    expect(d).toBeGreaterThan(111000);
    expect(d).toBeLessThan(111400);
  });

  it('sums segments with cumulative totals', () => {
    const points = [
      { lat: 40, lng: -100 },
      { lat: 41, lng: -100 },
      { lat: 42, lng: -100 },
    ];
    const segments = routeSegments(points);
    expect(segments).toHaveLength(2);
    expect(segments[1].cumulativeMeters).toBeCloseTo(routeTotalMeters(points), 6);
    expect(routeTotalMeters([])).toBe(0);
    expect(routeTotalMeters([points[0]])).toBe(0);
  });

  it('multiplies laps including fractions and rejects negatives', () => {
    expect(lapsTotalMeters(2000, 4)).toBe(8000);
    expect(lapsTotalMeters(2000, 2.5)).toBe(5000);
    expect(lapsTotalMeters(2000, -1)).toBe(0);
  });

  it('calculates pace and speed for 5 miles in 45 minutes', () => {
    const pace = calculatePace(5 * METERS_PER_MILE, 45 * 60);
    expect(pace).not.toBeNull();
    expect(formatPace(pace!.secondsPerMile)).toBe('9:00');
    expect(pace!.milesPerHour).toBeCloseTo(6.6667, 3);
    expect(calculatePace(0, 60)).toBeNull();
    expect(calculatePace(1000, 0)).toBeNull();
  });

  it('formats pace with zero-padded seconds', () => {
    expect(formatPace(330)).toBe('5:30');
    expect(formatPace(605)).toBe('10:05');
    expect(formatPace(0)).toBe('--:--');
  });
});
