import { describe, it, expect } from 'vitest';
import {
  buildSeoTitle,
  buildSeoDescription,
  buildToolSeoTitle,
  buildToolSeoDescription,
  buildBlankMapSeoTitle,
  buildBlankMapSeoDescription,
  buildStateSeoTitle,
  buildCountiesSeoTitle,
  withDefiniteArticle,
  FLAGSHIP_TITLES,
} from '@/lib/seo/metadata';
import { TOOL_REGISTRY } from '@/lib/tools/registry';
import { getAllBlankMaps } from '@/data/maps/blank-maps-registry';
import { getAllStates } from '@/data/states/states-registry';

describe('buildSeoTitle', () => {
  it('appends the brand when the total fits', () => {
    expect(buildSeoTitle('Texas Counties')).toBe('Texas Counties | GeoMap Suite');
  });

  it('drops the brand instead of clipping with an ellipsis', () => {
    const title = buildSeoTitle(
      'Great Circle Distance vs. Rhumb Line (Why Flights Curve)'
    );
    expect(title).not.toContain('…');
    expect(title.length).toBeLessThanOrEqual(65);
  });

  it('clips over-long topics at a clause boundary, never with …', () => {
    const title = buildSeoTitle(
      'How to Convert a CSV Address List to an Interactive Map With Pins, Labels, and Exportable Layers for Your Whole Team'
    );
    expect(title).not.toContain('…');
    expect(title.length).toBeLessThanOrEqual(65);
    expect(title.endsWith(' ')).toBe(false);
  });
});

describe('buildSeoDescription', () => {
  it('returns short descriptions unchanged', () => {
    expect(buildSeoDescription('A short complete description.')).toBe(
      'A short complete description.'
    );
  });

  it('keeps complete sentences within 160 chars, no ellipsis', () => {
    const description = buildSeoDescription(
      'Download a free printable blank map with every county outline shown. Choose blank, labeled, colored, or city versions in PDF, SVG, or PNG for lessons, study, printing, and classroom quizzes at any size.'
    );
    expect(description).not.toContain('…');
    expect(description.length).toBeLessThanOrEqual(160);
    expect(description.endsWith('.')).toBe(true);
  });

  it('closes a clause-clipped description with a period', () => {
    const description = buildSeoDescription(
      'Explore the interactive map showing every county boundary, county seat, population estimate, land area, FIPS code, and demographic detail for research, teaching, planning, and reference use across the whole state today'
    );
    expect(description).not.toContain('…');
    expect(description.length).toBeLessThanOrEqual(160);
    expect(description.endsWith('.')).toBe(true);
  });
});

describe('tool titles and descriptions', () => {
  const tools = Object.values(TOOL_REGISTRY);

  it('every tool title is <=65 chars with no ellipsis', () => {
    for (const tool of tools) {
      const title = buildToolSeoTitle(tool);
      expect(title, tool.slug).not.toContain('…');
      expect(title.length, `${tool.slug}: ${title}`).toBeLessThanOrEqual(65);
    }
  });

  it('non-flagship titles use the Free … Online — benefit pattern within ~60 chars', () => {
    for (const tool of tools) {
      if (tool.slug in FLAGSHIP_TITLES) continue;
      const title = buildToolSeoTitle(tool);
      expect(title, tool.slug).toMatch(/^Free .+ Online — .+/);
      expect(title, tool.slug).not.toMatch(/Free Free|Online Online/);
      expect(title.length, `${tool.slug}: ${title}`).toBeLessThanOrEqual(62);
    }
  });

  it('flagship keyword titles stay verbatim (brand only when it fits)', () => {
    for (const tool of tools) {
      const flagship = FLAGSHIP_TITLES[tool.slug];
      if (!flagship) continue;
      const title = buildToolSeoTitle(tool);
      expect(
        title === flagship || title === `${flagship} | GeoMap Suite`,
        tool.slug
      ).toBe(true);
    }
  });

  it('what-*-am-i-in tools have keyword-first flagship titles', () => {
    for (const slug of [
      'what-state-am-i-in',
      'what-country-am-i-in',
      'what-city-am-i-in',
      'what-zip-code-am-i-in',
    ]) {
      expect(FLAGSHIP_TITLES[slug]).toBeTruthy();
      expect(FLAGSHIP_TITLES[slug].length).toBeLessThanOrEqual(60);
    }
  });

  it('year appears only in dated-data tool titles', () => {
    const dated = new Set([
      'us-time-zone-map',
      'world-time-zone-map',
      'population-within-radius',
      'moon-phase-calendar',
    ]);
    for (const tool of tools) {
      const title = buildToolSeoTitle(tool);
      if (dated.has(tool.slug)) {
        expect(title, tool.slug).toContain('(2026)');
      } else {
        expect(title, tool.slug).not.toContain('2026');
      }
    }
  });

  it('every tool description is 120–160 chars, complete, no ellipsis', () => {
    for (const tool of tools) {
      const description = buildToolSeoDescription(tool);
      expect(description, tool.slug).not.toContain('…');
      expect(description.length, `${tool.slug}: ${description}`).toBeGreaterThanOrEqual(120);
      expect(description.length, `${tool.slug}: ${description}`).toBeLessThanOrEqual(160);
      expect(description.endsWith('.'), tool.slug).toBe(true);
    }
  });
});

describe('blank map titles and descriptions', () => {
  const maps = getAllBlankMaps();

  it('every blank-map title is <=60 chars with no brand suffix or ellipsis', () => {
    for (const map of maps) {
      const title = buildBlankMapSeoTitle(map);
      expect(title, map.slug).not.toContain('…');
      expect(title, map.slug).not.toContain('GeoMap Suite');
      expect(title.length, `${map.slug}: ${title}`).toBeLessThanOrEqual(60);
      expect(title, map.slug).toMatch(/^Blank .+ Map/);
    }
  });

  it('every blank-map description is <=155 complete chars with correct grammar', () => {
    for (const map of maps) {
      const description = buildBlankMapSeoDescription(map);
      expect(description, map.slug).not.toContain('…');
      expect(description.length, `${map.slug}: ${description}`).toBeLessThanOrEqual(155);
      expect(description.endsWith('.'), map.slug).toBe(true);
      expect(description, map.slug).not.toMatch(
        /map of (United States|United Kingdom|World|Netherlands|Czech Republic)\b/
      );
    }
  });

  it('Texas and World examples', () => {
    const texas = maps.find((m) => m.slug === 'texas')!;
    expect(buildBlankMapSeoTitle(texas)).toBe(
      'Blank Texas Map — Printable Counties (PDF/SVG/PNG)'
    );
    const world = maps.find((m) => m.slug === 'world')!;
    expect(buildBlankMapSeoDescription(world)).toContain('blank map of the World');
    const us = maps.find((m) => m.slug === 'united-states')!;
    expect(buildBlankMapSeoDescription(us)).toContain(
      'blank map of the United States'
    );
  });

  it('withDefiniteArticle only adds "the" where grammar needs it', () => {
    expect(withDefiniteArticle('United States')).toBe('the United States');
    expect(withDefiniteArticle('World')).toBe('the World');
    expect(withDefiniteArticle('Texas')).toBe('Texas');
    expect(withDefiniteArticle('Germany')).toBe('Germany');
  });
});

describe('state vs counties titles', () => {
  it('Texas state and counties titles are differentiated with count hooks', () => {
    expect(buildStateSeoTitle('Texas', 254)).toContain(
      'Texas Map: Counties, Cities & Facts (254 Counties)'
    );
    expect(buildCountiesSeoTitle('Texas', 254, true)).toContain(
      'All 254 Texas Counties: List, Map, Seats & FIPS'
    );
  });

  it('does not claim "All" when the county list is incomplete', () => {
    expect(buildCountiesSeoTitle('Texas', 254, false)).not.toMatch(/^All /);
  });

  it('every state pair is distinct and <=65 chars', () => {
    for (const state of getAllStates()) {
      const complete = state.counties.length >= state.countyCount;
      const stateTitle = buildStateSeoTitle(state.name, state.countyCount);
      const countiesTitle = buildCountiesSeoTitle(
        state.name,
        state.countyCount,
        complete
      );
      expect(stateTitle, state.slug).not.toBe(countiesTitle);
      expect(stateTitle.length, `${state.slug}: ${stateTitle}`).toBeLessThanOrEqual(65);
      expect(countiesTitle.length, `${state.slug}: ${countiesTitle}`).toBeLessThanOrEqual(65);
      expect(stateTitle).not.toContain('…');
      expect(countiesTitle).not.toContain('…');
    }
  });
});
