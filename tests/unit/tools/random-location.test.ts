import { describe, it, expect } from 'vitest';
import { randomUniformLatLng } from '@/lib/geo/random-location';

// Deterministic LCG so distribution assertions never flake.
function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

describe('randomUniformLatLng (uniform sphere sampling)', () => {
  it('maps RNG extremes to the poles and antimeridian', () => {
    expect(randomUniformLatLng(() => 0)).toEqual({ lat: -90, lng: -180 });
    // u=0.5 -> equator; v=0.5 -> prime meridian
    const seq = [0.5, 0.5];
    expect(randomUniformLatLng(() => seq.shift()!)).toEqual({ lat: 0, lng: 0 });
    // u=1 -> north pole; v=1 -> +180 normalized to -180
    expect(randomUniformLatLng(() => 1)).toEqual({ lat: 90, lng: -180 });
  });

  it('uses lat = asin(2u - 1), not uniform degrees', () => {
    // u = 0.75 -> asin(0.5) = 30°, whereas uniform-in-degrees would give 45°.
    const seq = [0.75, 0.25];
    const p = randomUniformLatLng(() => seq.shift()!);
    expect(p.lat).toBeCloseTo(30, 5);
    expect(p.lng).toBeCloseTo(-90, 5);
  });

  it('keeps every sample inside valid coordinate bounds', () => {
    const rand = seededRandom(42);
    for (let i = 0; i < 20000; i++) {
      const { lat, lng } = randomUniformLatLng(rand);
      expect(lat).toBeGreaterThanOrEqual(-90);
      expect(lat).toBeLessThanOrEqual(90);
      expect(lng).toBeGreaterThanOrEqual(-180);
      expect(lng).toBeLessThan(180);
    }
  });

  it('distributes sin(lat) uniformly and does not over-sample the poles', () => {
    const rand = seededRandom(20261213);
    const n = 40000;
    let sinSum = 0;
    let polar = 0; // |lat| > 60°
    let equatorialBand = 0; // |lat| <= 30°
    let east = 0;
    for (let i = 0; i < n; i++) {
      const { lat, lng } = randomUniformLatLng(rand);
      sinSum += Math.sin((lat * Math.PI) / 180);
      if (Math.abs(lat) > 60) polar++;
      if (Math.abs(lat) <= 30) equatorialBand++;
      if (lng > 0) east++;
    }
    // E[sin(lat)] = 0 for uniform sphere sampling.
    expect(Math.abs(sinSum / n)).toBeLessThan(0.02);
    // Area fraction with |lat| > 60° is 1 - sin(60°) ≈ 13.4%.
    // Uniform-in-degrees sampling would give 33.3% — the bug this guards.
    expect(polar / n).toBeGreaterThan(0.11);
    expect(polar / n).toBeLessThan(0.16);
    // Area fraction with |lat| <= 30° is sin(30°) = 50%.
    expect(equatorialBand / n).toBeGreaterThan(0.47);
    expect(equatorialBand / n).toBeLessThan(0.53);
    expect(east / n).toBeGreaterThan(0.47);
    expect(east / n).toBeLessThan(0.53);
  });
});
