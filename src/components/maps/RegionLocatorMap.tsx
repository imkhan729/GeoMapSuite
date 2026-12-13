'use client';

import React, { useRef } from 'react';
import { Download } from 'lucide-react';
import type { RegionReference } from '@/data/maps/region-reference';

const WIDTH = 960;
const HEIGHT = 560;
const PAD = 36;

/**
 * Schematic locator map for region reference pages: numbered markers
 * plotted from approximate capital coordinates (equirectangular).
 * It is deliberately NOT a coastline/boundary map — the page says so
 * and links the blank outline maps for that. Numbers match the tables.
 */
export function RegionLocatorMap({ region }: { region: RegionReference }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const { minLat, maxLat, minLng, maxLng } = region.bounds;
  const project = (lat: number, lng: number) => ({
    x: PAD + ((lng - minLng) / (maxLng - minLng)) * (WIDTH - PAD * 2),
    y: PAD + ((maxLat - lat) / (maxLat - minLat)) * (HEIGHT - PAD * 2),
  });

  const downloadSvg = () => {
    if (!svgRef.current) return;
    const markup = new XMLSerializer().serializeToString(svgRef.current);
    const blob = new Blob([markup], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${region.slug}-locator-map.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <figure className="rounded-2xl border border-[#e8e6e1] bg-white p-3">
      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="block w-full"
        role="img"
        aria-label={`Schematic locator map of the ${region.name}: numbered markers at approximate capital-city locations. Numbers match the tables below.`}
      >
        <rect x={0} y={0} width={WIDTH} height={HEIGHT} fill="#eaf2f5" />
        {/* Graticule every 10 degrees */}
        {Array.from({ length: 20 }, (_, i) => minLng + i * 10)
          .filter((lng) => lng <= maxLng)
          .map((lng) => {
            const { x } = project(minLat, lng);
            return (
              <g key={`lng${lng}`}>
                <line x1={x} y1={PAD} x2={x} y2={HEIGHT - PAD} stroke="#c9dbe2" strokeWidth={1} />
                <text x={x} y={HEIGHT - 12} textAnchor="middle" fontSize={12} fill="#5c6b72">
                  {Math.abs(lng)}°{lng < 0 ? 'W' : lng > 0 ? 'E' : ''}
                </text>
              </g>
            );
          })}
        {Array.from({ length: 10 }, (_, i) => Math.ceil(minLat / 10) * 10 + i * 10)
          .filter((lat) => lat <= maxLat)
          .map((lat) => {
            const { y } = project(lat, minLng);
            return (
              <g key={`lat${lat}`}>
                <line x1={PAD} y1={y} x2={WIDTH - PAD} y2={y} stroke="#c9dbe2" strokeWidth={1} />
                <text x={8} y={y + 4} fontSize={12} fill="#5c6b72">
                  {Math.abs(lat)}°{lat < 0 ? 'S' : 'N'}
                </text>
              </g>
            );
          })}
        {region.places.map((place, i) => {
          const { x, y } = project(place.lat, place.lng);
          return (
            <g key={place.name}>
              <circle cx={x} cy={y} r={11} fill="#2a6e4e" stroke="#ffffff" strokeWidth={1.5} />
              <text x={x} y={y + 4} textAnchor="middle" fontSize={11} fontWeight="bold" fill="#ffffff">
                {i + 1}
              </text>
              <title>{`${i + 1}. ${place.name} — capital ${place.capital}`}</title>
            </g>
          );
        })}
      </svg>
      <figcaption className="flex flex-wrap items-center justify-between gap-3 pt-3">
        <span className="max-w-2xl text-xs leading-relaxed text-[#737067]">
          Schematic locator map: each numbered marker sits at the approximate coordinates of that
          country or territory’s capital (see tables). It shows relative positions only — it is not
          a coastline or boundary map. For printable outlines, use the blank maps linked below.
        </span>
        <button
          type="button"
          onClick={downloadSvg}
          className="print-hidden inline-flex items-center gap-2 rounded-xl border border-[#2a6e4e] px-4 py-2.5 text-sm font-semibold text-[#235c41] hover:bg-[#f4f8f5]"
        >
          <Download className="h-4 w-4" /> Download SVG
        </button>
      </figcaption>
    </figure>
  );
}
