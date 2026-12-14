import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { sanitizePageLocation } from '@/lib/analytics';
import { rankSearchItems, type SearchItem } from '@/lib/search/rank';
import { resolveToolView, TOOL_VIEW_KEYS } from '@/features/tools/tool-view-resolver';
import { getAllTools } from '@/lib/tools/registry';
import { getToolContent } from '@/data/tools/content-registry';

const root = path.resolve(__dirname, '../../..');

describe('sanitizePageLocation', () => {
  it('drops tool state (coordinates, ZIP) from the reported URL', () => {
    expect(sanitizePageLocation('https://geomapsuite.com/tools/radius-circle/?lat=40.71280&lng=-74.00600&radius=5&unit=mi')).toBe(
      'https://geomapsuite.com/tools/radius-circle/',
    );
    expect(sanitizePageLocation('https://geomapsuite.com/tools/zip-code-map/?zip=10001#map')).toBe(
      'https://geomapsuite.com/tools/zip-code-map/',
    );
  });

  it('keeps campaign tags only', () => {
    expect(sanitizePageLocation('https://geomapsuite.com/?utm_source=news&lat=1&utm_medium=email')).toBe(
      'https://geomapsuite.com/?utm_source=news&utm_medium=email',
    );
  });

  it('returns an empty string for invalid input', () => {
    expect(sanitizePageLocation('not a url')).toBe('');
  });
});

describe('rankSearchItems', () => {
  const items: SearchItem[] = [
    { kind: 'tool', title: 'Map Area Calculator', subtitle: 'Draw a polygon', href: '/a/', keywords: ['acreage'] },
    { kind: 'tool', title: 'Map Radius Tool', subtitle: 'Circle around an address', href: '/b/', keywords: ['radius map'] },
    { kind: 'map', title: 'Texas blank map', subtitle: 'Printable outline', href: '/c/', keywords: ['texas'] },
  ];

  it('ranks title-prefix matches first and requires every word', () => {
    expect(rankSearchItems(items, 'radius').map((i) => i.href)).toEqual(['/b/']);
    expect(rankSearchItems(items, 'map').map((i) => i.href)[0]).toBe('/a/');
    expect(rankSearchItems(items, 'map acreage').map((i) => i.href)).toEqual(['/a/']);
    expect(rankSearchItems(items, 'zzz')).toEqual([]);
  });

  it('shows tools only for an empty query', () => {
    expect(rankSearchItems(items, '  ').every((i) => i.kind === 'tool')).toBe(true);
  });

  it('treats regex characters in the query literally', () => {
    expect(() => rankSearchItems(items, 'map (')).not.toThrow();
  });
});

describe('tool view code splitting', () => {
  it('maps every published tool page to a lazily loaded view', () => {
    const loader = readFileSync(path.join(root, 'src/features/tools/ToolViewLoader.tsx'), 'utf8');
    for (const tool of getAllTools().filter((t) => getToolContent(t.slug) !== null)) {
      const resolved = resolveToolView(tool.slug);
      if (resolved.view === 'server:KmlToolsHubView') continue;
      expect(TOOL_VIEW_KEYS).toContain(resolved.view);
      expect(loader).toContain(`  ${resolved.view}: dynamic(`);
    }
  });

  it('keeps tool views out of the server page bundle', () => {
    const page = readFileSync(path.join(root, 'src/app/(site)/tools/[slug]/page.tsx'), 'utf8');
    expect(page).not.toMatch(/from '@\/features\/tools\/(?!ToolViewLoader|tool-view-resolver|gis\/KmlToolsHubView)/);
  });
});
