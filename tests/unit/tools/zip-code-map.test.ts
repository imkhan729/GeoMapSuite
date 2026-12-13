import { describe, it, expect } from 'vitest';
import {
  ZipCodeDataset,
  normalizeZipInput,
  buildZipIndex,
  findNearbyZips,
  haversineMiles,
} from '@/lib/geo/zip-code-map';

const dataset: ZipCodeDataset = {
  v: 1,
  source: 'test',
  count: 4,
  states: { CA: 'California', NY: 'New York' },
  rows: [
    ['90210', 'Beverly Hills', 'CA', 'Los Angeles', 34.0901, -118.4065],
    ['90211', 'Beverly Hills', 'CA', 'Los Angeles', 34.0879, -118.4003],
    ['90001', 'Los Angeles', 'CA', 'Los Angeles', 33.9736, -118.2479],
    ['10001', 'New York', 'NY', 'New York', 40.7484, -73.9967],
  ],
};

describe('normalizeZipInput', () => {
  it('accepts 5-digit and ZIP+4, rejects junk', () => {
    expect(normalizeZipInput('90210')).toBe('90210');
    expect(normalizeZipInput(' 90210-1234 ')).toBe('90210');
    expect(normalizeZipInput('9021')).toBeNull();
    expect(normalizeZipInput('902100')).toBeNull();
    expect(normalizeZipInput('abcde')).toBeNull();
    expect(normalizeZipInput('')).toBeNull();
  });
});

describe('zip lookup + nearby', () => {
  it('builds an index with resolved state names', () => {
    const index = buildZipIndex(dataset);
    const record = index.get('90210');
    expect(record?.city).toBe('Beverly Hills');
    expect(record?.stateName).toBe('California');
    expect(record?.county).toBe('Los Angeles');
    expect(index.get('00000')).toBeUndefined();
  });

  it('ranks nearby ZIPs closest first and excludes self', () => {
    const origin = buildZipIndex(dataset).get('90210')!;
    const nearby = findNearbyZips(dataset, origin, 3);
    expect(nearby.map((z) => z.zip)).toEqual(['90211', '90001', '10001']);
    expect(nearby[0].distanceMiles).toBeLessThan(1);
    expect(nearby[2].distanceMiles).toBeGreaterThan(2400);
  });

  it('haversineMiles is zero for identical points and symmetric', () => {
    const a = { lat: 34.0901, lng: -118.4065 };
    const b = { lat: 40.7484, lng: -73.9967 };
    expect(haversineMiles(a, a)).toBe(0);
    expect(haversineMiles(a, b)).toBeCloseTo(haversineMiles(b, a), 9);
  });
});
