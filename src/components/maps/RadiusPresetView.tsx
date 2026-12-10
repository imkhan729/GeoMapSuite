'use client';

import React, { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { MapPin, Search } from 'lucide-react';
import {
  LatLng,
  calculateGeodesicPolygonArea,
  convertArea,
  convertDistance,
  generateGeodesicCircle,
} from '@/lib/geo';
import { searchPlaces } from '@/lib/providers/browser-geo';

const MapLibreView = dynamic(
  () => import('@/components/map/MapLibreView').then((m) => m.MapLibreView),
  { ssr: false }
);

interface RadiusPresetViewProps {
  /** Radius the tool opens with, in `unit`. */
  initialRadius: number;
  unit: 'miles' | 'kilometers';
  unitLabel: string;
}

const METERS_PER_UNIT = { miles: 1609.344, kilometers: 1000 } as const;

function zoomForRadius(radiusMeters: number): number {
  if (radiusMeters <= 3000) return 12;
  if (radiusMeters <= 10000) return 11;
  if (radiusMeters <= 20000) return 10;
  if (radiusMeters <= 45000) return 9;
  if (radiusMeters <= 90000) return 8;
  if (radiusMeters <= 180000) return 7;
  return 6;
}

function format(value: number, digits = 2): string {
  return value.toLocaleString(undefined, { maximumFractionDigits: digits });
}

/**
 * Radius tool preset for the static /tools/<n>-mile-radius-map/ pages.
 * The shared MapRadiusView takes no props, so this owned component reuses
 * the same geo library and map view with a preset radius and unit.
 */
export function RadiusPresetView({ initialRadius, unit, unitLabel }: RadiusPresetViewProps) {
  const [center, setCenter] = useState<LatLng>({ lat: 39.8283, lng: -98.5795 });
  const [centerLabel, setCenterLabel] = useState('Center of the United States — search or click to move it');
  const [radiusValue, setRadiusValue] = useState<number>(initialRadius);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  const radiusMeters = radiusValue * METERS_PER_UNIT[unit];
  const circle = useMemo(
    () => generateGeodesicCircle(center, radiusMeters, 96),
    [center, radiusMeters]
  );
  const area = useMemo(() => calculateGeodesicPolygonArea(circle), [circle]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    setSearchError('');
    try {
      const results = await searchPlaces(searchQuery);
      if (results.length > 0) {
        setCenter({ lat: results[0].lat, lng: results[0].lng });
        setCenterLabel(results[0].displayName || searchQuery);
      } else {
        setSearchError('No matching place found. Try a city, address, or postcode.');
      }
    } catch {
      setSearchError('Location search is temporarily unavailable.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleUseLocation = () => {
    if (!('geolocation' in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCenter({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setCenterLabel('Your current location');
      },
      () => setSearchError('Location permission was not granted. Search or click the map instead.'),
      { timeout: 8000, enableHighAccuracy: true }
    );
  };

  const stats = [
    { label: 'Radius', value: `${format(radiusValue)} ${unitLabel}` },
    { label: 'Diameter', value: `${format(radiusValue * 2)} ${unitLabel}` },
    {
      label: 'Enclosed area',
      value:
        unit === 'miles'
          ? `${format(convertArea(area.areaSqMeters, 'sq-miles'))} sq mi`
          : `${format(convertArea(area.areaSqMeters, 'sq-kilometers'))} km²`,
    },
    {
      label: unit === 'miles' ? 'Area in km²' : 'Area in sq mi',
      value:
        unit === 'miles'
          ? `${format(convertArea(area.areaSqMeters, 'sq-kilometers'))} km²`
          : `${format(convertArea(area.areaSqMeters, 'sq-miles'))} sq mi`,
    },
    {
      label: 'Circumference',
      value: `${format(convertDistance(2 * Math.PI * radiusMeters, unit))} ${unitLabel}`,
    },
    {
      label: unit === 'miles' ? 'Radius in km' : 'Radius in miles',
      value:
        unit === 'miles'
          ? `${format(convertDistance(radiusMeters, 'kilometers'))} km`
          : `${format(convertDistance(radiusMeters, 'miles'))} miles`,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-4">
          <form onSubmit={handleSearch} className="rounded-2xl border border-[#e0ddd6] bg-white p-5 shadow-xs">
            <label htmlFor="radius-preset-search" className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#6b6860]">
              Center location
            </label>
            <div className="flex gap-2">
              <input
                id="radius-preset-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="City, address, or postcode"
                className="w-full rounded-xl border border-[#d8d5cc] px-3.5 py-2 text-sm text-[#1a1a18] focus:border-[#2a6e4e] focus:outline-none"
              />
              <button
                type="submit"
                disabled={isSearching}
                className="flex items-center gap-1.5 rounded-xl bg-[#2a6e4e] px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#235c41] disabled:opacity-60"
              >
                <Search className="h-4 w-4" />
                {isSearching ? 'Searching…' : 'Search'}
              </button>
            </div>
            <button
              type="button"
              onClick={handleUseLocation}
              className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-[#2a6e4e] hover:underline"
            >
              <MapPin className="h-4 w-4" />
              Use my current location
            </button>
            <p className="mt-2 text-xs text-[#6b6860]">{centerLabel}</p>
            {searchError && <p className="mt-2 text-xs font-medium text-red-700">{searchError}</p>}
          </form>

          <div className="rounded-2xl border border-[#e0ddd6] bg-white p-5 shadow-xs">
            <label htmlFor="radius-preset-value" className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#6b6860]">
              Radius ({unitLabel})
            </label>
            <div className="flex items-center gap-3">
              <input
                id="radius-preset-value"
                type="number"
                min="0.1"
                step="0.5"
                value={radiusValue}
                onChange={(e) => setRadiusValue(Math.max(0.1, parseFloat(e.target.value) || initialRadius))}
                className="w-28 rounded-xl border border-[#d8d5cc] px-3.5 py-2 text-sm font-semibold text-[#1a1a18] focus:border-[#2a6e4e] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setRadiusValue(initialRadius)}
                className="text-sm font-semibold text-[#2a6e4e] hover:underline"
              >
                Reset to {initialRadius} {unitLabel}
              </button>
            </div>
            <p className="mt-2 text-xs text-[#6b6860]">
              Center: {center.lat.toFixed(5)}, {center.lng.toFixed(5)}. Click the map or drag the marker to move it.
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-3">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-xl border border-[#cfe3d8] bg-[#f5f8f6] p-3.5">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#6b6860]">{stat.label}</dt>
                <dd className="mt-0.5 font-mono text-sm font-bold text-[#1a1a18]">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-8">
          <MapLibreView
            center={[center.lat, center.lng]}
            zoom={zoomForRadius(radiusMeters)}
            markers={[{ id: 'center', lat: center.lat, lng: center.lng, title: 'Radius center', draggable: true }]}
            shapes={[
              {
                id: 'radius-circle',
                type: 'Polygon',
                coordinates: [circle],
                color: '#2a6e4e',
                fillColor: '#2a6e4e',
                fillOpacity: 0.15,
                lineWidth: 2,
              },
            ]}
            onMapClick={(lat, lng) => {
              setCenter({ lat, lng });
              setCenterLabel('Point selected on the map');
            }}
            onMarkerDragEnd={(_id, lat, lng) => {
              setCenter({ lat, lng });
              setCenterLabel('Point selected on the map');
            }}
            height="520px"
            className="overflow-hidden rounded-2xl border border-[#e0ddd6]"
          />
        </div>
      </div>
    </div>
  );
}
