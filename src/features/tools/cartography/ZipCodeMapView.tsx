'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { Search, MapPin, Loader2, AlertCircle, Building2 } from 'lucide-react';
import { TrustStrip } from '@/components/tools/TrustStrip';
import {
  ZipCodeDataset,
  ZipCodeRecord,
  NearbyZip,
  normalizeZipInput,
  buildZipIndex,
  findNearbyZips,
  loadZipDataset,
  ZIP_DATASET_ATTRIBUTION,
} from '@/lib/geo/zip-code-map';

const MapLibreView = dynamic(
  () => import('@/components/map/MapLibreView').then((m) => m.MapLibreView),
  { ssr: false }
);

export function ZipCodeMapView() {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<ZipCodeRecord | null>(null);
  const [nearby, setNearby] = useState<NearbyZip[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const datasetRef = useRef<ZipCodeDataset | null>(null);
  const indexRef = useRef<Map<string, ZipCodeRecord> | null>(null);
  const hasCheckedUrl = useRef(false);

  const lookup = useCallback(async (raw: string) => {
    const zip = normalizeZipInput(raw);
    if (!zip) {
      setError('Enter a 5-digit US ZIP code (ZIP+4 like 90210-1234 also works).');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      if (!datasetRef.current) {
        datasetRef.current = await loadZipDataset();
        indexRef.current = buildZipIndex(datasetRef.current);
      }
      const record = indexRef.current?.get(zip);
      if (!record) {
        setResult(null);
        setNearby([]);
        setError(
          `ZIP code ${zip} was not found in our dataset. Some ZIP codes serve only PO Boxes, a single business, or were created recently, and may not be listed. Check the digits and try again.`
        );
        return;
      }
      setResult(record);
      setNearby(findNearbyZips(datasetRef.current, record, 8));
      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        url.searchParams.set('zip', zip);
        window.history.replaceState(null, '', url.toString());
      }
    } catch {
      setError('The ZIP code dataset could not be loaded. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (hasCheckedUrl.current || typeof window === 'undefined') return;
    hasCheckedUrl.current = true;
    const zip = new URLSearchParams(window.location.search).get('zip');
    if (zip) {
      setInput(zip);
      lookup(zip);
    }
  }, [lookup]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    lookup(input);
  };

  const isMilitary = result !== null && !result.stateCode;

  return (
    <div className="space-y-6">
      <TrustStrip
        dataSource="GeoNames Postal Codes (CC BY 4.0)"
        accuracyMode="Representative ZIP Point, Not a Boundary"
      />

      {error && (
        <div className="flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-5">
          <form onSubmit={handleSubmit} className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
            <label htmlFor="zip-input" className="text-xs font-bold uppercase tracking-wider text-stone-700 block mb-2">
              Enter a 5-Digit ZIP Code
            </label>
            <div className="flex gap-2">
              <input
                id="zip-input"
                type="text"
                inputMode="numeric"
                autoComplete="postal-code"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="e.g. 90210"
                className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#2a6e4e] focus:outline-none focus:ring-1 focus:ring-[#2a6e4e]"
              />
              <button
                type="submit"
                disabled={loading}
                className="rounded-xl bg-[#2a6e4e] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#23583e] transition-all shrink-0 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
                <span>Find on Map</span>
              </button>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-stone-500">
              The map centers on the ZIP code&apos;s representative point. ZIP codes are mail
              delivery routes, not fixed boundaries, so the pin shows the general area rather than
              an exact border.
            </p>
          </form>

          {result ? (
            <>
              <div className="rounded-2xl border border-[#2a6e4e]/20 bg-[#f4f7f4] p-6 shadow-xs text-center space-y-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2a6e4e]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#2a6e4e]">
                  <MapPin className="h-3.5 w-3.5" />
                  ZIP Code {result.zip}
                </span>
                <div className="text-2xl sm:text-3xl font-extrabold text-stone-900 leading-tight">
                  {result.city}
                  {result.stateCode ? `, ${result.stateCode}` : ''}
                </div>
                <p className="text-xs text-stone-600">
                  {isMilitary
                    ? 'Military postal code (APO/FPO) — no US state or county applies.'
                    : `${result.county ? `${result.county} County, ` : ''}${result.stateName}`}
                </p>
                <div className="text-[11px] font-mono text-stone-400 pt-1">
                  {result.lat.toFixed(4)}°, {result.lng.toFixed(4)}°
                </div>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs space-y-3 text-xs">
                <h3 className="font-bold uppercase tracking-wider text-stone-700 text-[11px] flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5 text-[#2a6e4e]" />
                  ZIP Code Facts
                </h3>
                {[
                  ['ZIP Code', result.zip],
                  ['City / Place', result.city],
                  ['State', result.stateCode ? `${result.stateName} (${result.stateCode})` : '— (military postal code)'],
                  ['County', result.county ? `${result.county} County` : '—'],
                  ['Latitude', result.lat.toFixed(4)],
                  ['Longitude', result.lng.toFixed(4)],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between items-center border-b border-stone-100 pb-2 last:border-0 last:pb-0">
                    <span className="text-stone-500">{label}</span>
                    <span className="font-semibold text-stone-900 text-right">{value}</span>
                  </div>
                ))}
                <p className="text-[11px] leading-relaxed text-stone-500">
                  A ZIP code can cross city and county lines; the city and county shown are the
                  primary place associated with this ZIP code in the dataset.
                </p>
              </div>

              {nearby.length > 0 && (
                <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs space-y-2 text-xs">
                  <h3 className="font-bold uppercase tracking-wider text-stone-700 text-[11px]">
                    Nearby ZIP Codes
                  </h3>
                  <ul className="divide-y divide-stone-100">
                    {nearby.map((zip) => (
                      <li key={zip.zip}>
                        <button
                          type="button"
                          onClick={() => {
                            setInput(zip.zip);
                            lookup(zip.zip);
                          }}
                          className="flex w-full items-center justify-between py-2 text-left hover:text-[#2a6e4e] cursor-pointer"
                        >
                          <span>
                            <span className="font-semibold text-stone-900">{zip.zip}</span>{' '}
                            <span className="text-stone-500">
                              {zip.city}
                              {zip.stateCode ? `, ${zip.stateCode}` : ''}
                            </span>
                          </span>
                          <span className="text-stone-400">{zip.distanceMiles.toFixed(1)} mi</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <p className="text-[11px] text-stone-500">
                    Distances are straight-line between representative points.
                  </p>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs text-xs leading-relaxed text-stone-600">
              Type any US ZIP code to see where it is on the map, which city, state, and county it
              belongs to, and which ZIP codes are nearby. The lookup runs in your browser against a
              built-in dataset of about 41,000 ZIP codes — your entry is not sent to a search
              service.
            </div>
          )}
        </div>

        <div className="lg:col-span-7">
          <MapLibreView
            center={result ? [result.lat, result.lng] : [39.8283, -98.5795]}
            zoom={result ? 12 : 4}
            markers={[
              ...(result
                ? [{ id: 'zip-pin', lat: result.lat, lng: result.lng, title: `${result.zip} — ${result.city}` }]
                : []),
              ...nearby.map((zip) => ({
                id: `nearby-${zip.zip}`,
                lat: zip.lat,
                lng: zip.lng,
                title: `${zip.zip} — ${zip.city}`,
                color: '#8a877f',
              })),
            ]}
            height="560px"
          />
          <p className="mt-2 text-[11px] text-stone-500">{ZIP_DATASET_ATTRIBUTION}</p>
        </div>
      </div>
    </div>
  );
}
