import { BlankMapEntry } from './types';
import { CONTINENTS_MAPS } from './data/continents-data';
import { US_STATES_PART_1 } from './data/us-states-data-1';
import { US_STATES_PART_2 } from './data/us-states-data-2';
import { COUNTRIES_PART_1 } from './data/countries-data-1';
import { COUNTRIES_PART_2 } from './data/countries-data-2';
import { US_STATE_PATHS, US_MAP_VIEW_BOX } from '@/lib/geo/us-state-paths';
import { STATE_CAPITAL_BY_CODE } from '@/data/states/state-capitals';

export * from './types';

const RAW_BLANK_MAP_REGISTRY: Record<string, BlankMapEntry> = {
  ...CONTINENTS_MAPS,
  ...US_STATES_PART_1,
  ...US_STATES_PART_2,
  ...COUNTRIES_PART_1,
  ...COUNTRIES_PART_2,
};

/**
 * Accuracy overrides (2026-12-13 audit):
 * - United States: the generated data file held 8 fake region blobs.
 *   Replace with real Census cartographic state paths (us-atlas /
 *   US Census Bureau geometry, Albers composite with Alaska/Hawaii
 *   insets not to scale) so the blank map, Color a Map, and exports
 *   all draw the same 50 states + DC.
 * - Germany / India: source files are a single national outline with
 *   no Bundesland / state boundaries and invented subdivision rows.
 *   Drop the fake subdivisions and say outline-only until real
 *   subdivision geometry is added.
 */
const usStates = US_STATE_PATHS.filter((s) => s.code !== 'PR');
/** State capitals keyed by postal code (50 states + DC = Washington). */
const CAPITAL_BY_CODE = new Map(Object.entries(STATE_CAPITAL_BY_CODE));
export const BLANK_MAP_REGISTRY: Record<string, BlankMapEntry> = {
  ...RAW_BLANK_MAP_REGISTRY,
  'united-states': {
    ...RAW_BLANK_MAP_REGISTRY['united-states'],
    viewBox: US_MAP_VIEW_BOX,
    aspectRatio: '8:5',
    adminUnitsName: 'States and Federal District',
    adminUnitsCount: 51,
    description:
      'Download a blank US map with all 50 states and Washington, DC as separate outlines in SVG, print-ready PDF, and PNG. Alaska and Hawaii are shown as insets, not to scale.',
    directAnswer:
      'This free printable blank United States map shows all 50 states and Washington, DC as separate outlines from US Census Bureau cartographic boundaries, with Alaska and Hawaii as insets. Download blank, labeled, or colored state versions — or the denser cities + counties version — in SVG, PDF, or PNG for classroom quizzes, election maps, and territory planning.',
    subdivisions: usStates.map((s) => ({
      name: s.name,
      code: s.code,
      capital: CAPITAL_BY_CODE.get(s.code),
      type: s.code === 'DC' ? 'Federal District' : 'State',
    })),
    svgPaths: usStates.map((s) => ({
      id: s.code.toLowerCase(),
      name: s.name,
      d: s.d,
      labelX: s.labelX,
      labelY: s.labelY,
    })),
  },
  germany: {
    ...RAW_BLANK_MAP_REGISTRY['germany'],
    description:
      'Download a free printable blank outline map of Germany in SVG, print-ready PDF, and PNG. This is the national outline only; Bundesland (federal state) boundaries are not included yet.',
    directAnswer:
      'This free printable blank Germany map is the national outline of Germany for labeling, coloring, and classroom use, in SVG, PDF, and PNG. It does not yet include the 16 Bundesland boundaries, so do not use it as a federal-state map.',
    subdivisions: [],
  },
  india: {
    ...RAW_BLANK_MAP_REGISTRY['india'],
    description:
      'Download a free printable blank outline map of India in SVG, print-ready PDF, and PNG. This is the national outline only; state and union territory boundaries are not included yet.',
    directAnswer:
      'This free printable blank India map outline shows the national boundary of India for labeling, coloring, and classroom use, in SVG, PDF, and PNG. It does not yet include state or union territory boundaries.',
    subdivisions: [],
  },
};

export function getAllBlankMaps(): BlankMapEntry[] {
  return Object.values(BLANK_MAP_REGISTRY);
}

// Common regional/country alias dictionary
const SLUG_ALIASES: Record<string, string> = {
  'us': 'united-states',
  'usa': 'united-states',
  'united-states-of-america': 'united-states',
  'uk': 'united-kingdom',
  'great-britain': 'united-kingdom',
  'britain': 'united-kingdom',
  'england': 'united-kingdom',
  'uae': 'united-arab-emirates',
  'south-korea': 'korea-south',
  'korea': 'korea-south',
  'north-korea': 'korea-north',
  'russia-federation': 'russia',
  'russian-federation': 'russia',
  'czechia': 'czech-republic',
  'drc': 'congo-democratic-republic',
  'dr-congo': 'congo-democratic-republic',
  'democratic-republic-of-the-congo': 'congo-democratic-republic',
  'dc': 'district-of-columbia',
  'washington-dc': 'district-of-columbia',
};

export function getBlankMapBySlug(slug: string): BlankMapEntry | undefined {
  if (!slug) return undefined;

  // 1. Direct key hit
  if (BLANK_MAP_REGISTRY[slug]) return BLANK_MAP_REGISTRY[slug];

  const clean = slug.toLowerCase().trim();
  if (BLANK_MAP_REGISTRY[clean]) return BLANK_MAP_REGISTRY[clean];

  // 2. Direct alias hit
  if (SLUG_ALIASES[clean] && BLANK_MAP_REGISTRY[SLUG_ALIASES[clean]]) {
    return BLANK_MAP_REGISTRY[SLUG_ALIASES[clean]];
  }

  // 3. Normalization: strip common SEO prefixes and suffixes
  const normalized = clean
    .replace(/^(printable-blank-map-of-|printable-map-of-|blank-map-of-|printable-blank-|printable-|blank-map-|blank-)/, '')
    .replace(/(-blank-map|-outline-map|-vector-map|-printable-map|-map|-outline)$/, '');

  if (BLANK_MAP_REGISTRY[normalized]) return BLANK_MAP_REGISTRY[normalized];
  if (SLUG_ALIASES[normalized] && BLANK_MAP_REGISTRY[SLUG_ALIASES[normalized]]) {
    return BLANK_MAP_REGISTRY[SLUG_ALIASES[normalized]];
  }

  // 4. Fallback search by exact name match or sanitized name
  return Object.values(BLANK_MAP_REGISTRY).find((m) => {
    const mNameKebab = m.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    return (
      m.slug.toLowerCase() === normalized ||
      mNameKebab === normalized ||
      m.name.toLowerCase() === clean
    );
  });
}

export function getBlankMapsByCategory(category: BlankMapEntry['category']): BlankMapEntry[] {
  return getAllBlankMaps().filter((m) => m.category === category);
}

export function getPopularBlankMaps(): BlankMapEntry[] {
  return getAllBlankMaps().filter((m) => m.featured);
}

export function searchBlankMaps(query: string, category?: string): BlankMapEntry[] {
  const q = query.toLowerCase().trim();
  return getAllBlankMaps().filter((item) => {
    const matchesCat = !category || category === 'all' || item.category === category;
    if (!matchesCat) return false;
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.title.toLowerCase().includes(q) ||
      item.slug.toLowerCase().includes(q) ||
      item.region.toLowerCase().includes(q) ||
      item.keywords.some((k) => k.toLowerCase().includes(q))
    );
  });
}
