import { describe, it, expect } from 'vitest';
import {
  CARIBBEAN,
  EUROPE_WORKSHEET_COUNTRIES,
  MEDITERRANEAN,
} from '@/data/maps/region-reference';

describe('region reference data', () => {
  it('Caribbean lists 13 island nations plus mainland and territories', () => {
    const islandNations = CARIBBEAN.places.filter((p) => p.group === 'Island nations');
    expect(islandNations).toHaveLength(13);
    const byName = new Map(CARIBBEAN.places.map((p) => [p.name, p.capital]));
    expect(byName.get('Cuba')).toBe('Havana');
    expect(byName.get('Jamaica')).toBe('Kingston');
    expect(byName.get('Puerto Rico (US)')).toBe('San Juan');
    expect(new Set(CARIBBEAN.places.map((p) => p.name)).size).toBe(CARIBBEAN.places.length);
  });

  it('Mediterranean lists 21 bordering countries plus Gibraltar', () => {
    // 10 Europe + 4 Asia + 5 Africa + 2 island nations = 21, plus
    // Palestine (Gaza coast) and Gibraltar (UK territory) rows.
    expect(MEDITERRANEAN.places).toHaveLength(23);
    const byName = new Map(MEDITERRANEAN.places.map((p) => [p.name, p.capital]));
    expect(byName.get('Spain')).toBe('Madrid');
    expect(byName.get('Egypt')).toBe('Cairo');
    expect(byName.get('Turkey')).toBe('Ankara');
    expect(byName.get('Malta')).toBe('Valletta');
    expect(new Set(MEDITERRANEAN.places.map((p) => p.name)).size).toBe(MEDITERRANEAN.places.length);
  });

  it('every capital coordinate falls inside its locator-map bounds', () => {
    for (const region of [CARIBBEAN, MEDITERRANEAN]) {
      for (const place of region.places) {
        expect(place.capital.length).toBeGreaterThan(0);
        expect(place.lat).toBeGreaterThanOrEqual(region.bounds.minLat);
        expect(place.lat).toBeLessThanOrEqual(region.bounds.maxLat);
        expect(place.lng).toBeGreaterThanOrEqual(region.bounds.minLng);
        expect(place.lng).toBeLessThanOrEqual(region.bounds.maxLng);
      }
    }
  });

  it('Europe worksheet list matches the 49 labeled artwork entries', () => {
    expect(EUROPE_WORKSHEET_COUNTRIES).toHaveLength(49);
    expect(new Set(EUROPE_WORKSHEET_COUNTRIES.map((c) => c.name)).size).toBe(49);
    const byName = new Map(EUROPE_WORKSHEET_COUNTRIES.map((c) => [c.name, c.capital]));
    expect(byName.get('France')).toBe('Paris');
    expect(byName.get('Ukraine')).toBe('Kyiv');
    expect(byName.get('Turkey')).toBe('Ankara');
    expect(byName.has('North Macedonia')).toBe(false);
    for (const country of EUROPE_WORKSHEET_COUNTRIES) {
      expect(country.capital.length).toBeGreaterThan(0);
    }
  });
});
