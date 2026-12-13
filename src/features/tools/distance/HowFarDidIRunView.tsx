'use client';

import React, { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { Undo2, Trash2, MapPin, Timer, Repeat, Search, Loader2 } from 'lucide-react';
import { searchPlaces } from '@/lib/providers/browser-geo';
import { TrustStrip } from '@/components/tools/TrustStrip';
import {
  RoutePoint,
  routeSegments,
  routeTotalMeters,
  lapsTotalMeters,
  calculatePace,
  formatPace,
  formatMiles,
  formatKm,
} from '@/lib/geo/route-distance';

const MapLibreView = dynamic(
  () => import('@/components/map/MapLibreView').then((m) => m.MapLibreView),
  { ssr: false }
);

export interface HowFarDidIRunViewProps {
  /** 'run' for /tools/how-far-did-i-run/, 'mileage' for /tools/mileage-calculator/ */
  variant?: 'run' | 'mileage';
}

export function HowFarDidIRunView({ variant = 'run' }: HowFarDidIRunViewProps) {
  const [points, setPoints] = useState<RoutePoint[]>([]);
  const [laps, setLaps] = useState('1');
  const [hours, setHours] = useState('');
  const [minutes, setMinutes] = useState('');
  const [seconds, setSeconds] = useState('');
  // Map viewport is separate from plotted points so clicks never recenter the map.
  const [mapCenter, setMapCenter] = useState<[number, number]>([39.8283, -98.5795]);
  const [mapZoom, setMapZoom] = useState(4);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    setSearchError(null);
    try {
      const results = await searchPlaces(searchQuery);
      if (results.length > 0) {
        setMapCenter([results[0].lat, results[0].lng]);
        setMapZoom(14);
      } else {
        setSearchError(`No place found for "${searchQuery.trim()}". Try a city or address.`);
      }
    } catch {
      setSearchError('Place search is temporarily unavailable. You can still pan and zoom the map manually.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleUseLocation = () => {
    if (!('geolocation' in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setMapCenter([pos.coords.latitude, pos.coords.longitude]);
        setMapZoom(15);
      },
      () => setSearchError('Location permission was denied. Search for your area or pan the map instead.'),
      { timeout: 8000 }
    );
  };

  const segments = useMemo(() => routeSegments(points), [points]);
  const totalMeters = useMemo(() => routeTotalMeters(points), [points]);
  const lapsValue = Number(laps);
  const lapsMeters = lapsTotalMeters(totalMeters, Number.isFinite(lapsValue) ? lapsValue : 0);
  const totalSeconds =
    (Number(hours) || 0) * 3600 + (Number(minutes) || 0) * 60 + (Number(seconds) || 0);
  const pace = calculatePace(lapsMeters, totalSeconds);

  const isRun = variant === 'run';

  return (
    <div className="space-y-6">
      <TrustStrip
        dataSource="OpenStreetMap Basemap"
        accuracyMode="Straight-Line Segments Between Points"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-[#2a6e4e]/20 bg-[#f4f7f4] p-6 shadow-xs text-center space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2a6e4e]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#2a6e4e]">
              <MapPin className="h-3.5 w-3.5" />
              {isRun ? 'Your Route Distance' : 'Total Mileage'}
            </span>
            <div className="text-3xl sm:text-4xl font-extrabold text-stone-900 leading-tight">
              {formatMiles(totalMeters)} mi
            </div>
            <p className="text-xs text-stone-600">
              {formatKm(totalMeters)} km · {points.length} point{points.length === 1 ? '' : 's'} plotted
            </p>
            <p className="text-[11px] leading-relaxed text-stone-500">
              Click the map to plot your {isRun ? 'run' : 'route'} point by point. Distance is the
              sum of straight-line segments between points, so click at every turn to follow roads
              or trails closely — this tool does not snap to roads.
            </p>
            <div className="flex justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setPoints((prev) => prev.slice(0, -1))}
                disabled={points.length === 0}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer disabled:opacity-40"
              >
                <Undo2 className="h-3.5 w-3.5" /> Undo Point
              </button>
              <button
                type="button"
                onClick={() => setPoints([])}
                disabled={points.length === 0}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer disabled:opacity-40"
              >
                <Trash2 className="h-3.5 w-3.5" /> Clear Route
              </button>
            </div>
          </div>

          {segments.length > 0 && (
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs space-y-2 text-xs">
              <h3 className="font-bold uppercase tracking-wider text-stone-700 text-[11px]">
                Segments
              </h3>
              <ul className="divide-y divide-stone-100 max-h-56 overflow-y-auto">
                {segments.map((segment) => (
                  <li key={segment.toIndex} className="flex items-center justify-between py-1.5">
                    <span className="text-stone-500">
                      Point {segment.fromIndex + 1} → {segment.toIndex + 1}
                    </span>
                    <span className="font-semibold text-stone-900">
                      {formatMiles(segment.distanceMeters)} mi
                      <span className="ml-2 font-normal text-stone-400">
                        total {formatMiles(segment.cumulativeMeters)} mi
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs space-y-4 text-xs">
            <div>
              <label htmlFor="laps-input" className="font-bold uppercase tracking-wider text-stone-700 text-[11px] flex items-center gap-1.5 mb-2">
                <Repeat className="h-3.5 w-3.5 text-[#2a6e4e]" />
                Laps / Repeats of This Route
              </label>
              <div className="flex items-center gap-3">
                <input
                  id="laps-input"
                  type="number"
                  min="0"
                  step="0.5"
                  value={laps}
                  onChange={(e) => setLaps(e.target.value)}
                  className="w-24 rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-900 focus:border-[#2a6e4e] focus:outline-none focus:ring-1 focus:ring-[#2a6e4e]"
                />
                <span className="text-stone-600">
                  = <strong className="text-stone-900">{formatMiles(lapsMeters)} mi</strong> (
                  {formatKm(lapsMeters)} km) total
                </span>
              </div>
            </div>

            <div>
              <span className="font-bold uppercase tracking-wider text-stone-700 text-[11px] flex items-center gap-1.5 mb-2">
                <Timer className="h-3.5 w-3.5 text-[#2a6e4e]" />
                {isRun ? 'Your Time (for Pace)' : 'Travel Time (for Average Speed)'}
              </span>
              <div className="flex items-center gap-2">
                {(
                  [
                    ['Hours', hours, setHours],
                    ['Min', minutes, setMinutes],
                    ['Sec', seconds, setSeconds],
                  ] as const
                ).map(([label, value, setter]) => (
                  <label key={label} className="flex items-center gap-1.5 text-stone-500">
                    <input
                      type="number"
                      min="0"
                      value={value}
                      onChange={(e) => setter(e.target.value)}
                      placeholder="0"
                      aria-label={label}
                      className="w-16 rounded-xl border border-stone-200 px-2 py-2 text-sm text-stone-900 focus:border-[#2a6e4e] focus:outline-none focus:ring-1 focus:ring-[#2a6e4e]"
                    />
                    {label}
                  </label>
                ))}
              </div>
              {pace ? (
                <p className="mt-2 text-stone-600">
                  Pace: <strong className="text-stone-900">{formatPace(pace.secondsPerMile)} /mi</strong>{' '}
                  ({formatPace(pace.secondsPerKm)} /km) · Speed:{' '}
                  <strong className="text-stone-900">{pace.milesPerHour.toFixed(1)} mph</strong> (
                  {pace.kmPerHour.toFixed(1)} km/h)
                </p>
              ) : (
                <p className="mt-2 text-stone-500">
                  Plot a route and enter your time to see pace per mile and average speed.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form onSubmit={handleSearch} className="mb-3 flex gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search a place to start plotting..."
              aria-label="Search a place"
              className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs text-stone-900 placeholder:text-stone-400 focus:border-[#2a6e4e] focus:outline-none focus:ring-1 focus:ring-[#2a6e4e]"
            />
            <button
              type="submit"
              disabled={isSearching}
              className="rounded-xl bg-[#2a6e4e] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#23583e] shrink-0 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isSearching ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
              <span>Go</span>
            </button>
            <button
              type="button"
              onClick={handleUseLocation}
              className="rounded-xl border border-[#2a6e4e] px-3.5 py-2 text-xs font-semibold text-[#2a6e4e] hover:bg-[#f4f7f4] shrink-0 cursor-pointer"
            >
              Use My Location
            </button>
          </form>
          {searchError && <p className="mb-3 text-xs text-amber-800">{searchError}</p>}
          <MapLibreView
            center={mapCenter}
            zoom={mapZoom}
            markers={points.map((point, i) => ({
              id: `route-${i}`,
              lat: point.lat,
              lng: point.lng,
              title: `Point ${i + 1}`,
              color: i === 0 ? '#16a34a' : i === points.length - 1 ? '#dc2626' : '#2a6e4e',
            }))}
            shapes={
              points.length > 1
                ? [
                    {
                      id: 'route-line',
                      type: 'LineString' as const,
                      coordinates: points.map((p) => [p.lng, p.lat]),
                      color: '#2a6e4e',
                      lineWidth: 3,
                    },
                  ]
                : []
            }
            onMapClick={(lat, lng) => setPoints((prev) => [...prev, { lat, lng }])}
            height="560px"
          />
          <p className="mt-2 text-[11px] text-stone-500">
            Tip: zoom in before plotting so each click lands on the road or path you actually took.
            Fewer, well-placed points at turns beat many points on straights.
          </p>
        </div>
      </div>
    </div>
  );
}
