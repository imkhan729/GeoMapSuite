import { describe, it, expect } from 'vitest';
import {
  radiusToMeters,
  metersToRadiusUnit,
  calculateRadiusCircleStats,
} from '@/lib/geo/radius-circle';

describe('radius circle stats', () => {
  it('1-mile radius: 3.1416 sq mi, ~2010.6 acres, 6.283 mi circumference', () => {
    const stats = calculateRadiusCircleStats(radiusToMeters(1, 'miles'));
    expect(stats.areaSqMiles).toBeCloseTo(Math.PI, 3);
    expect(stats.areaAcres).toBeCloseTo(2010.62, 0);
    expect(stats.circumferenceMiles).toBeCloseTo(2 * Math.PI, 3);
    expect(stats.diameterMiles).toBeCloseTo(2, 6);
  });

  it('5-mile radius: 78.54 sq mi, 31.42 mi circumference', () => {
    const stats = calculateRadiusCircleStats(radiusToMeters(5, 'miles'));
    expect(stats.areaSqMiles).toBeCloseTo(78.5398, 2);
    expect(stats.areaAcres).toBeCloseTo(50265.5, -1);
    expect(stats.circumferenceMiles).toBeCloseTo(31.4159, 2);
    expect(stats.areaSqKm).toBeCloseTo(203.42, 1);
  });

  it('converts units both ways and handles zero/negative', () => {
    expect(radiusToMeters(1, 'kilometers')).toBe(1000);
    expect(radiusToMeters(5280, 'feet')).toBeCloseTo(1609.344, 3);
    expect(metersToRadiusUnit(1609.344, 'miles')).toBeCloseTo(1, 6);
    expect(radiusToMeters(-5, 'miles')).toBe(0);
    const zero = calculateRadiusCircleStats(0);
    expect(zero.areaSqMiles).toBe(0);
    expect(zero.circumferenceMiles).toBe(0);
  });

  it('large radius uses spherical cap (area below flat pi*r^2)', () => {
    const r = radiusToMeters(2000, 'miles');
    const stats = calculateRadiusCircleStats(r);
    const flatSqMiles = Math.PI * 2000 ** 2;
    expect(stats.areaSqMiles).toBeLessThan(flatSqMiles);
    expect(stats.areaSqMiles).toBeGreaterThan(flatSqMiles * 0.9);
  });
});
