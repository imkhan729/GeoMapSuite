/**
 * Adsterra configuration for geomapsuite.com.
 *
 * Site approved in Adsterra (Website ID 6268081, adult ads off).
 * Unit codes below were verified character-for-character in the
 * Adsterra GET CODE dialogs on 2026-12-10. Do not edit keys by hand —
 * re-copy from the dashboard if a unit is ever recreated.
 *
 * Placement guardrails (revenue with trust intact):
 * - No Social Bar, no Smartlink.
 * - Popunder only on article pages (/blog/, /learn/, /guides/),
 *   consent-gated, capped at 1 injection per 24 hours.
 * - Display units never above the tool, never in print output,
 *   never inside the sticky download bar.
 * - Nothing loads before the visitor accepts analytics + advertising
 *   consent (see ConsentBanner / lib/analytics).
 */

export const ADSTERRA_UNITS = {
  native: {
    unitId: 32774861,
    scriptUrl:
      'https://bauval.org/21/6530ad5b840f62e9354edd98c3d2e283',
    containerId: 'container-6530ad5b840f62e9354edd98c3d2e283',
  },
  banner300x250: {
    unitId: 32774862,
    key: 'a48466c8577054697a5cb09b02007980',
    width: 300,
    height: 250,
    scriptUrl:
      'https://bauval.org/22/a48466c8577054697a5cb09b02007980',
  },
  banner320x50: {
    unitId: 32774863,
    key: 'b238e6b51c9517843a81b8682c3bbfde',
    width: 320,
    height: 50,
    scriptUrl:
      'https://bauval.org/22/b238e6b51c9517843a81b8682c3bbfde',
  },
  banner728x90: {
    unitId: 32774864,
    key: '92585535197db4abb77e02a2909a59ef',
    width: 728,
    height: 90,
    scriptUrl:
      'https://bauval.org/22/92585535197db4abb77e02a2909a59ef',
  },
  popunder: {
    unitId: 32774860,
    scriptUrl:
      'https://abscloud.org/1/ee184a18e680e7fdab4b02b40548a701',
  },
} as const;

export type BannerUnit =
  | typeof ADSTERRA_UNITS.banner300x250
  | typeof ADSTERRA_UNITS.banner320x50
  | typeof ADSTERRA_UNITS.banner728x90;

/** Collapse a slot if no creative rendered within this window. */
export const AD_COLLAPSE_TIMEOUT_MS = 8000;

/** Popunder frequency cap: at most one injection per 24 hours. */
export const POPUNDER_CAP_MS = 24 * 60 * 60 * 1000;
export const POPUNDER_STORAGE_KEY = 'gms-popunder-last-injected';

/**
 * Banner tags read a global `atOptions`, so each banner is isolated in
 * its own same-origin iframe document (srcdoc). This is the exact tag
 * Adsterra issued, wrapped in a minimal HTML document.
 */
export function bannerSrcDoc(unit: BannerUnit): string {
  return [
    '<!doctype html><html><head><meta charset="utf-8">',
    '<style>html,body{margin:0;padding:0;overflow:hidden;background:transparent}</style>',
    '</head><body>',
    '<script type="text/javascript">',
    `atOptions = {'key':'${unit.key}','format':'iframe','height':${unit.height},'width':${unit.width},'params':{}};`,
    '</script>',
    `<script type="text/javascript" src="${unit.scriptUrl}"></script>`,
    '</body></html>',
  ].join('');
}

/** Responsive leaderboard: 728x90 on desktop, 320x50 on mobile. */
export function responsiveBannerUnit(viewportWidth: number): BannerUnit {
  return viewportWidth >= 768
    ? ADSTERRA_UNITS.banner728x90
    : ADSTERRA_UNITS.banner320x50;
}

const POPUNDER_PREFIXES = ['/blog/', '/learn/', '/guides/'] as const;

/**
 * Popunder runs only on article pages — never on tools, blank maps,
 * worksheets, homepage, states, or hub/index pages.
 */
export function isPopunderEligiblePath(pathname: string): boolean {
  return POPUNDER_PREFIXES.some(
    (prefix) => pathname.startsWith(prefix) && pathname.length > prefix.length,
  );
}

export function shouldInjectPopunder(
  pathname: string,
  lastInjectedAt: number | null,
  now: number,
): boolean {
  if (!isPopunderEligiblePath(pathname)) return false;
  if (lastInjectedAt === null || !Number.isFinite(lastInjectedAt)) return true;
  return now - lastInjectedAt >= POPUNDER_CAP_MS;
}
