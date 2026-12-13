import { describe, it, expect } from 'vitest';
import {
  UsMapShareState,
  encodeAssignments,
  decodeAssignments,
  encodeUsMapShareState,
  decodeUsMapShareState,
  countFiftyStatesInCategory,
} from '@/lib/geo/us-map-share';
import { US_STATE_PATHS, US_FIFTY_STATE_CODES } from '@/lib/geo/us-state-paths';

const fallback: UsMapShareState = {
  title: 'Default',
  showLabels: true,
  categories: [
    { label: 'Visited', color: '#16a34a' },
    { label: 'Want to Visit', color: '#f59e0b' },
  ],
  assignments: {},
};

describe('us state paths data', () => {
  it('has 50 states + DC + PR with non-empty paths', () => {
    expect(US_STATE_PATHS).toHaveLength(52);
    expect(US_FIFTY_STATE_CODES).toHaveLength(50);
    for (const state of US_STATE_PATHS) {
      expect(state.d.length).toBeGreaterThan(20);
      expect(state.d.startsWith('M')).toBe(true);
    }
    const codes = new Set(US_STATE_PATHS.map((s) => s.code));
    expect(codes.size).toBe(52);
    expect(codes.has('DC')).toBe(true);
    expect(codes.has('PR')).toBe(true);
  });
});

describe('share state encode/decode', () => {
  it('round-trips assignments', () => {
    const assignments = { CA: 0, TX: 1, NY: 0, DC: 1, PR: 0 };
    const encoded = encodeAssignments(assignments);
    expect(encoded).toHaveLength(52);
    expect(decodeAssignments(encoded, 2)).toEqual(assignments);
  });

  it('ignores out-of-range categories on decode', () => {
    const encoded = encodeAssignments({ CA: 5 });
    expect(decodeAssignments(encoded, 2)).toEqual({});
    expect(decodeAssignments(encoded, 6)).toEqual({ CA: 5 });
  });

  it('round-trips full share state including unicode title/labels', () => {
    const state: UsMapShareState = {
      title: 'Mes États — 2026!',
      showLabels: false,
      categories: [
        { label: 'Visité ✓', color: '#16a34a' },
        { label: 'Want to Visit', color: '#f59e0b' },
      ],
      assignments: { CA: 0, FL: 1 },
    };
    const params = new URLSearchParams(encodeUsMapShareState(state));
    expect(decodeUsMapShareState(params, fallback)).toEqual(state);
  });

  it('returns null when no map param is present', () => {
    expect(decodeUsMapShareState(new URLSearchParams(''), fallback)).toBeNull();
    expect(decodeUsMapShareState(new URLSearchParams('t=Hi'), fallback)).toBeNull();
  });

  it('falls back to default categories on corrupt category param', () => {
    const params = new URLSearchParams({ m: encodeAssignments({ CA: 0 }), c: '!!!not-base64!!!' });
    const decoded = decodeUsMapShareState(params, fallback);
    expect(decoded?.categories).toEqual(fallback.categories);
    expect(decoded?.assignments).toEqual({ CA: 0 });
  });

  it('counts only the 50 states, excluding DC/PR', () => {
    const assignments = { CA: 0, TX: 0, DC: 0, PR: 0, NY: 1 };
    expect(countFiftyStatesInCategory(assignments, 0)).toBe(2);
    expect(countFiftyStatesInCategory(assignments, 1)).toBe(1);
  });
});
