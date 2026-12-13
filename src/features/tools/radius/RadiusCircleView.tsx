'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Search, MapPin, Loader2, Download } from 'lucide-react';
import { TrustStrip } from '@/components/tools/TrustStrip';
import { generateGeodesicCircle, exportToGeoJSON, exportToKML, downloadFile } from '@/lib/geo';
import { searchPlaces } from '@/lib/providers/browser-geo';
import {
  RadiusUnit,
  RADIUS_PRESETS,
  radiusToMeters,
  calculateRadiusCircleStats,
} from '@/lib/geo/radius-circle';
import { parseRadiusParams } from '@/lib/embed';

const MapLibreView = dynamic(
  () => import('@/components/map/MapLibreView').then((m) => m.MapLibreView),
  { ssr: false }
);

const UNIT_LABELS: Record<RadiusUnit, string> = {
  miles: 'Miles (mi)',
  kilometers: 'Kilometers (km)',
  feet: 'Feet (ft)',
  meters: 'Meters (m)',
};

function formatNumber(value: number, digits: number = 2): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function RadiusCircleView({ embed = false }: { embed?: boolean }) {
  const [center, setCenter] = useState<{ lat: number; lng: number }>({ lat: 39.8283, lng: -98.5795 });
  const [radiusValue, setRadiusValue] = useState('5');
  const [unit, setUnit] = useState<RadiusUnit>('miles');
  const [searchQuery, setSearchQuery] = useState('');
  const [latInput, setLatInput] = useState('');
  const [lngInput, setLngInput] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // State via URL params (?lat=&lng=&radius=&unit=) so embeds and shared
  // links open configured; changes sync back into the URL (no analytics).
  const syncArmed = useRef(false);
  const syncRuns = useRef(0);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (['lat', 'lng', 'radius', 'unit'].some((k) => params.has(k))) {
      const parsed = parseRadiusParams(params, {
        center: { lat: 39.8283, lng: -98.5795 },
        radiusValue: '5',
        unit: 'miles',
      });
      setCenter(parsed.center);
      setRadiusValue(parsed.radiusValue);
      setUnit(parsed.unit);
    }
    syncArmed.current = true;
  }, []);

  useEffect(() => {
    if (!syncArmed.current) return;
    syncRuns.current += 1;
    if (syncRuns.current === 1) return; // mount run: don't rewrite the URL yet
    const params = new URLSearchParams(window.location.search);
    params.set('lat', center.lat.toFixed(5));
    params.set('lng', center.lng.toFixed(5));
    params.set('radius', radiusValue);
    params.set('unit', unit);
    window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
  }, [center, radiusValue, unit]);

  const radiusMeters = radiusToMeters(Number(radiusValue), unit);
  const stats = useMemo(() => calculateRadiusCircleStats(radiusMeters), [radiusMeters]);
  const circle = useMemo(
    () => (radiusMeters > 0 ? generateGeodesicCircle(center, radiusMeters, 96) : []),
    [center, radiusMeters]
  );
  const mapZoom = radiusMeters <= 2000 ? 13 : radiusMeters <= 20000 ? 10 : radiusMeters <= 160000 ? 7 : 5;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    setError(null);
    try {
      const results = await searchPlaces(searchQuery);
      if (results.length > 0) {
        setCenter({ lat: results[0].lat, lng: results[0].lng });
      } else {
        setError(`No place found for "${searchQuery.trim()}". Try a city, address, or enter coordinates.`);
      }
    } catch {
      setError('Place search is temporarily unavailable. Click the map or enter coordinates instead.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleManualCoords = () => {
    const lat = Number(latInput.trim());
    const lng = Number(lngInput.trim());
    if (
      latInput.trim() === '' ||
      lngInput.trim() === '' ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      setError('Enter a valid latitude (-90 to 90) and longitude (-180 to 180).');
      return;
    }
    setError(null);
    setCenter({ lat, lng });
  };

  const handleUseLocation = () => {
    if (!('geolocation' in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setCenter({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setError('Location permission was denied. Search, click the map, or enter coordinates instead.'),
      { timeout: 8000 }
    );
  };

  const exportGeometry = () => [
    {
      type: 'Polygon' as const,
      coordinates: [circle],
      properties: {
        name: `Radius circle: ${radiusValue} ${unit}`,
        description: `Center ${center.lat.toFixed(5)}, ${center.lng.toFixed(5)}; radius ${radiusValue} ${unit}; area ${formatNumber(stats.areaSqMiles)} sq mi (${formatNumber(stats.areaAcres, 0)} acres)`,
      },
    },
  ];

  if (embed) {
    return (
      <div className="space-y-2 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-base font-extrabold text-stone-900">Radius Circle Map</h1>
          <span className="ml-auto flex items-center gap-1.5">
            <label htmlFor="embed-radius-value" className="text-[11px] font-semibold text-stone-600">
              Radius
            </label>
            <input
              id="embed-radius-value"
              type="number"
              min="0"
              step="any"
              value={radiusValue}
              onChange={(e) => setRadiusValue(e.target.value)}
              className="w-20 rounded-lg border border-stone-200 px-2 py-1 text-xs text-stone-900 focus:border-[#2a6e4e] focus:outline-none"
            />
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value as RadiusUnit)}
              aria-label="Radius unit"
              className="rounded-lg border border-stone-200 bg-white px-1.5 py-1 text-xs text-stone-900 focus:border-[#2a6e4e] focus:outline-none"
            >
              {(Object.keys(UNIT_LABELS) as RadiusUnit[]).map((u) => (
                <option key={u} value={u}>
                  {UNIT_LABELS[u]}
                </option>
              ))}
            </select>
          </span>
        </div>
        <MapLibreView
          center={[center.lat, center.lng]}
          zoom={mapZoom}
          markers={[{ id: 'radius-center', lat: center.lat, lng: center.lng, title: 'Circle center', draggable: true }]}
          shapes={
            circle.length
              ? [
                  {
                    id: 'radius-circle',
                    type: 'Polygon' as const,
                    coordinates: [circle],
                    color: '#2a6e4e',
                    fillColor: '#2a6e4e',
                    fillOpacity: 0.18,
                    lineWidth: 2.5,
                  },
                ]
              : []
          }
          onMapClick={(lat, lng) => setCenter({ lat, lng })}
          onMarkerDragEnd={(_id, lat, lng) => setCenter({ lat, lng })}
          height="300px"
        />
        <p className="text-[11px] leading-relaxed text-stone-600">
          Center {center.lat.toFixed(5)}°, {center.lng.toFixed(5)}° · Area{' '}
          <strong className="text-stone-900">{formatNumber(stats.areaSqMiles)} sq mi</strong> (
          {formatNumber(stats.areaAcres, 0)} acres · {formatNumber(stats.areaSqKm)} km²) ·
          Diameter {formatNumber(stats.diameterMiles)} mi. Click the map or drag the pin to move
          the center.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <TrustStrip
        dataSource="WGS84 Geodesic Circle (96 Vertices)"
        accuracyMode="Spherical-Cap Area, Exact for Everyday Radii"
      />

      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-5">
          <form onSubmit={handleSearch} className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs space-y-3">
            <div>
              <label htmlFor="radius-center-search" className="text-xs font-bold uppercase tracking-wider text-stone-700 block mb-2">
                Circle Center
              </label>
              <div className="flex gap-2">
                <input
                  id="radius-center-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Address, city, or landmark..."
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs text-stone-900 placeholder:text-stone-400 focus:border-[#2a6e4e] focus:outline-none focus:ring-1 focus:ring-[#2a6e4e]"
                />
                <button
                  type="submit"
                  disabled={isSearching}
                  className="rounded-xl bg-[#2a6e4e] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#23583e] shrink-0 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isSearching ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
                  <span>Search</span>
                </button>
              </div>
              <button
                type="button"
                onClick={handleUseLocation}
                className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#2a6e4e] hover:text-[#1c4d36] font-semibold cursor-pointer"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>Use my current location</span>
              </button>
              <p className="mt-1 text-[11px] text-stone-500">
                Or click anywhere on the map, or enter coordinates:
              </p>
              <div className="mt-1 flex gap-2">
                <input
                  type="text"
                  inputMode="decimal"
                  value={latInput}
                  onChange={(e) => setLatInput(e.target.value)}
                  placeholder="Latitude"
                  aria-label="Center latitude"
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs text-stone-900 placeholder:text-stone-400 focus:border-[#2a6e4e] focus:outline-none focus:ring-1 focus:ring-[#2a6e4e]"
                />
                <input
                  type="text"
                  inputMode="decimal"
                  value={lngInput}
                  onChange={(e) => setLngInput(e.target.value)}
                  placeholder="Longitude"
                  aria-label="Center longitude"
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs text-stone-900 placeholder:text-stone-400 focus:border-[#2a6e4e] focus:outline-none focus:ring-1 focus:ring-[#2a6e4e]"
                />
                <button
                  type="button"
                  onClick={handleManualCoords}
                  className="rounded-xl border border-[#2a6e4e] px-3 py-2 text-xs font-semibold text-[#2a6e4e] hover:bg-[#f4f7f4] shrink-0 cursor-pointer"
                >
                  Set
                </button>
              </div>
              <p className="mt-2 text-[11px] font-mono text-stone-400">
                Center: {center.lat.toFixed(5)}°, {center.lng.toFixed(5)}°
              </p>
            </div>

            <div className="border-t border-stone-100 pt-3">
              <label htmlFor="radius-value" className="text-xs font-bold uppercase tracking-wider text-stone-700 block mb-2">
                Radius
              </label>
              <div className="flex gap-2">
                <input
                  id="radius-value"
                  type="number"
                  min="0"
                  step="any"
                  value={radiusValue}
                  onChange={(e) => setRadiusValue(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-900 focus:border-[#2a6e4e] focus:outline-none focus:ring-1 focus:ring-[#2a6e4e]"
                />
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as RadiusUnit)}
                  aria-label="Radius unit"
                  className="rounded-xl border border-stone-200 bg-white px-2 py-2 text-xs text-stone-900 focus:border-[#2a6e4e] focus:outline-none"
                >
                  {(Object.keys(UNIT_LABELS) as RadiusUnit[]).map((u) => (
                    <option key={u} value={u}>
                      {UNIT_LABELS[u]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {RADIUS_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setRadiusValue(String(preset.value));
                      setUnit(preset.unit);
                    }}
                    className="rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 text-[11px] font-semibold text-stone-600 hover:border-[#2a6e4e] hover:text-[#2a6e4e] cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </form>

          <div className="rounded-2xl border border-[#2a6e4e]/20 bg-[#f4f7f4] p-6 shadow-xs text-center space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2a6e4e]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#2a6e4e]">
              Circle Area
            </span>
            <div className="text-3xl font-extrabold text-stone-900 leading-tight">
              {formatNumber(stats.areaSqMiles)} sq mi
            </div>
            <p className="text-xs text-stone-600">
              {formatNumber(stats.areaAcres, 0)} acres · {formatNumber(stats.areaSqKm)} km² ·{' '}
              {formatNumber(stats.areaHectares, 0)} hectares
            </p>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs space-y-3 text-xs">
            {[
              ['Radius', `${formatNumber(stats.radiusMeters / 1609.344)} mi (${formatNumber(stats.radiusMeters / 1000)} km)`],
              ['Diameter', `${formatNumber(stats.diameterMiles)} mi (${formatNumber(stats.diameterKm)} km)`],
              ['Circumference', `${formatNumber(stats.circumferenceMiles)} mi (${formatNumber(stats.circumferenceKm)} km)`],
              ['Area', `${formatNumber(stats.areaSqMiles)} sq mi (${formatNumber(stats.areaAcres, 0)} acres)`],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between items-center border-b border-stone-100 pb-2 last:border-0 last:pb-0">
                <span className="text-stone-500">{label}</span>
                <span className="font-semibold text-stone-900 text-right">{value}</span>
              </div>
            ))}
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                disabled={circle.length === 0}
                onClick={() =>
                  downloadFile(exportToGeoJSON(exportGeometry()), 'radius-circle.geojson', 'application/geo+json')
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" /> GeoJSON
              </button>
              <button
                type="button"
                disabled={circle.length === 0}
                onClick={() =>
                  downloadFile(exportToKML(exportGeometry(), 'Radius Circle'), 'radius-circle.kml', 'application/vnd.google-earth.kml+xml')
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" /> KML (Google Earth)
              </button>
            </div>
            <p className="text-[11px] leading-relaxed text-stone-500">
              This is the pure-geometry circle tool: one center, one radius, exact area and
              circumference. For delivery zones, multiple rings, and address-first workflows, use
              the{' '}
              <Link href="/tools/map-radius/" className="font-semibold text-[#2a6e4e] hover:underline">
                Map Radius Tool
              </Link>
              .
            </p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <MapLibreView
            center={[center.lat, center.lng]}
            zoom={mapZoom}
            markers={[{ id: 'radius-center', lat: center.lat, lng: center.lng, title: 'Circle center', draggable: true }]}
            shapes={
              circle.length
                ? [
                    {
                      id: 'radius-circle',
                      type: 'Polygon' as const,
                      coordinates: [circle],
                      color: '#2a6e4e',
                      fillColor: '#2a6e4e',
                      fillOpacity: 0.18,
                      lineWidth: 2.5,
                    },
                  ]
                : []
            }
            onMapClick={(lat, lng) => setCenter({ lat, lng })}
            onMarkerDragEnd={(_id, lat, lng) => setCenter({ lat, lng })}
            height="560px"
          />
          <p className="mt-2 text-[11px] text-stone-500">
            The circle is a true ground-distance (geodesic) circle. On the flat web map it can look
            slightly oval at high latitudes — that is map projection distortion, not an error in
            the circle.
          </p>
        </div>
      </div>
    </div>
  );
}
