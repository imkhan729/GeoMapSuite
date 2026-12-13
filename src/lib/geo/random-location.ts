import { LatLng } from './types';

/**
 * Uniform random point on the sphere.
 *
 * Latitude must NOT be sampled uniformly in degrees — that over-samples
 * the poles. The correct method draws u, v ~ Uniform(0, 1) and sets
 *   lat = asin(2u − 1)   (so sin(lat) is uniform in [−1, 1])
 *   lng = (2v − 1) × 180
 * which gives every equal-area patch of Earth's surface equal probability.
 *
 * Honesty note: this is uniform over the whole sphere, land and ocean.
 * About 71% of Earth's surface is ocean, so most samples land in water.
 * There is deliberately no land filter — a "land only" claim would need
 * a coastline dataset this tool does not ship.
 */
export function randomUniformLatLng(random: () => number = Math.random): LatLng {
  const u = random();
  const v = random();
  const lat = (Math.asin(2 * u - 1) * 180) / Math.PI;
  const lng = (2 * v - 1) * 180;
  return {
    lat: Number(lat.toFixed(6)),
    // Normalize the +180 edge (v === 1 from a stubbed RNG) to -180.
    lng: Number((lng === 180 ? -180 : lng).toFixed(6)),
  };
}
