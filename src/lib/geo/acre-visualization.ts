import { LatLng } from './types';
import { destinationPointGeodesic, generateGeodesicCircle } from './geodesic';

/**
 * True-scale 1-acre reference shapes for the map area calculator.
 * 1 acre = 43,560 sq ft exactly (international acre).
 *  - Square: side = √43,560 ≈ 208.71 ft
 *  - Circle: radius = √(43,560/π) ≈ 117.75 ft (diameter ≈ 235.50 ft)
 * Shapes are built with WGS84 geodesic destination points so they stay
 * true to scale at any latitude, not just at the equator.
 */
export const ACRE_SQ_FEET = 43560;
export const ACRE_SQUARE_SIDE_FEET = Math.sqrt(ACRE_SQ_FEET); // ≈208.71
export const ACRE_CIRCLE_RADIUS_FEET = Math.sqrt(ACRE_SQ_FEET / Math.PI); // ≈117.75
export const FEET_TO_METERS = 0.3048;

/** Closed [lng, lat] ring of a 1-acre square centered on `center`, sides N/E/S/W aligned. */
export function acreSquareRing(center: LatLng): [number, number][] {
  const halfDiagonalMeters = (ACRE_SQUARE_SIDE_FEET / Math.SQRT2) * FEET_TO_METERS;
  const corners = [45, 135, 225, 315].map((bearing) => {
    const p = destinationPointGeodesic(center, halfDiagonalMeters, bearing);
    return [p.lng, p.lat] as [number, number];
  });
  return [...corners, corners[0]];
}

/** Closed [lng, lat] ring of a 1-acre circle centered on `center`. */
export function acreCircleRing(center: LatLng): [number, number][] {
  return generateGeodesicCircle(center, ACRE_CIRCLE_RADIUS_FEET * FEET_TO_METERS, 72);
}

/** Simple vertex-average centroid; falls back to `fallback` for an empty polygon. */
export function polygonCentroid(points: LatLng[], fallback: LatLng): LatLng {
  if (points.length === 0) return fallback;
  const sum = points.reduce((acc, p) => ({ lat: acc.lat + p.lat, lng: acc.lng + p.lng }), { lat: 0, lng: 0 });
  return { lat: sum.lat / points.length, lng: sum.lng / points.length };
}
