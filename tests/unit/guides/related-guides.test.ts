import { describe, it, expect } from 'vitest';
import {
  RELATED_GUIDES_BY_TOOL,
  getRelatedGuides,
  validateRelatedGuides,
  assertRelatedGuidesValid,
} from '@/data/guides/related-guides';
import { GUIDES_REGISTRY, getAllGuides } from '@/data/guides/guides-registry';
import { METHODOLOGY_GUIDES } from '@/data/guides/methodology-guides';
import { getToolBySlug } from '@/lib/tools/registry';

describe('related-guides mapping validation', () => {
  it('the shipped mapping has no broken guide IDs', () => {
    expect(validateRelatedGuides()).toEqual([]);
    expect(() => assertRelatedGuidesValid()).not.toThrow();
  });

  it('reports an unknown guide slug', () => {
    const errors = validateRelatedGuides({ 'zip-code-map': ['no-such-guide'] });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('zip-code-map');
    expect(errors[0]).toContain('no-such-guide');
    expect(() =>
      assertRelatedGuidesValid({ 'zip-code-map': ['no-such-guide'] }),
    ).toThrow(/unknown guide/);
  });

  it('reports a guide listed twice for one tool', () => {
    const errors = validateRelatedGuides({
      'map-radius': ['how-to-draw-radius-on-map', 'how-to-draw-radius-on-map'],
    });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('more than once');
  });

  it('allows a mapping key for a tool that does not exist yet', () => {
    // 'miles-to-minutes' may not be a live tool yet; the key must be harmless.
    expect(RELATED_GUIDES_BY_TOOL['miles-to-minutes']).toBeDefined();
    expect(validateRelatedGuides()).toEqual([]);
  });
});

describe('getRelatedGuides', () => {
  it.each([
    ['zip-code-map', 'zip-code-vs-zcta-explained'],
    ['elevation-finder', 'how-gps-elevation-works'],
    ['radius-circle', 'radius-vs-drive-time'],
    ['drive-time-map', 'radius-vs-drive-time'],
    ['mileage-calculator', 'miles-to-minutes-explained'],
    ['halfway-between-two-places', 'halfway-point-explained'],
    ['midpoint-calculator', 'halfway-point-explained'],
    ['time-zone-finder', 'time-zones-and-dst-explained'],
    ['map-area-calculator', 'one-acre-visualized'],
    ['how-far-did-i-run', 'measure-a-running-route'],
    ['us-map-maker', 'how-to-print-blank-maps'],
  ])('%s links to %s', (toolSlug, guideSlug) => {
    expect(getRelatedGuides(toolSlug).map((g) => g.slug)).toContain(guideSlug);
  });

  it('returns an empty array for an unmapped tool', () => {
    expect(getRelatedGuides('no-such-tool')).toEqual([]);
  });
});

describe('methodology guides', () => {
  it('adds 8 guides, all merged into the registry', () => {
    expect(Object.keys(METHODOLOGY_GUIDES)).toHaveLength(8);
    for (const slug of Object.keys(METHODOLOGY_GUIDES)) {
      expect(GUIDES_REGISTRY[slug]).toBeDefined();
    }
    expect(getAllGuides()).toHaveLength(23);
  });

  it('every new guide has real sections and a live related tool', () => {
    for (const guide of Object.values(METHODOLOGY_GUIDES)) {
      expect(guide.sections.length).toBeGreaterThanOrEqual(4);
      for (const section of guide.sections) {
        expect(section.content.length).toBeGreaterThan(200);
      }
      expect(getToolBySlug(guide.relatedToolSlug)).toBeDefined();
      expect(guide.description.length).toBeGreaterThan(50);
    }
  });

  it('does not duplicate the pre-existing elevation / driving guides', () => {
    expect(METHODOLOGY_GUIDES['how-gps-elevation-works']).toBeUndefined();
    expect(METHODOLOGY_GUIDES['geodesic-vs-driving-distance']).toBeUndefined();
  });
});
