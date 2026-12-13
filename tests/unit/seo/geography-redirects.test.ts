import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = path.resolve(__dirname, '../../..');
const htaccess = readFileSync(path.join(root, 'public/.htaccess'), 'utf8');
const sitemapSource = readFileSync(path.join(root, 'src/app/(site)/sitemap.ts'), 'utf8');

const GEOGRAPHY_SLUGS = [
  'equator',
  'prime-meridian',
  'tropic-of-cancer',
  'tropic-of-capricorn',
  'arctic-circle',
  'antarctic-circle',
  'international-date-line',
] as const;

describe('geography orphan redirects', () => {
  it.each(GEOGRAPHY_SLUGS)('301s /geography/%s/ to the canonical tool page', (slug) => {
    const rule = `RedirectMatch 301 ^/geography/${slug}/?$ /tools/${slug}/`;
    expect(htaccess).toContain(rule);
  });

  it('has exactly 7 geography redirect rules', () => {
    const matches = htaccess.match(/^RedirectMatch 301 \^\/geography\//gm) ?? [];
    expect(matches).toHaveLength(7);
  });

  it('keeps geography routes out of the sitemap', () => {
    expect(sitemapSource).not.toContain('/geography/');
    expect(sitemapSource).not.toContain('GEOGRAPHY_LINES');
  });

  it('has no built geography route directory', () => {
    expect(existsSync(path.join(root, 'src/app/geography'))).toBe(false);
  });
});

describe('/maps/<slug>/ shorthand redirect', () => {
  // Extract the shorthand rule's regex and test it directly: the region
  // reference pages are real routes under /maps/ and must NOT be caught
  // (they previously 301'd to /maps/blank/<slug>/, which 404s).
  const ruleLine = htaccess
    .split('\n')
    .find((line) => line.startsWith('RedirectMatch 301 ^/maps/(?!'));
  const pattern = ruleLine?.match(/^RedirectMatch 301 (\S+) /)?.[1];
  const regex = new RegExp(pattern ?? '^$');

  it.each(['/maps/caribbean/', '/maps/caribbean', '/maps/mediterranean-sea/', '/maps/blank/', '/maps/blank/texas/'])(
    'does not redirect real route %s',
    (urlPath) => {
      expect(regex.test(urlPath)).toBe(false);
    },
  );

  it.each(['/maps/germany/', '/maps/world', '/maps/texas/'])(
    'still redirects blank-map shorthand %s',
    (urlPath) => {
      expect(regex.test(urlPath)).toBe(true);
    },
  );
});
