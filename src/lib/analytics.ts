/**
 * GA4 event helpers.
 *
 * Privacy contract: only aggregated, non-identifying parameters are sent —
 * a tool slug, a download type, or an export format. NEVER pass coordinates,
 * addresses, place names, file names, or any other user input here.
 * GA4 loads directly in layout.tsx (no consent banner/gate); events are
 * no-ops if gtag failed to load.
 */

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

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
 * Same no-op-if-gtag-missing behaviour as the helpers above.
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

/** Query parameters that are safe to keep on page views (campaign tags only). */
const SAFE_QUERY_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid'];

/**
 * Page URL as reported to GA4. Tools keep their state in the query string
 * (?lat=…&lng=…, ?zip=…, shared map state), so everything except campaign
 * tags is dropped — coordinates and ZIP codes never reach analytics. The
 * hash is dropped too.
 */
export function sanitizePageLocation(href: string): string {
  try {
    const url = new URL(href);
    const kept = new URLSearchParams();
    for (const key of SAFE_QUERY_PARAMS) {
      const value = url.searchParams.get(key);
      if (value) kept.set(key, value);
    }
    const query = kept.toString();
    return `${url.origin}${url.pathname}${query ? `?${query}` : ''}`;
  } catch {
    return '';
  }
}
