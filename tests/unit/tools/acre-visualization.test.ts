import { describe, it, expect } from 'vitest';
import {
  ACRE_SQ_FEET,
  ACRE_SQUARE_SIDE_FEET,
  ACRE_CIRCLE_RADIUS_FEET,
  acreSquareRing,
  acreCircleRing,
  polygonCentroid,
} from '@/lib/geo/acre-visualization';
import { calculateGeodesicPolygonArea, calculateGeodesic } from '@/lib/geo/geodesic';

const SQ_METERS_PER_ACRE = 4046.8564224;

describe('1-acre visualization geometry', () => {
  it('uses the exact acre constants', () => {
    expect(ACRE_SQ_FEET).toBe(43560);
    expect(ACRE_SQUARE_SIDE_FEET).toBeCloseTo(208.71, 2);
    expect(ACRE_CIRCLE_RADIUS_FEET).toBeCloseTo(117.75, 2);
    expect(ACRE_CIRCLE_RADIUS_FEET * 2).toBeCloseTo(235.5, 1);
  });

  it.each([
    { lat: 39.8283, lng: -98.5795 }, // continental US
    { lat: 64.8378, lng: -147.7164 }, // Fairbanks, AK — high latitude
    { lat: -33.8688, lng: 151.2093 }, // Sydney — southern hemisphere
  ])('square and circle enclose ~1 acre at $lat, $lng', (center) => {
    const squareArea = calculateGeodesicPolygonArea(acreSquareRing(center)).areaSqMeters;
    const circleArea = calculateGeodesicPolygonArea(acreCircleRing(center)).areaSqMeters;
    expect(Math.abs(squareArea - SQ_METERS_PER_ACRE) / SQ_METERS_PER_ACRE).toBeLessThan(0.005);
    // 72-gon slightly under-encloses the true circle.
    expect(Math.abs(circleArea - SQ_METERS_PER_ACRE) / SQ_METERS_PER_ACRE).toBeLessThan(0.005);
  });

  it('square sides measure ~208.7 ft geodesically', () => {
    const ring = acreSquareRing({ lat: 30.2672, lng: -97.7431 });
    expect(ring).toHaveLength(5);
    expect(ring[0]).toEqual(ring[4]);
    for (let i = 0; i < 4; i++) {
      const side = calculateGeodesic(
        { lat: ring[i][1], lng: ring[i][0] },
        { lat: ring[i + 1][1], lng: ring[i + 1][0] }
      );
      expect(side.distanceMeters / 0.3048).toBeCloseTo(208.71, 0);
    }
  });

  it('centroid averages vertices and falls back when empty', () => {
    expect(polygonCentroid([{ lat: 0, lng: 0 }, { lat: 2, lng: 4 }], { lat: 9, lng: 9 })).toEqual({ lat: 1, lng: 2 });
    expect(polygonCentroid([], { lat: 9, lng: 9 })).toEqual({ lat: 9, lng: 9 });
  });
});
