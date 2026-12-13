'use client';
import { trackLocationPermissionResult } from '@/lib/analytics';

import React, { useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Loader2, MapPin, Search, ShieldCheck } from 'lucide-react';
import { lookupElevation, reverseGeocodePoint, searchPlaces } from '@/lib/providers/browser-geo';
import type { ReverseGeoResult } from '@/lib/providers/browser-geo';
import {
  buildDashboardFields,
  isValidLatLng,
  parseLatLngInput,
  resolveTimeZone,
} from '@/lib/tools/where-am-i';

const MapLibreView = dynamic(
  () => import('@/components/map/MapLibreView').then((m) => m.MapLibreView),
  { ssr: false },
);

interface Dashboard {
  lat: number;
  lng: number;
  place: ReverseGeoResult | null;
  timeZone: string | null;
  elevationFeet: number | null;
  elevationMeters: number | null;
  source: string;
}

/**
 * /tools/where-am-i/ — combined location dashboard.
 *
 * Privacy contract (stated on the page, kept in code): the browser's
 * geolocation is requested ONLY when the visitor clicks "Find my
 * location" — never on page load (unlike the older single-field
 * location tools). Coordinates are sent to Photon (OpenStreetMap) for
 * reverse geocoding and to Open-Meteo for elevation/time zone so the
 * dashboard can be filled; the tool does not save them.
 */
export function WhereAmIView() {
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [coordsText, setCoordsText] = useState('');
  const [searchText, setSearchText] = useState('');

  const lookup = useCallback(async (lat: number, lng: number, source: string) => {
    setLoading(true);
    setError(null);
    const [place, elevation, timeZone] = await Promise.all([
      reverseGeocodePoint(lat, lng).catch(() => null),
      lookupElevation(lat, lng).catch(() => null),
      resolveTimeZone(lat, lng),
    ]);
    setDashboard({
      lat,
      lng,
      place,
      timeZone,
      elevationFeet: elevation?.elevationFeet ?? null,
      elevationMeters: elevation?.elevationMeters ?? null,
      source,
    });
    setLoading(false);
  }, []);

  const handleFindMyLocation = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setError('Geolocation is not supported by this browser. Enter coordinates or search for a place instead.');
      return;
    }
    setLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => { trackLocationPermissionResult('where-am-i', 'granted'); lookup(pos.coords.latitude, pos.coords.longitude, 'your device location'); },
      (err) => {
        trackLocationPermissionResult('where-am-i', err.code === 1 ? 'denied' : err.code === 3 ? 'timeout' : 'unavailable');
        setLoading(false);
        setError(
          err.code === 1
            ? 'Location permission was denied, so nothing was looked up. You can still enter coordinates or search for a place below.'
            : 'Your device could not determine a location. Enter coordinates or search for a place below.',
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  }, [lookup]);

  const handleManualCoords = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseLatLngInput(coordsText);
    if (!parsed) {
      setError('Enter coordinates as "latitude, longitude" — for example 30.2672, -97.7431 for Austin, TX.');
      return;
    }
    lookup(parsed.lat, parsed.lng, 'the coordinates you entered');
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchText.trim();
    if (!query) return;
    setLoading(true);
    setError(null);
    try {
      const results = await searchPlaces(query);
      if (results.length === 0) {
        setLoading(false);
        setError(`No place found for "${query}". Try a city and state, for example "Austin, TX".`);
        return;
      }
      await lookup(results[0].lat, results[0].lng, `the place you searched for (${results[0].displayName})`);
    } catch {
      setLoading(false);
      setError('Place search is temporarily unavailable. Enter coordinates instead.');
    }
  };

  const fields = dashboard
    ? buildDashboardFields({
        lat: dashboard.lat,
        lng: dashboard.lng,
        place: dashboard.place,
        timeZone: dashboard.timeZone,
        elevationFeet: dashboard.elevationFeet,
        elevationMeters: dashboard.elevationMeters,
      })
    : null;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#c7ded2] bg-[#f4f8f5] p-5 space-y-3">
        <p className="flex items-start gap-2 text-sm leading-relaxed text-[#1a1a18]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#2a6e4e]" />
          <span>
            <strong>Your location is only requested when you click the button below</strong> — never
            automatically when this page loads. If you allow it, your coordinates are sent to Photon
            (OpenStreetMap data) to identify the city, county, and ZIP code, and to Open-Meteo for
            elevation and time zone. This tool does not save your location. Prefer not to share it?
            Enter coordinates or search for a place instead — those work without any permission.
          </span>
        </p>
        <button
          type="button"
          onClick={handleFindMyLocation}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-[#2a6e4e] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#235c41] disabled:opacity-60"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
          Find my location
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <form onSubmit={handleManualCoords} className="space-y-2">
          <label htmlFor="whereami-coords" className="block text-sm font-semibold text-[#1a1a18]">
            Or enter latitude, longitude
          </label>
          <div className="flex gap-2">
            <input
              id="whereami-coords"
              type="text"
              inputMode="decimal"
              value={coordsText}
              onChange={(e) => setCoordsText(e.target.value)}
              placeholder="30.2672, -97.7431"
              className="w-full rounded-xl border border-[#e0ddd6] bg-white px-4 py-3 text-base text-[#1a1a18] focus:border-[#2a6e4e] focus:outline-none"
            />
            <button type="submit" disabled={loading} className="shrink-0 rounded-xl border border-[#2a6e4e] px-4 py-3 text-sm font-semibold text-[#235c41] hover:bg-[#f4f8f5] disabled:opacity-60">
              Look up
            </button>
          </div>
        </form>
        <form onSubmit={handleSearch} className="space-y-2">
          <label htmlFor="whereami-search" className="block text-sm font-semibold text-[#1a1a18]">
            Or search for a place
          </label>
          <div className="flex gap-2">
            <input
              id="whereami-search"
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Austin, TX"
              className="w-full rounded-xl border border-[#e0ddd6] bg-white px-4 py-3 text-base text-[#1a1a18] focus:border-[#2a6e4e] focus:outline-none"
            />
            <button type="submit" disabled={loading} className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#2a6e4e] px-4 py-3 text-sm font-semibold text-[#235c41] hover:bg-[#f4f8f5] disabled:opacity-60">
              <Search className="h-4 w-4" /> Search
            </button>
          </div>
        </form>
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}

      {dashboard && fields && (
        <section className="space-y-4" aria-live="polite">
          <h2 className="font-serif text-xl font-semibold text-[#1a1a18]">
            Location dashboard
            <span className="block text-sm font-sans font-normal text-[#737067]">
              Based on {dashboard.source}. Fields with no data for this point say so instead of guessing.
            </span>
          </h2>
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {fields.map((field) => (
              <div key={field.label} className="rounded-xl border border-[#e8e6e1] bg-[#fcfbf9] p-4">
                <dt className="text-[11px] font-bold uppercase tracking-wider text-[#737067]">{field.label}</dt>
                <dd className="mt-1 text-sm font-semibold text-[#1a1a18]">{field.value}</dd>
              </div>
            ))}
          </dl>
          {isValidLatLng(dashboard.lat, dashboard.lng) && (
            <MapLibreView
              center={[dashboard.lat, dashboard.lng]}
              zoom={11}
              markers={[{ id: 'where-am-i', lat: dashboard.lat, lng: dashboard.lng, title: 'Looked-up point' }]}
              height="360px"
              className="rounded-2xl border border-[#e8e6e1]"
            />
          )}
        </section>
      )}

      {!dashboard && !loading && (
        <p className="text-sm text-[#54524b]">
          Nothing has been looked up yet. Click “Find my location”, enter coordinates, or search for a
          place and the dashboard will show city, state/region, county, ZIP/postal code, country, time
          zone with local time, elevation, and coordinates in one place.
        </p>
      )}

      <p className="text-sm text-[#54524b]">
        Need just one answer? Use{' '}
        <Link href="/tools/what-city-am-i-in/" className="font-semibold text-[#2a6e4e] hover:underline">What City Am I In?</Link>,{' '}
        <Link href="/tools/what-state-am-i-in/" className="font-semibold text-[#2a6e4e] hover:underline">What State Am I In?</Link>,{' '}
        <Link href="/tools/what-zip-code-am-i-in/" className="font-semibold text-[#2a6e4e] hover:underline">What ZIP Code Am I In?</Link>, or{' '}
        <Link href="/tools/what-country-am-i-in/" className="font-semibold text-[#2a6e4e] hover:underline">What Country Am I In?</Link>
      </p>
    </div>
  );
}
