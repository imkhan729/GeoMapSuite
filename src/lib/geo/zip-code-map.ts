/**
 * ZIP code lookup over the static GeoNames postal dataset
 * (public/data/us-zip-codes.json, CC BY 4.0 — attribution required).
 * The dataset is lazy-fetched on first use; nothing is sent to a server
 * beyond the static file request itself.
 */

export interface ZipCodeRecord {
  zip: string;
  city: string;
  stateCode: string;
  stateName: string;
  county: string;
  lat: number;
  lng: number;
}

export interface NearbyZip extends ZipCodeRecord {
  distanceMiles: number;
}

/** Compact row: [zip, city, stateCode, county, lat, lng] */
export type ZipCodeRow = [string, string, string, string, number, number];

export interface ZipCodeDataset {
  v: number;
  source: string;
  count: number;
  states: Record<string, string>;
  rows: ZipCodeRow[];
}

export const ZIP_DATASET_URL = '/data/us-zip-codes.json';
export const ZIP_DATASET_ATTRIBUTION =
  'ZIP code data: GeoNames postal codes (geonames.org), CC BY 4.0. Coordinates are representative points for each ZIP code, not boundary polygons.';

/** Accepts "90210" or ZIP+4 "90210-1234"; returns the 5-digit ZIP or null. */
export function normalizeZipInput(input: string): string | null {
  const match = input.trim().match(/^(\d{5})(?:-\d{4})?$/);
  return match ? match[1] : null;
}

export function rowToRecord(row: ZipCodeRow, states: Record<string, string>): ZipCodeRecord {
  const [zip, city, stateCode, county, lat, lng] = row;
  return {
    zip,
    city,
    stateCode,
    stateName: states[stateCode] || stateCode,
    county,
    lat,
    lng,
  };
}

export function buildZipIndex(dataset: ZipCodeDataset): Map<string, ZipCodeRecord> {
  const index = new Map<string, ZipCodeRecord>();
  for (const row of dataset.rows) {
    if (!index.has(row[0])) index.set(row[0], rowToRecord(row, dataset.states));
  }
  return index;
}

const EARTH_RADIUS_MILES = 3958.7613;

export function haversineMiles(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_MILES * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Nearest other ZIP codes to a record, closest first. */
export function findNearbyZips(
  dataset: ZipCodeDataset,
  origin: ZipCodeRecord,
  limit: number = 8
): NearbyZip[] {
  const results: NearbyZip[] = [];
  for (const row of dataset.rows) {
    if (row[0] === origin.zip) continue;
    const distanceMiles = haversineMiles(origin, { lat: row[4], lng: row[5] });
    results.push({ ...rowToRecord(row, dataset.states), distanceMiles });
  }
  results.sort((a, b) => a.distanceMiles - b.distanceMiles);
  return results.slice(0, limit);
}

let datasetPromise: Promise<ZipCodeDataset> | null = null;

/** Lazy-loads (and caches) the static ZIP dataset. Browser only. */
export function loadZipDataset(): Promise<ZipCodeDataset> {
  if (!datasetPromise) {
    datasetPromise = fetch(ZIP_DATASET_URL).then((res) => {
      if (!res.ok) throw new Error('ZIP code dataset failed to load.');
      return res.json() as Promise<ZipCodeDataset>;
    });
    // Allow a retry on the next call if this load fails.
    datasetPromise.catch(() => {
      datasetPromise = null;
    });
  }
  return datasetPromise;
}
