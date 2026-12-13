/**
 * GA4 event helpers.
 *
 * Privacy contract: only aggregated, non-identifying parameters are sent —
 * a tool slug, a download type, or an export format. NEVER pass coordinates,
 * addresses, place names, file names, or any other user input here.
 * Events are no-ops until the user grants analytics consent (Consent Mode
 * default is denied; see ConsentBanner and the inline script in layout.tsx),
 * and no-ops entirely if gtag failed to load.
 */

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export const CONSENT_STORAGE_KEY = 'gms-consent-v2';
/** Pre-advertising consent key (analytics-only wording). */
export const LEGACY_CONSENT_STORAGE_KEY = 'gms-analytics-consent';
export const CONSENT_CHANGED_EVENT = 'gms:consent-changed';
export type ConsentChoice = 'granted' | 'denied';

function track(eventName: string, params: Record<string, string>): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', eventName, params);
}

/** A tool was actually used (e.g. a calculation ran). Slug only. */
export function trackToolUse(toolSlug: string): void {
  track('tool_use', { tool_slug: toolSlug });
}

/** A file was downloaded, e.g. trackDownload('blank_map_svg'). Type only. */
export function trackDownload(downloadType: string): void {
  track('file_download', { download_type: downloadType });
}

/** Data was exported, e.g. trackExport('kml') / trackExport('geojson'). */
export function trackExport(format: string): void {
  track('data_export', { export_format: format });
}

/**
 * Blueprint-wave events (Part 3). Same privacy contract as above: slug-like
 * identifiers and fixed enum values only — NEVER coordinates, ZIP codes,
 * addresses, place names, or free-text user input. As a belt-and-braces
 * guard, every parameter is checked against a slug pattern; anything that
 * does not look like a slug (spaces, punctuation, an address typed into the
 * wrong argument) is replaced with 'invalid' instead of being sent.
 * Consent gating is inherited from gtag Consent Mode (denied by default),
 * exactly like the helpers above.
 */
const SLUG_LIKE = /^[a-z0-9][a-z0-9_-]{0,63}$/i;

function safeParam(value: string): string {
  return SLUG_LIKE.test(value) ? value : 'invalid';
}

export type ToolErrorType =
  | 'validation'
  | 'geolocation_denied'
  | 'geolocation_unavailable'
  | 'network'
  | 'parse'
  | 'unknown';

export type LocationPermissionResult =
  | 'granted'
  | 'denied'
  | 'unavailable'
  | 'timeout';

export type QuizScoreBand = '0-49' | '50-74' | '75-89' | '90-100';

/** A tool page mounted / a tool session started. Slug only. */
export function trackToolStart(toolSlug: string): void {
  track('tool_start', { tool_slug: safeParam(toolSlug) });
}

/** A tool produced a result. Optional result type, e.g. 'route', 'area'. */
export function trackToolSuccess(toolSlug: string, resultType?: string): void {
  track('tool_success', {
    tool_slug: safeParam(toolSlug),
    ...(resultType ? { result_type: safeParam(resultType) } : {}),
  });
}

/** A tool hit an error. Error category only — never the error message. */
export function trackToolError(toolSlug: string, errorType: ToolErrorType): void {
  track('tool_error', {
    tool_slug: safeParam(toolSlug),
    error_type: errorType,
  });
}

/**
 * Outcome of a browser geolocation permission request. Result only —
 * the coordinates themselves must never be sent.
 */
export function trackLocationPermissionResult(
  toolSlug: string,
  result: LocationPermissionResult,
): void {
  track('location_permission_result', {
    tool_slug: safeParam(toolSlug),
    permission_result: result,
  });
}

/** A quiz was completed. Optional coarse score band, never raw answers. */
export function trackQuizComplete(quizSlug: string, scoreBand?: QuizScoreBand): void {
  track('quiz_complete', {
    quiz_slug: safeParam(quizSlug),
    ...(scoreBand ? { score_band: scoreBand } : {}),
  });
}

/** A related-guide link on a tool page was clicked. Slugs only. */
export function trackRelatedGuideClick(toolSlug: string, guideSlug: string): void {
  track('related_guide_click', {
    tool_slug: safeParam(toolSlug),
    guide_slug: safeParam(guideSlug),
  });
}

/** A calculator mode/tab was selected, e.g. mode 'driving' / 'straight_line'. */
export function trackCalculatorModeSelect(toolSlug: string, mode: string): void {
  track('calculator_mode_select', {
    tool_slug: safeParam(toolSlug),
    calculator_mode: safeParam(mode),
  });
}

export function getStoredConsent(): ConsentChoice | null {
  try {
    const value = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (value === 'granted' || value === 'denied') return value;
    // Migration: a legacy "denied" stays denied. A legacy "granted" was
    // analytics-only consent, so it does NOT carry over to advertising —
    // those visitors are asked once more with the updated wording.
    if (window.localStorage.getItem(LEGACY_CONSENT_STORAGE_KEY) === 'denied') {
      return 'denied';
    }
    return null;
  } catch {
    return null;
  }
}

export function storeConsent(choice: ConsentChoice): void {
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
    window.localStorage.removeItem(LEGACY_CONSENT_STORAGE_KEY);
  } catch {
    // Storage unavailable (private mode etc.) — consent still applies
    // for this page view via the gtag update below.
  }
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('consent', 'update', {
      ad_storage: choice,
      ad_user_data: choice,
      ad_personalization: choice,
      analytics_storage: choice,
    });
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent<ConsentChoice>(CONSENT_CHANGED_EVENT, { detail: choice }),
    );
  }
}
