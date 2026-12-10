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

export const CONSENT_STORAGE_KEY = 'gms-analytics-consent';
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

export function getStoredConsent(): ConsentChoice | null {
  try {
    const value = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    return value === 'granted' || value === 'denied' ? value : null;
  } catch {
    return null;
  }
}

export function storeConsent(choice: ConsentChoice): void {
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
  } catch {
    // Storage unavailable (private mode etc.) — consent still applies
    // for this page view via the gtag update below.
  }
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('consent', 'update', {
      // No ads run on this site, so ad consent stays denied either way.
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: choice,
    });
  }
}
