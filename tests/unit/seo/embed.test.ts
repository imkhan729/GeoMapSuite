import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildEmbedCode,
  parseBlankUsVariant,
  parseRadiusParams,
  EMBED_TOOLS,
  type EmbedToolSlug,
} from '@/lib/embed';

const root = path.resolve(__dirname, '../../..');
const htaccess = readFileSync(path.join(root, 'public/.htaccess'), 'utf8');
const sitemapSource = readFileSync(path.join(root, 'src/app/(site)/sitemap.ts'), 'utf8');
const embedLayout = readFileSync(path.join(root, 'src/app/(embed)/layout.tsx'), 'utf8');

const SLUGS = Object.keys(EMBED_TOOLS) as EmbedToolSlug[];

describe('embed copy-code snippet', () => {
  it.each(SLUGS)('%s: lazy iframe with title + attribution link outside iframe', (slug) => {
    const code = buildEmbedCode(slug);
    const [iframe, attribution] = code.split('\n');
    expect(iframe).toContain(`src="https://geomapsuite.com/embed/${slug}/"`);
    expect(iframe).toContain('title="');
    expect(iframe).toContain('loading="lazy"');
    expect(iframe).toContain('width="100%"');
    expect(iframe).toContain('height="480"');
    expect(attribution).toBe(
      `<p><a href="${EMBED_TOOLS[slug].toolUrl}">Free map tool by GeoMap Suite</a></p>`
    );
  });

  it('supports fixed sizes', () => {
    expect(buildEmbedCode('blank-us-map', '600x450')).toContain('width="600" height="450"');
    expect(buildEmbedCode('blank-us-map', '800x600')).toContain('width="800" height="600"');
    expect(buildEmbedCode('blank-us-map', 'responsive-tall')).toContain('height="600"');
  });

  it('forwards only whitelisted state params', () => {
    const code = buildEmbedCode(
      'radius-circle',
      'responsive',
      new URLSearchParams('lat=40.7128&lng=-74.0060&radius=10&unit=miles&utm_source=spam')
    );
    expect(code).toContain('lat=40.7128');
    expect(code).toContain('radius=10');
    expect(code).not.toContain('utm_source');
  });
});

describe('embed URL param parsing', () => {
  const fallback = { center: { lat: 39.8283, lng: -98.5795 }, radiusValue: '5', unit: 'miles' as const };

  it('parses valid radius params', () => {
    const parsed = parseRadiusParams(
      new URLSearchParams('lat=40.7128&lng=-74.006&radius=25&unit=kilometers'),
      fallback
    );
    expect(parsed.center).toEqual({ lat: 40.7128, lng: -74.006 });
    expect(parsed.radiusValue).toBe('25');
    expect(parsed.unit).toBe('kilometers');
  });

  it('ignores invalid radius params', () => {
    const parsed = parseRadiusParams(
      new URLSearchParams('lat=999&lng=abc&radius=-3&unit=parsecs'),
      fallback
    );
    expect(parsed).toEqual(fallback);
  });

  it('parses blank US variant with blank default', () => {
    expect(parseBlankUsVariant(new URLSearchParams('variant=labeled'))).toBe('labeled');
    expect(parseBlankUsVariant(new URLSearchParams('variant=colored'))).toBe('colored');
    expect(parseBlankUsVariant(new URLSearchParams('variant=cities'))).toBe('blank');
    expect(parseBlankUsVariant(new URLSearchParams())).toBe('blank');
  });
});

describe('embed serving rules', () => {
  it('exempts /embed/ from X-Frame-Options but keeps it elsewhere', () => {
    expect(htaccess).toContain('SetEnvIf Request_URI "^/embed/" IS_EMBED=1');
    expect(htaccess).toContain('Header always set X-Frame-Options "SAMEORIGIN" env=!IS_EMBED');
  });

  it('keeps embed routes out of the sitemap', () => {
    expect(sitemapSource).not.toContain('/embed/');
  });

  it('embed layout carries no analytics, ads or consent code', () => {
    expect(embedLayout).not.toContain('googletagmanager');
    expect(embedLayout).not.toContain('<AdsterraPopunder');
    expect(embedLayout).not.toContain('<ConsentBanner');
    expect(embedLayout).not.toContain('<Header');
    expect(embedLayout).not.toContain('<Footer');
    expect(embedLayout).toContain('index: false');
  });
});
