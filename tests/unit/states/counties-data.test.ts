import { describe, it, expect } from 'vitest';
import { US_STATES, getAllStates, getStateBySlug } from '@/data/states/states-registry';

/**
 * Full county / county-equivalent data (Census 2024 Gazetteer + PEP Vintage 2024).
 * Scope: 50 states + DC, PR excluded. CT = 9 planning regions,
 * VA = 133 (95 counties + 38 independent cities), AK = 30 (boroughs + census areas).
 */
describe('Complete county data', () => {
  const states = getAllStates();

  it('covers 51 entries (50 states + DC)', () => {
    expect(states.length).toBe(51);
    expect(Object.keys(US_STATES).length).toBe(51);
  });

  it('has counties.length === countyCount for every state', () => {
    for (const state of states) {
      expect(state.counties.length, state.slug).toBe(state.countyCount);
    }
  });

  it('totals 3,144 counties/county-equivalents', () => {
    const total = states.reduce((sum, s) => sum + s.counties.length, 0);
    expect(total).toBe(3144);
    expect(states.reduce((sum, s) => sum + s.countyCount, 0)).toBe(3144);
  });

  it('spot-checks known county counts', () => {
    expect(getStateBySlug('texas')?.counties.length).toBe(254);
    expect(getStateBySlug('california')?.counties.length).toBe(58);
    expect(getStateBySlug('florida')?.counties.length).toBe(67);
    expect(getStateBySlug('georgia')?.counties.length).toBe(159);
    expect(getStateBySlug('virginia')?.counties.length).toBe(133);
    expect(getStateBySlug('alaska')?.counties.length).toBe(30);
    expect(getStateBySlug('connecticut')?.counties.length).toBe(9);
    expect(getStateBySlug('district-of-columbia')?.counties.length).toBe(1);
    expect(getStateBySlug('delaware')?.counties.length).toBe(3);
  });

  it('has unique 5-digit FIPS codes with the correct state prefix', () => {
    const seen = new Set<string>();
    for (const state of states) {
      for (const county of state.counties) {
        expect(county.fips, `${state.slug} ${county.name}`).toMatch(/^\d{5}$/);
        expect(county.fips.startsWith(state.fipsCode), `${state.slug} ${county.name}`).toBe(true);
        expect(seen.has(county.fips), `duplicate FIPS ${county.fips}`).toBe(false);
        seen.add(county.fips);
      }
    }
    expect(seen.size).toBe(3144);
  });

  it('has a name, population and positive land area for every county', () => {
    for (const state of states) {
      for (const county of state.counties) {
        expect(county.name.length, `${state.slug} ${county.fips}`).toBeGreaterThan(0);
        expect(county.population, `${state.slug} ${county.name}`).toMatch(/^\d{1,3}(,\d{3})*$/);
        expect(parseInt(county.population.replace(/,/g, ''), 10)).toBeGreaterThan(0);
        expect(county.areaSqMi, `${state.slug} ${county.name}`).toBeGreaterThan(0);
      }
    }
  });

  it('has a county seat everywhere except Alaska census areas without one', () => {
    const emptySeat: string[] = [];
    for (const state of states) {
      for (const county of state.counties) {
        if (county.seat === '') emptySeat.push(`${state.slug}:${county.name}`);
      }
    }
    // 9 AK census areas have no county seat/government; all others are filled.
    expect(emptySeat.length).toBe(9);
    expect(emptySeat.every((entry) => entry.startsWith('alaska:'))).toBe(true);
    expect(emptySeat.every((entry) => entry.includes('Census Area'))).toBe(true);
  });

  it('sorts counties alphabetically by name within each state', () => {
    for (const state of states) {
      const names = state.counties.map((c) => c.name);
      const sorted = [...names].sort((a, b) =>
        a.toLowerCase().localeCompare(b.toLowerCase()),
      );
      expect(names, state.slug).toEqual(sorted);
    }
  });

  it('spot-checks Harris County, TX as the most populous Texas county', () => {
    const texas = getStateBySlug('texas');
    const harris = texas?.counties.find((c) => c.fips === '48201');
    expect(harris?.name).toBe('Harris County');
    expect(harris?.seat).toBe('Houston');
    const largest = [...(texas?.counties ?? [])].sort(
      (a, b) =>
        parseInt(b.population.replace(/,/g, ''), 10) -
        parseInt(a.population.replace(/,/g, ''), 10),
    )[0];
    expect(largest?.fips).toBe('48201');
  });
});
