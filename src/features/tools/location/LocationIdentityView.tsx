'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import dynamic from 'next/dynamic';
import { MapPin, Search, Globe2, Building2, Loader2, AlertCircle } from 'lucide-react';
import { LatLng } from '@/lib/geo';
import { TrustStrip } from '@/components/tools/TrustStrip';
import { LocationPrivacyNote } from '@/components/tools/LocationPrivacyNote';
import { reverseGeocodePoint, searchPlaces } from '@/lib/providers/browser-geo';

const MapLibreView = dynamic(
  () => import('@/components/map/MapLibreView').then((m) => m.MapLibreView),
  { ssr: false }
);

interface LocationIdentityProps {
  type: 'county' | 'state' | 'city' | 'zip' | 'country';
}

interface AddressData {
  displayName?: string;
  road?: string;
  city?: string;
  town?: string;
  village?: string;
  district?: string;
  municipality?: string;
  county?: string;
  state?: string;
  province?: string;
  region?: string;
  postcode?: string;
  country?: string;
  countryEn?: string;
  countryCode?: string;
}

export function LocationIdentityView({ type }: LocationIdentityProps) {
  const [coords, setCoords] = useState<LatLng | null>(null);
  const [addressData, setAddressData] = useState<AddressData | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [latInput, setLatInput] = useState('');
  const [lngInput, setLngInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [detectError, setDetectError] = useState<string | null>(null);
  const hasAutoLocated = useRef(false);

  const fetchAddress = useCallback(async (lat: number, lng: number) => {
    setLoading(true);
    try {
      setAddressData(await reverseGeocodePoint(lat, lng));
    } catch (err) {
      console.error('Failed to reverse geocode:', err);
    } finally {
      setLoading(false);
      setIsDetecting(false);
    }
  }, []);

  const executeSearch = useCallback(async (query: string) => {
    const cleanQuery = query.trim();
    if (!cleanQuery) return;
    setLoading(true);
    setIsDetecting(false);
    setDetectError(null);
    try {
      const results = await searchPlaces(cleanQuery);
      if (results.length > 0) {
        const top = results[0];
        setCoords({ lat: top.lat, lng: top.lng });
        await fetchAddress(top.lat, top.lng);
      } else {
        setDetectError(`No geographic results found for "${cleanQuery}". Try searching with a specific address or city.`);
      }
    } catch (err) {
      console.error('Search error:', err);
      setDetectError(`Lookup request failed for "${cleanQuery}". Please try again.`);
    } finally {
      setLoading(false);
      setIsDetecting(false);
    }
  }, [fetchAddress]);

  const handleUseLocation = useCallback(() => {
    if (typeof window !== 'undefined' && 'geolocation' in navigator) {
      setIsDetecting(true);
      setDetectError(null);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setCoords({ lat, lng });
          fetchAddress(lat, lng);
        },
        (err) => {
          console.warn('Geolocation error:', err);
          setIsDetecting(false);
          setDetectError(
            err.code === 1
              ? 'Location permission was denied. Use the search bar above or click on the map to pinpoint your location.'
              : 'Could not acquire precise location. Please search for your city or click the map.'
          );
          // If no coordinates yet, set a neutral international point
          if (!coords) {
            setCoords({ lat: 39.8283, lng: -98.5795 }); // Continental US fallback
            fetchAddress(39.8283, -98.5795);
          }
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 }
      );
    } else {
      setIsDetecting(false);
      setDetectError('Geolocation is not supported by your browser.');
    }
  }, [coords, fetchAddress]);

  // CORE-LOC-001: never request geolocation on page load. Only an explicit
  // URL query (a place the visitor already typed/shared) runs automatically;
  // GPS waits for the "Use my current location" button click.
  useEffect(() => {
    if (!hasAutoLocated.current) {
      hasAutoLocated.current = true;
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const q = params.get('q') || params.get('search') || params.get('address') || params.get('county');
        if (q && q.trim()) {
          setSearchQuery(q.trim());
          executeSearch(q.trim());
        }
      }
    }
  }, [executeSearch]);

  const handleMapClick = (lat: number, lng: number) => {
    setCoords({ lat, lng });
    setDetectError(null);
    fetchAddress(lat, lng);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    executeSearch(searchQuery);
  };

  const handleManualCoords = (e: React.FormEvent) => {
    e.preventDefault();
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
      setDetectError('Enter a valid latitude (-90 to 90) and longitude (-180 to 180), for example 30.2672 and -97.7431 for Austin, TX.');
      return;
    }
    setIsDetecting(false);
    setDetectError(null);
    setCoords({ lat, lng });
    fetchAddress(lat, lng);
  };

  const getCountryDisplay = () => {
    if (!addressData) return isDetecting ? 'Detecting...' : 'Unknown Country';
    const enName = addressData.countryEn;
    const localName = addressData.country;
    if (enName && localName && enName !== localName) {
      return `${enName} (${localName})`;
    }
    return enName || localName || 'Unknown Country';
  };

  const getPrimaryAnswer = () => {
    if (isDetecting && !addressData) {
      return 'Detecting location...';
    }
    if (!addressData) {
      return 'Tap \u201cUse my current location\u201d';
    }

    switch (type) {
      case 'country':
        return getCountryDisplay();

      case 'state':
        return (
          addressData.state ||
          addressData.province ||
          addressData.region ||
          addressData.municipality ||
          addressData.district ||
          'Not in a State / Province'
        );

      case 'city':
        return (
          addressData.city ||
          addressData.town ||
          addressData.village ||
          addressData.municipality ||
          addressData.district ||
          'Unknown City'
        );

      case 'zip':
        if (addressData.postcode) return addressData.postcode;
        return 'No Postal / ZIP Code Found';

      case 'county': {
        if (addressData.county) {
          return addressData.county;
        }
        if (addressData.road && /county|parish|borough/i.test(addressData.road)) {
          return addressData.road;
        }
        if (addressData.displayName) {
          const countyMatch = addressData.displayName.match(/([^,]+(?:County|Parish|Borough))/i);
          if (countyMatch) {
            return countyMatch[1].trim();
          }
        }
        // In international countries without US counties
        const isUS = addressData.countryCode === 'US' || addressData.country === 'United States';
        if (isUS) {
          return 'No County Detected';
        }
        const countryLabel = addressData.countryEn || addressData.country || 'Current Region';
        const localAdmin = addressData.district || addressData.municipality || addressData.city;
        if (localAdmin) {
          return `${localAdmin} (No US County)`;
        }
        return `No County System in ${countryLabel}`;
      }

      default:
        return addressData.displayName || 'Location Identified';
    }
  };

  const mapCenter: [number, number] = coords ? [coords.lat, coords.lng] : [39.8283, -98.5795];
  const mapZoom = coords
    ? type === 'country'
      ? 5
      : type === 'state'
      ? 7
      : type === 'county'
      ? 10
      : 14
    : 11;

  return (
    <div className="space-y-6">
      <TrustStrip
        dataSource="OpenStreetMap data via Photon geocoding"
        accuracyMode="Administrative lookup — boundaries from OpenStreetMap"
      />

      {detectError && (
        <div className="flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
          <span>{detectError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column Controls */}
        <div className="lg:col-span-5 space-y-5">
          {/* Search Box */}
          <form onSubmit={handleSearch} className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
            <label className="text-xs font-bold uppercase tracking-wider text-stone-700 block mb-2">
              Lookup Any Address or Location
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search city, address, or landmark..."
                className="min-h-11 w-full min-w-0 rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#2a6e4e] focus:outline-none focus:ring-1 focus:ring-[#2a6e4e]"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex min-h-11 items-center rounded-xl bg-[#2a6e4e] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#23583e] transition-all shrink-0 gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
                <span>Search</span>
              </button>
            </div>
            <button
              type="button"
              onClick={handleUseLocation}
              disabled={isDetecting}
              className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-[#2a6e4e] px-3.5 py-2.5 text-sm font-semibold text-white hover:bg-[#23583e] transition-all cursor-pointer disabled:opacity-50"
            >
              {isDetecting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Detecting your position...</span>
                </>
              ) : (
                <>
                  <MapPin className="h-3.5 w-3.5" />
                  <span>Use my current location</span>
                </>
              )}
            </button>
            <LocationPrivacyNote />

            {/* Manual latitude/longitude entry (no GPS or address needed) */}
            <div className="mt-4 border-t border-stone-100 pt-3">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-700 block mb-2">
                Or Enter Coordinates Manually
              </span>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  inputMode="decimal"
                  value={latInput}
                  onChange={(e) => setLatInput(e.target.value)}
                  placeholder="Latitude, e.g. 30.2672"
                  aria-label="Latitude"
                  className="min-h-11 w-full min-w-0 flex-1 basis-28 rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#2a6e4e] focus:outline-none focus:ring-1 focus:ring-[#2a6e4e]"
                />
                <input
                  type="text"
                  inputMode="decimal"
                  value={lngInput}
                  onChange={(e) => setLngInput(e.target.value)}
                  placeholder="Longitude, e.g. -97.7431"
                  aria-label="Longitude"
                  className="min-h-11 w-full min-w-0 flex-1 basis-28 rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#2a6e4e] focus:outline-none focus:ring-1 focus:ring-[#2a6e4e]"
                />
                <button
                  type="button"
                  onClick={handleManualCoords}
                  disabled={loading}
                  className="inline-flex min-h-11 items-center rounded-xl border border-[#2a6e4e] px-3.5 py-2 text-xs font-semibold text-[#2a6e4e] hover:bg-[#f4f7f4] transition-all shrink-0 cursor-pointer disabled:opacity-50"
                >
                  Look Up
                </button>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-stone-500">
                You can also click anywhere on the map or drag the pin. When you search, click the
                map, or enter coordinates, that search text or those coordinates are sent to Photon
                (photon.komoot.io), the OpenStreetMap geocoding service, to find the matching place.
              </p>
            </div>
          </form>

          {/* Primary Answer Card */}
          <div className="rounded-2xl border border-[#2a6e4e]/20 bg-[#f4f7f4] p-6 shadow-xs text-center space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2a6e4e]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#2a6e4e]">
              <Globe2 className="h-3.5 w-3.5" />
              {addressData ? `Detected ${type.toUpperCase()}` : `Your ${type.toUpperCase()}`}
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold text-stone-900 break-words leading-tight">
              {addressData || isDetecting
                ? getPrimaryAnswer()
                : type === 'zip'
                  ? 'Find your ZIP code'
                  : type === 'county'
                    ? 'Find your county'
                    : type === 'state'
                      ? 'Find your state'
                      : type === 'city'
                        ? 'Find your city'
                        : 'Find your country'}
            </div>
            {addressData?.displayName ? (
              <p className="text-xs text-stone-600 max-w-sm mx-auto leading-relaxed">
                {addressData.displayName}
              </p>
            ) : isDetecting ? (
              <p className="text-xs text-stone-500">Querying global administrative database...</p>
            ) : (
              <p className="text-xs text-stone-500">
                Nothing is detected automatically. Tap &ldquo;Use my current location&rdquo; above,
                search for a place, enter coordinates, or click the map.
              </p>
            )}
            {coords && (
              <div className="text-[11px] font-mono text-stone-400 pt-1">
                {coords.lat.toFixed(5)}°, {coords.lng.toFixed(5)}°
              </div>
            )}
            {addressData && !isDetecting && (
              <button
                type="button"
                onClick={() => {
                  // Copy as text so ZIP Codes keep leading zeros (e.g. 02108).
                  void navigator.clipboard?.writeText(String(getPrimaryAnswer()));
                }}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#2a6e4e]/30 bg-white px-4 py-1 text-xs font-semibold text-[#2a6e4e] hover:bg-[#f4f7f4] cursor-pointer"
              >
                Copy result
              </button>
            )}
          </div>

          {/* Example card (empty state only) — clearly labeled, never
              presented as the visitor's own location. */}
          {!addressData && !isDetecting && (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-[#fcfbf9] p-5 shadow-xs space-y-3 text-xs">
              <h3 className="font-bold uppercase tracking-wider text-stone-700 text-[11px] flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-[#2a6e4e]" />
                Example
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                  Example — not your location
                </span>
              </h3>
              <p className="text-stone-500 leading-relaxed">
                Here is what a result looks like. Yours will appear here after you tap the location
                button, search, or click the map.
              </p>
              <dl className="space-y-2">
                {[
                  ['Country', 'United States'],
                  ['State / Province', 'California'],
                  ['County / Parish', 'Los Angeles County'],
                  ['City / Locality', 'Beverly Hills'],
                  ['Postal / ZIP Code', '90210'],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex flex-wrap justify-between gap-x-3 gap-y-0.5 border-b border-stone-100 pb-2 last:border-0 last:pb-0"
                  >
                    <dt className="text-stone-500">{label}</dt>
                    <dd className="font-semibold text-stone-700 text-right">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {/* Administrative Hierarchy Breakdown — only once there is a
              real result; no dash rows in the empty state. */}
          {addressData && (
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs space-y-3 text-xs">
              <h3 className="font-bold uppercase tracking-wider text-stone-700 text-[11px] flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-[#2a6e4e]" />
                Administrative Hierarchy
              </h3>
              <dl className="space-y-2">
                {(
                  [
                    ['Country', getCountryDisplay()],
                    ['State / Province', addressData.state || addressData.province],
                    [
                      'County / Parish',
                      addressData.county ||
                        (addressData.road && /county|parish|borough/i.test(addressData.road)
                          ? addressData.road
                          : null) ||
                        addressData.displayName?.match(/([^,]+(?:County|Parish|Borough))/i)?.[1]?.trim() ||
                        (addressData.countryCode && addressData.countryCode !== 'US'
                          ? 'N/A (No US county system)'
                          : null),
                    ],
                    [
                      'District / Municipality',
                      [addressData.district, addressData.municipality].filter(Boolean).join(', ') || null,
                    ],
                    ['City / Locality', addressData.city || addressData.town || addressData.village],
                    ['Postal / ZIP Code', addressData.postcode],
                  ] as [string, string | null | undefined][]
                )
                  .filter(([, value]) => Boolean(value))
                  .map(([label, value]) => (
                    <div
                      key={label}
                      className="flex flex-wrap justify-between gap-x-3 gap-y-0.5 border-b border-stone-100 pb-2 last:border-0 last:pb-0"
                    >
                      <dt className="text-stone-500">{label}</dt>
                      <dd className="font-semibold text-stone-900 text-right">{value}</dd>
                    </div>
                  ))}
              </dl>
            </div>
          )}
        </div>

        {/* Right Column Interactive Map */}
        <div className="lg:col-span-7">
          <MapLibreView
            center={mapCenter}
            zoom={mapZoom}
            markers={
              coords
                ? [
                    {
                      id: 'location-pin',
                      lat: coords.lat,
                      lng: coords.lng,
                      title: getPrimaryAnswer(),
                      draggable: true,
                    },
                  ]
                : []
            }
            onMapClick={handleMapClick}
            onMarkerDragEnd={(id, lat, lng) => handleMapClick(lat, lng)}
            height="560px"
          />
        </div>
      </div>
    </div>
  );
}
