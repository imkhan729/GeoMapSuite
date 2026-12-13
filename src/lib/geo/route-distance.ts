/**
 * Straight-line (great-circle) route distance helpers for click-to-plot
 * route measuring. Segments are straight lines between plotted points —
 * this is not road/trail routing.
 */

export interface RoutePoint {
  lat: number;
  lng: number;
}

export interface RouteSegment {
  fromIndex: number;
  toIndex: number;
  distanceMeters: number;
  cumulativeMeters: number;
}

export const METERS_PER_MILE = 1609.344;
const EARTH_RADIUS_METERS = 6371008.8;

export function haversineMeters(a: RoutePoint, b: RoutePoint): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function routeSegments(points: RoutePoint[]): RouteSegment[] {
  const segments: RouteSegment[] = [];
  let cumulative = 0;
  for (let i = 1; i < points.length; i++) {
    const distanceMeters = haversineMeters(points[i - 1], points[i]);
    cumulative += distanceMeters;
    segments.push({
      fromIndex: i - 1,
      toIndex: i,
      distanceMeters,
      cumulativeMeters: cumulative,
    });
  }
  return segments;
}

export function routeTotalMeters(points: RoutePoint[]): number {
  const segments = routeSegments(points);
  return segments.length ? segments[segments.length - 1].cumulativeMeters : 0;
}

/** Total distance for repeating the plotted route `laps` times (laps may be fractional). */
export function lapsTotalMeters(routeMeters: number, laps: number): number {
  if (!Number.isFinite(routeMeters) || !Number.isFinite(laps) || laps < 0) return 0;
  return routeMeters * laps;
}

export interface PaceResult {
  secondsPerMile: number;
  secondsPerKm: number;
  milesPerHour: number;
  kmPerHour: number;
}

/** Pace/speed for covering `distanceMeters` in `totalSeconds`. Null when not computable. */
export function calculatePace(distanceMeters: number, totalSeconds: number): PaceResult | null {
  if (!(distanceMeters > 0) || !(totalSeconds > 0)) return null;
  const miles = distanceMeters / METERS_PER_MILE;
  const km = distanceMeters / 1000;
  const hours = totalSeconds / 3600;
  return {
    secondsPerMile: totalSeconds / miles,
    secondsPerKm: totalSeconds / km,
    milesPerHour: miles / hours,
    kmPerHour: km / hours,
  };
}

/** "8:30" style pace formatting from seconds. */
export function formatPace(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '--:--';
  const total = Math.round(seconds);
  const minutes = Math.floor(total / 60);
  const secs = total % 60;
  return `${minutes}:${String(secs).padStart(2, '0')}`;
}

export function formatMiles(meters: number, digits: number = 2): string {
  return (meters / METERS_PER_MILE).toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function formatKm(meters: number, digits: number = 2): string {
  return (meters / 1000).toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}
