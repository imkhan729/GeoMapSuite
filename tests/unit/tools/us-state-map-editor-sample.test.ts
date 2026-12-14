import { describe, it, expect } from 'vitest';
import {
  SAMPLE_ASSIGNMENTS,
  buildUsMapExportSvg,
  resolveDisplayAssignments,
} from '@/features/tools/cartography/UsStateMapEditor';
import {
  decodeUsMapShareState,
  encodeUsMapShareState,
  type UsMapShareState,
} from '@/lib/geo/us-map-share';
import { US_STATE_PATHS } from '@/lib/geo/us-state-paths';

const makerState: UsMapShareState = {
  title: 'My US Map',
  showLabels: true,
  categories: [
    { label: 'West', color: '#2e6fb7' },
    { label: 'Midwest', color: '#e8a33d' },
    { label: 'South', color: '#0b5c3f' },
    { label: 'Northeast', color: '#c65d3b' },
  ],
  assignments: {},
};

describe('US map editor sample coloring', () => {
  it('sample covers the map for display before first paint', () => {
    const display = resolveDisplayAssignments(makerState, 'maker', true);
    expect(Object.keys(display).length).toBeGreaterThanOrEqual(50);
    expect(display['CA']).toBe(0);
    expect(display['TX']).toBe(2);
    expect(display['NY']).toBe(3);
    // Every sample code is a real state/DC/PR code with a valid category.
    const codes = new Set(US_STATE_PATHS.map((s) => s.code));
    for (const [code, idx] of Object.entries(SAMPLE_ASSIGNMENTS.maker)) {
      expect(codes.has(code)).toBe(true);
      expect(idx).toBeGreaterThanOrEqual(0);
      expect(idx).toBeLessThan(makerState.categories.length);
    }
    const visitedDisplay = resolveDisplayAssignments(makerState, 'visited', true);
    expect(Object.keys(visitedDisplay).length).toBeGreaterThan(0);
  });

  it('sample is gone from display once the user has painted (isSample cleared)', () => {
    const painted: UsMapShareState = { ...makerState, assignments: { CA: 1 } };
    expect(resolveDisplayAssignments(painted, 'maker', false)).toEqual({ CA: 1 });
  });

  it('sample NEVER appears in the share URL', () => {
    // While the sample is showing, `state` itself is still empty, and
    // the share encoder only ever reads `state`.
    const params = new URLSearchParams(encodeUsMapShareState(makerState));
    const decoded = decodeUsMapShareState(params, makerState);
    expect(decoded?.assignments).toEqual({});
    expect(params.get('m')).toBe('0'.repeat(US_STATE_PATHS.length));
  });

  it('sample NEVER appears in the SVG/PNG export', () => {
    // PNG export renders this same SVG, so one assertion covers both.
    const svg = buildUsMapExportSvg(makerState);
    for (const cat of makerState.categories) {
      // Legend swatches use category colors; state fills must not.
      // Legend rows are the only rects with rx="3" — count color uses:
      // exactly one (the legend swatch) per category while sample shows.
      const uses = svg.split(`fill="${cat.color}"`).length - 1;
      expect(uses).toBe(1);
      expect(svg).toContain(`${cat.label} (0)`);
    }
  });

  it('export contains the user coloring once painted', () => {
    const painted: UsMapShareState = { ...makerState, assignments: { CA: 0, TX: 2 } };
    const svg = buildUsMapExportSvg(painted);
    expect(svg).toContain('West (1)');
    expect(svg).toContain('South (1)');
    const params = new URLSearchParams(encodeUsMapShareState(painted));
    expect(decodeUsMapShareState(params, makerState)?.assignments).toEqual({ CA: 0, TX: 2 });
  });
});
