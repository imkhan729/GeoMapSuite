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

describe('backlink intent-alias redirects', () => {
  // Parse every RedirectMatch rule in file order and simulate Apache
  // mod_alias first-match behaviour against the actual regexes.
  const rules = htaccess
    .split('\n')
    .filter((line) => line.startsWith('RedirectMatch 301 '))
    .map((line) => {
      const [, , pattern, target] = line.split(' ');
      return { pattern, target, regex: new RegExp(pattern) };
    });

  const resolve = (urlPath: string): string | null => {
    for (const rule of rules) {
      const match = urlPath.match(rule.regex);
      if (match) {
        return rule.target.replace(/\$(\d)/g, (_, n) => match[Number(n)] ?? '');
      }
    }
    return null;
  };

  const ALIASES: ReadonlyArray<readonly [string, string]> = [
    ['/maps/mediterranean/', '/maps/mediterranean-sea/'],
    ['/tools/what-is-my-zip-code/', '/tools/what-zip-code-am-i-in/'],
    ['/what-is-my-zip-code/', '/tools/what-zip-code-am-i-in/'],
    ['/tools/zip-code-finder/', '/tools/what-zip-code-am-i-in/'],
    ['/zip-code-map/', '/tools/zip-code-map/'],
    ['/what-county-am-i-in/', '/tools/what-county-am-i-in/'],
    ['/where-am-i/', '/tools/where-am-i/'],
    ['/tools/halfway-point/', '/tools/midpoint-calculator/'],
    ['/halfway-point/', '/tools/midpoint-calculator/'],
    ['/miles-to-minutes/', '/tools/miles-to-minutes/'],
    ['/us-map-maker/', '/tools/us-map-maker/'],
    ['/visited-states-map/', '/tools/visited-states-map/'],
    ['/radius-map/', '/tools/map-radius/'],
    ['/tools/radius-map/', '/tools/map-radius/'],
    ['/distance-calculator/', '/tools/distance-between-places/'],
    ['/tools/distance-calculator/', '/tools/distance-between-places/'],
    ['/elevation/', '/tools/what-is-my-elevation/'],
    ['/time-zone-map/', '/tools/us-time-zone-map/'],
    ['/caribbean-map/', '/maps/caribbean/'],
    ['/pennsylvania-county-map/', '/states/pennsylvania/counties/'],
    ['/tools/state-capitals-quiz/', '/tools/us-state-capitals-quiz/'],
    ['/tools/us-states-quiz/', '/tools/us-states-map-quiz/'],
    ['/worksheets/', '/maps/blank/'],
  ];

  it('has exactly 23 intent-alias rules', () => {
    expect(ALIASES).toHaveLength(23);
    for (const [source] of ALIASES) {
      const escaped = source.replace(/\//g, '\\/');
      expect(htaccess).toMatch(new RegExp(`^RedirectMatch 301 \\^${escaped}\\?\\$ `, 'm'));
    }
  });

  it.each(ALIASES)('301s %s -> %s (with and without trailing slash)', (source, target) => {
    expect(resolve(source)).toBe(target);
    expect(resolve(source.replace(/\/$/, ''))).toBe(target);
  });

  it.each(ALIASES)('target of %s is final: no chain, no homepage redirect', (_source, target) => {
    expect(target).not.toBe('/');
    expect(resolve(target)).toBeNull();
  });

  it('places /maps/mediterranean/ before the /maps/<slug>/ shorthand rule', () => {
    const aliasIndex = htaccess.indexOf('RedirectMatch 301 ^/maps/mediterranean/?$');
    const shorthandIndex = htaccess.indexOf('RedirectMatch 301 ^/maps/(?!');
    expect(aliasIndex).toBeGreaterThan(-1);
    expect(shorthandIndex).toBeGreaterThan(aliasIndex);
  });

  it('does not catch real routes near the aliases', () => {
    expect(resolve('/maps/caribbean/')).toBeNull();
    expect(resolve('/maps/mediterranean-sea/')).toBeNull();
    expect(resolve('/worksheets/europe-map/')).toBeNull();
    expect(resolve('/tools/where-am-i/')).toBeNull();
    expect(resolve('/maps/germany/')).toBe('/maps/blank/germany/');
  });
});
