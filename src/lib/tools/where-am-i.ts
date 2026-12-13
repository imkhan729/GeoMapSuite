/**
 * Helpers for /tools/where-am-i/ — the combined location dashboard.
 * Distinct from the single-field what-city/state/country/zip tools:
 * one user-initiated lookup fills city, state/region, county, ZIP/postal
 * code, country, time zone, elevation, and coordinates together.
 * Geolocation is only ever requested from the click handler in the view;
 * nothing here runs on page load.
 */
import type { ReverseGeoResult } from '@/lib/providers/browser-geo';

export interface LatLngInput {
  lat: number;
  lng: number;
}

export function isValidLatLng(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

/** Parse "30.2672, -97.7431" style input. Null when invalid. */
export function parseLatLngInput(raw: string): LatLngInput | null {
  const parts = raw.trim().split(/[,\s]+/).filter(Boolean);
  if (parts.length !== 2) return null;
  const lat = Number(parts[0]);
  const lng = Number(parts[1]);
  return isValidLatLng(lat, lng) ? { lat, lng } : null;
}

export function formatCoords(lat: number, lng: number): string {
  const latText = `${Math.abs(lat).toFixed(5)}° ${lat >= 0 ? 'N' : 'S'}`;
  const lngText = `${Math.abs(lng).toFixed(5)}° ${lng >= 0 ? 'E' : 'W'}`;
  return `${latText}, ${lngText}`;
}

/**
 * Resolve the IANA time zone for coordinates via Open-Meteo (no key).
 * Returns null on any failure — unlike a browser-zone fallback, this
 * never presents the visitor's own zone as if it were the looked-up one.
 */
export async function resolveTimeZone(lat: number, lng: number): Promise<string | null> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lng.toFixed(4)}&timezone=auto&forecast_days=1&current=temperature_2m`;
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const json = await res.json();
    return typeof json.timezone === 'string' && json.timezone ? json.timezone : null;
  } catch {
    return null;
  }
}

/** Current local time in an IANA zone, e.g. "Tuesday, 2:45 PM". Null if zone invalid. */
export function localTimeInZone(ianaId: string, now: Date = new Date()): string | null {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: ianaId,
      weekday: 'long',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(now);
  } catch {
    return null;
  }
}

export interface DashboardField {
  label: string;
  value: string;
}

/**
 * Build the dashboard rows from whatever lookups succeeded. Missing
 * values read "Not available for this point" rather than being guessed —
 * e.g. open ocean has no city/ZIP, and Photon may omit a county.
 */
export function buildDashboardFields(input: {
  lat: number;
  lng: number;
  place: ReverseGeoResult | null;
  timeZone: string | null;
  elevationFeet: number | null;
  elevationMeters: number | null;
  now?: Date;
}): DashboardField[] {
  const { lat, lng, place, timeZone, elevationFeet, elevationMeters } = input;
  const missing = 'Not available for this point';
  const city = place?.city || place?.municipality || place?.district;
  const country =
    place?.countryEn && place?.country && place.countryEn !== place.country
      ? `${place.countryEn} (${place.country})`
      : place?.countryEn || place?.country;
  const localTime = timeZone ? localTimeInZone(timeZone, input.now) : null;
  const elevation =
    elevationFeet !== null && elevationMeters !== null
      ? `${Math.round(elevationFeet).toLocaleString('en-US')} ft (${Math.round(elevationMeters).toLocaleString('en-US')} m)`
      : null;

  return [
    { label: 'City / locality', value: city || missing },
    { label: 'State / region', value: place?.state || missing },
    { label: 'County / district', value: place?.county || place?.district || missing },
    { label: 'ZIP / postal code', value: place?.postcode || missing },
    { label: 'Country', value: country || missing },
    {
      label: 'Time zone',
      value: timeZone ? (localTime ? `${timeZone} — ${localTime} local` : timeZone) : missing,
    },
    { label: 'Elevation', value: elevation || missing },
    { label: 'Coordinates', value: `${lat.toFixed(5)}, ${lng.toFixed(5)} (${formatCoords(lat, lng)})` },
  ];
}
