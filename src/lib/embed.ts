import type { RadiusUnit } from '@/lib/geo/radius-circle';

/**
 * Embeddable widget configuration (free-backlink asset, 2026-12-13).
 *
 * Embed routes live under /embed/<slug>/ in their own root layout with no
 * analytics, ads, consent banner, cookies or trackers (school-safe), and
 * are noindex + excluded from the sitemap. The copy-code snippet places a
 * crawlable attribution link OUTSIDE the iframe on the embedding page.
 */

export type EmbedToolSlug = 'visited-states-map' | 'radius-circle' | 'blank-us-map';

export interface EmbedToolConfig {
  slug: EmbedToolSlug;
  /** iframe title attribute + embed page title. */
  title: string;
  /** Canonical tool page the attribution link points to. */
  toolUrl: string;
  embedPath: string;
  /** Query params forwarded from the tool page URL into the embed code. */
  forwardParams: readonly string[];
}

export const EMBED_TOOLS: Record<EmbedToolSlug, EmbedToolConfig> = {
  'visited-states-map': {
    slug: 'visited-states-map',
    title: 'Visited States Map — GeoMap Suite',
    toolUrl: 'https://geomapsuite.com/tools/visited-states-map/',
    embedPath: '/embed/visited-states-map/',
    forwardParams: ['m', 'c', 't', 'labels'],
  },
  'radius-circle': {
    slug: 'radius-circle',
    title: 'Radius Circle Map — GeoMap Suite',
    toolUrl: 'https://geomapsuite.com/tools/radius-circle/',
    embedPath: '/embed/radius-circle/',
    forwardParams: ['lat', 'lng', 'radius', 'unit'],
  },
  'blank-us-map': {
    slug: 'blank-us-map',
    title: 'Blank US Map — GeoMap Suite',
    toolUrl: 'https://geomapsuite.com/maps/blank/united-states/',
    embedPath: '/embed/blank-us-map/',
    forwardParams: ['variant'],
  },
};

export type EmbedSizeId = 'responsive' | 'responsive-tall' | '600x450' | '800x600';

export const EMBED_SIZES: Record<
  EmbedSizeId,
  { label: string; width: string; height: number }
> = {
  responsive: { label: 'Responsive (100% × 480)', width: '100%', height: 480 },
  'responsive-tall': { label: 'Responsive tall (100% × 600)', width: '100%', height: 600 },
  '600x450': { label: 'Fixed 600 × 450', width: '600', height: 450 },
  '800x600': { label: 'Fixed 800 × 600', width: '800', height: 600 },
};

const SITE_ORIGIN = 'https://geomapsuite.com';

function escapeAttr(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

/**
 * Build the copy-paste snippet: lazy iframe + crawlable attribution link
 * outside the iframe. `params` carries tool state (share/radius/variant).
 */
export function buildEmbedCode(
  slug: EmbedToolSlug,
  size: EmbedSizeId = 'responsive',
  params?: URLSearchParams | Record<string, string>
): string {
  const tool = EMBED_TOOLS[slug];
  const dims = EMBED_SIZES[size];
  const query = new URLSearchParams();
  if (params) {
    const entries =
      params instanceof URLSearchParams ? params.entries() : Object.entries(params);
    for (const [key, value] of entries) {
      if (tool.forwardParams.includes(key) && value) query.set(key, value);
    }
  }
  const src = `${SITE_ORIGIN}${tool.embedPath}${query.toString() ? `?${query.toString()}` : ''}`;
  return [
    `<iframe src="${escapeAttr(src)}" title="${escapeAttr(tool.title)}" width="${dims.width}" height="${dims.height}" loading="lazy" style="border:0;max-width:100%" allowfullscreen></iframe>`,
    `<p><a href="${tool.toolUrl}">Free map tool by GeoMap Suite</a></p>`,
  ].join('\n');
}

export interface RadiusEmbedState {
  center: { lat: number; lng: number };
  radiusValue: string;
  unit: RadiusUnit;
}

const RADIUS_UNITS: readonly RadiusUnit[] = ['miles', 'kilometers', 'feet', 'meters'];

/** Parse ?lat=&lng=&radius=&unit= over defaults; invalid values are ignored. */
export function parseRadiusParams(
  params: URLSearchParams,
  fallback: RadiusEmbedState
): RadiusEmbedState {
  const lat = Number(params.get('lat'));
  const lng = Number(params.get('lng'));
  const radius = Number(params.get('radius'));
  const unit = params.get('unit') as RadiusUnit | null;
  return {
    center:
      params.has('lat') &&
      params.has('lng') &&
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      lat >= -90 &&
      lat <= 90 &&
      lng >= -180 &&
      lng <= 180
        ? { lat, lng }
        : fallback.center,
    radiusValue:
      params.has('radius') && Number.isFinite(radius) && radius > 0
        ? String(radius)
        : fallback.radiusValue,
    unit: unit && RADIUS_UNITS.includes(unit) ? unit : fallback.unit,
  };
}

export type BlankUsVariant = 'blank' | 'labeled' | 'colored';

export const BLANK_US_VARIANTS: Record<BlankUsVariant, { label: string; src: string }> = {
  blank: { label: 'Blank', src: '/maps/blank/united-states.svg' },
  labeled: { label: 'Labeled (answer key)', src: '/maps/blank/united-states-labeled.svg' },
  colored: { label: 'Colored', src: '/maps/blank/united-states-colored.svg' },
};

export function parseBlankUsVariant(params: URLSearchParams): BlankUsVariant {
  const variant = params.get('variant');
  return variant === 'labeled' || variant === 'colored' ? variant : 'blank';
}
