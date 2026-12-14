import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(__dirname, '..', '..', '..');
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');

describe('homepage hero chips', () => {
  const page = read('src/app/(site)/page.tsx');

  it('points "Print a blank US map" at the canonical blank US map route', () => {
    expect(page).toContain(
      "{ label: 'Print a blank US map', href: '/maps/blank/united-states/' }"
    );
  });

  it('has no legacy /blank-maps/ hrefs on the homepage or home components', () => {
    const sources = [
      page,
      read('src/components/home/HeroSearch.tsx'),
      read('src/components/home/HeroMapDemo.tsx'),
      read('src/components/home/HomeToolDirectory.tsx'),
      read('src/components/home/RecentTools.tsx'),
    ];
    for (const src of sources) {
      expect(src).not.toMatch(/href[=:{]\s*['"`]\/blank-maps\//);
    }
  });

  it('every static hero chip href is a canonical trailing-slash route', () => {
    const chips = [...page.matchAll(/\{ label: '[^']+', href: '([^']+)' \}/g)].map(
      (m) => m[1]
    );
    expect(chips.length).toBeGreaterThanOrEqual(5);
    for (const href of chips) {
      expect(href.startsWith('/')).toBe(true);
      expect(href.endsWith('/')).toBe(true);
      expect(href).not.toContain('/blank-maps/');
    }
  });
});

describe('ZIP tool empty state', () => {
  it('dispatches what-zip-code-am-i-in to the zip LocationIdentityView', () => {
    const toolPage = read('src/app/(site)/tools/[slug]/page.tsx');
    expect(toolPage).toContain("case 'what-zip-code-am-i-in':");
    expect(toolPage).toContain('<LocationIdentityView type="zip" />');
  });

  it('labels the empty-state example card as not your location, with no dash hierarchy', () => {
    const view = read('src/features/tools/location/LocationIdentityView.tsx');
    expect(view).toContain('Example — not your location');
    // Hierarchy breakdown renders only with a real result.
    expect(view).toMatch(/\{addressData && \([\s\S]*?Administrative Hierarchy/);
    expect(view).not.toContain('YOUR ZIP CODE');
  });
});
