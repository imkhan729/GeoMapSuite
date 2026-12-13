import React from 'react';
import { ShieldCheck } from 'lucide-react';

/**
 * Shared click-to-locate privacy disclosure (CORE-LOC-001).
 * Location tools must request geolocation only from an explicit button
 * click — never on page load — and say so next to that button.
 *
 * `lookup` = the coordinates are sent to a geocoding/elevation service
 * after the click. Without it, coordinates stay in the browser (map
 * tiles for the shown area still load from the tile provider).
 */
export function LocationPrivacyNote({ lookup = true }: { lookup?: boolean }) {
  return (
    <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-relaxed text-stone-500">
      <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2a6e4e]" aria-hidden="true" />
      <span>
        Your location is requested <strong className="font-semibold text-stone-700">only when you tap the
        location button</strong> — never automatically when this page loads.{' '}
        {lookup
          ? 'After you tap, the coordinates are sent to the lookup service (Photon/OpenStreetMap, or Open-Meteo for elevation) to find the matching place; GeoMap Suite does not store them.'
          : 'Your coordinates stay in your browser; GeoMap Suite does not store them.'}{' '}
        Prefer not to share? Search for a place or click the map instead.
      </span>
    </p>
  );
}
