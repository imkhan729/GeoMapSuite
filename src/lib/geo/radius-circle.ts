/**
 * Pure-geometry radius circle stats (area / circumference / diameter).
 * Uses spherical-cap area on a mean-earth sphere so very large radii stay
 * honest; for everyday radii this matches pi*r^2 to well under 0.1%.
 */

export type RadiusUnit = 'miles' | 'kilometers' | 'feet' | 'meters';

export const RADIUS_UNIT_TO_METERS: Record<RadiusUnit, number> = {
  miles: 1609.344,
  kilometers: 1000,
  feet: 0.3048,
  meters: 1,
};

export const RADIUS_PRESETS: { label: string; value: number; unit: RadiusUnit }[] = [
  { label: '0.5 mi', value: 0.5, unit: 'miles' },
  { label: '1 mi', value: 1, unit: 'miles' },
  { label: '3 mi', value: 3, unit: 'miles' },
  { label: '5 mi', value: 5, unit: 'miles' },
  { label: '10 mi', value: 10, unit: 'miles' },
  { label: '25 mi', value: 25, unit: 'miles' },
  { label: '50 mi', value: 50, unit: 'miles' },
  { label: '100 mi', value: 100, unit: 'miles' },
];

const EARTH_RADIUS_METERS = 6371008.8;
const SQ_METERS_PER_SQ_MILE = 1609.344 ** 2;
const SQ_METERS_PER_ACRE = 4046.8564224;

export interface RadiusCircleStats {
  radiusMeters: number;
  diameterMeters: number;
  circumferenceMeters: number;
  areaSqMeters: number;
  areaSqMiles: number;
  areaAcres: number;
  areaSqKm: number;
  areaHectares: number;
  circumferenceMiles: number;
  circumferenceKm: number;
  diameterMiles: number;
  diameterKm: number;
}

export function radiusToMeters(value: number, unit: RadiusUnit): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return value * RADIUS_UNIT_TO_METERS[unit];
}

export function metersToRadiusUnit(meters: number, unit: RadiusUnit): number {
  return meters / RADIUS_UNIT_TO_METERS[unit];
}

export function calculateRadiusCircleStats(radiusMeters: number): RadiusCircleStats {
  const r = Math.max(0, Number.isFinite(radiusMeters) ? radiusMeters : 0);
  // Spherical cap: A = 2*pi*R^2*(1 - cos(r/R)); circumference of the small
  // circle: C = 2*pi*R*sin(r/R). Both reduce to pi*r^2 / 2*pi*r for small r.
  const theta = r / EARTH_RADIUS_METERS;
  const areaSqMeters = 2 * Math.PI * EARTH_RADIUS_METERS ** 2 * (1 - Math.cos(theta));
  const circumferenceMeters = 2 * Math.PI * EARTH_RADIUS_METERS * Math.sin(theta);
  return {
    radiusMeters: r,
    diameterMeters: 2 * r,
    circumferenceMeters,
    areaSqMeters,
    areaSqMiles: areaSqMeters / SQ_METERS_PER_SQ_MILE,
    areaAcres: areaSqMeters / SQ_METERS_PER_ACRE,
    areaSqKm: areaSqMeters / 1e6,
    areaHectares: areaSqMeters / 1e4,
    circumferenceMiles: circumferenceMeters / 1609.344,
    circumferenceKm: circumferenceMeters / 1000,
    diameterMiles: (2 * r) / 1609.344,
    diameterKm: (2 * r) / 1000,
  };
}
