'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Link2, Check, RotateCcw, Plus, Trash2, Eraser } from 'lucide-react';
import { TrustStrip } from '@/components/tools/TrustStrip';
import { US_STATE_PATHS, US_MAP_VIEW_BOX } from '@/lib/geo/us-state-paths';
import {
  MapCategory,
  UsMapShareState,
  encodeUsMapShareState,
  decodeUsMapShareState,
  countFiftyStatesInCategory,
  MAX_MAP_CATEGORIES,
} from '@/lib/geo/us-map-share';
import { downloadFile } from '@/lib/geo/export';

export type UsMapEditorVariant = 'maker' | 'visited';

const UNASSIGNED_FILL = '#f5f3ee';
const STROKE = '#6b675e';

const DEFAULTS: Record<UsMapEditorVariant, UsMapShareState> = {
  maker: {
    title: 'My US Map',
    showLabels: true,
    categories: [
      { label: 'West', color: '#2e6fb7' },
      { label: 'Midwest', color: '#e8a33d' },
      { label: 'South', color: '#0b5c3f' },
      { label: 'Northeast', color: '#c65d3b' },
    ],
    assignments: {},
  },
  visited: {
    title: 'States I Have Visited',
    showLabels: true,
    categories: [
      { label: 'Visited', color: '#16a34a' },
      { label: 'Want to Visit', color: '#f59e0b' },
      { label: 'Not Visited Yet', color: '#d6d3cd' },
    ],
    assignments: {},
  },
};

/**
 * Pre-colored SAMPLE shown before the visitor paints anything, so the
 * tool demonstrates itself instead of opening as a blank beige map.
 * Maker sample = the four Census regions; visited sample = a handful
 * of states. The sample lives OUTSIDE `state.assignments`: it is only
 * merged in for display (see resolveDisplayAssignments), so it can
 * never reach the share URL or the PNG/SVG export, which read `state`
 * alone. The first user paint clears the sample flag.
 */
export const SAMPLE_ASSIGNMENTS: Record<UsMapEditorVariant, Record<string, number>> = {
  maker: Object.fromEntries([
    // West (0)
    ...['WA', 'OR', 'CA', 'NV', 'ID', 'MT', 'WY', 'UT', 'CO', 'AZ', 'NM', 'AK', 'HI'].map(
      (code) => [code, 0] as const
    ),
    // Midwest (1)
    ...['ND', 'SD', 'NE', 'KS', 'MN', 'IA', 'MO', 'WI', 'IL', 'MI', 'IN', 'OH'].map(
      (code) => [code, 1] as const
    ),
    // South (2)
    ...['TX', 'OK', 'AR', 'LA', 'MS', 'AL', 'GA', 'FL', 'SC', 'NC', 'TN', 'KY', 'VA', 'WV', 'MD', 'DE', 'DC'].map(
      (code) => [code, 2] as const
    ),
    // Northeast (3)
    ...['ME', 'NH', 'VT', 'MA', 'RI', 'CT', 'NY', 'NJ', 'PA'].map((code) => [code, 3] as const),
  ]),
  visited: Object.fromEntries([
    ...['CA', 'NV', 'AZ', 'UT', 'CO'].map((code) => [code, 0] as const),
    ...['NY', 'FL', 'HI', 'AK'].map((code) => [code, 1] as const),
  ]),
};

/** Assignments to DISPLAY: the labeled sample until first paint, then the user's own. */
export function resolveDisplayAssignments(
  state: UsMapShareState,
  variant: UsMapEditorVariant,
  isSample: boolean
): Record<string, number> {
  return isSample ? SAMPLE_ASSIGNMENTS[variant] : state.assignments;
}

function escapeXml(text: string): string {
  return text.replace(/[<>&'"]/g, (c) =>
    ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c] as string
  );
}

/** Standalone SVG (title + map + legend) used for both SVG and PNG export. */
export function buildUsMapExportSvg(state: UsMapShareState): string {
  const legendRows = state.categories
    .map((cat, i) => {
      // Export reads the user's state only — never the display sample.
      const count = US_STATE_PATHS.filter((s) => state.assignments[s.code] === i).length;
      const y = 668 + i * 26;
      return `<rect x="24" y="${y - 13}" width="18" height="18" rx="3" fill="${cat.color}" stroke="${STROKE}"/><text x="52" y="${y + 2}" font-family="Arial, sans-serif" font-size="16" fill="#292524">${escapeXml(cat.label)} (${count})</text>`;
    })
    .join('');
  const height = 668 + state.categories.length * 26 + 16;
  const paths = US_STATE_PATHS.map((s) => {
    const idx = state.assignments[s.code];
    const fill = idx === undefined ? UNASSIGNED_FILL : state.categories[idx]?.color || UNASSIGNED_FILL;
    return `<path d="${s.d}" fill="${fill}" stroke="${STROKE}" stroke-width="0.8"><title>${escapeXml(s.name)}</title></path>`;
  }).join('');
  const labels = state.showLabels
    ? US_STATE_PATHS.map(
        (s) =>
          `<text x="${s.labelX}" y="${s.labelY}" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#292524">${s.code}</text>`
      ).join('')
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 ${height}" width="960" height="${height}"><rect width="960" height="${height}" fill="#ffffff"/><text x="480" y="34" text-anchor="middle" font-family="Arial, sans-serif" font-size="26" font-weight="bold" fill="#1c1917">${escapeXml(state.title)}</text><g transform="translate(0,44)">${paths}${labels}</g>${legendRows}<text x="936" y="${height - 14}" text-anchor="end" font-family="Arial, sans-serif" font-size="12" fill="#78716c">Made with GeoMap Suite</text></svg>`;
}

export function UsStateMapEditor({
  variant,
  embed = false,
}: {
  variant: UsMapEditorVariant;
  /** Compact iframe layout: map + paint legend only, no page chrome. */
  embed?: boolean;
}) {
  const defaults = DEFAULTS[variant];
  const [state, setState] = useState<UsMapShareState>(defaults);
  const [activeCategory, setActiveCategory] = useState(0);
  const [eraser, setEraser] = useState(false);
  const [copied, setCopied] = useState(false);
  // Sample coloring until the first user paint. Embeds never show the
  // sample: an embedded map must show the owner's map (or blank), not ours.
  const [isSample, setIsSample] = useState(!embed);
  const hasReadUrl = useRef(false);

  useEffect(() => {
    if (hasReadUrl.current || typeof window === 'undefined') return;
    hasReadUrl.current = true;
    const decoded = decodeUsMapShareState(new URLSearchParams(window.location.search), defaults);
    if (decoded) {
      setState(decoded);
      setIsSample(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const displayAssignments = resolveDisplayAssignments(state, variant, isSample);

  const applyToState = (code: string) => {
    // First paint replaces the sample with the user's own map.
    if (isSample) setIsSample(false);
    setState((prev) => {
      const assignments = { ...prev.assignments };
      if (eraser || assignments[code] === activeCategory) {
        delete assignments[code];
      } else {
        assignments[code] = activeCategory;
      }
      return { ...prev, assignments };
    });
  };

  const updateCategory = (index: number, patch: Partial<MapCategory>) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.map((cat, i) => (i === index ? { ...cat, ...patch } : cat)),
    }));
  };

  const addCategory = () => {
    if (state.categories.length >= MAX_MAP_CATEGORIES) return;
    const palette = ['#9333ea', '#0d9488', '#ea580c', '#0891b2', '#be185d', '#65a30d'];
    setState((prev) => ({
      ...prev,
      categories: [
        ...prev.categories,
        {
          label: `Category ${String.fromCharCode(65 + prev.categories.length)}`,
          color: palette[prev.categories.length % palette.length],
        },
      ],
    }));
  };

  const removeCategory = (index: number) => {
    if (state.categories.length <= 1) return;
    setState((prev) => {
      const assignments: Record<string, number> = {};
      for (const [code, idx] of Object.entries(prev.assignments)) {
        if (idx === index) continue;
        assignments[code] = idx > index ? idx - 1 : idx;
      }
      return {
        ...prev,
        categories: prev.categories.filter((_, i) => i !== index),
        assignments,
      };
    });
    setActiveCategory(0);
  };

  const reset = () => {
    setIsSample(false);
    setState({ ...defaults, categories: state.categories, title: state.title });
    setEraser(false);
    setActiveCategory(0);
  };

  const copyShareLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}?${encodeUsMapShareState(state)}`;
    window.history.replaceState(null, '', url);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // URL is already in the address bar for manual copying.
    }
  };

  const downloadPng = () => {
    const svg = buildUsMapExportSvg(state);
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const scale = 2;
      const canvas = document.createElement('canvas');
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((png) => {
          if (!png) return;
          const pngUrl = URL.createObjectURL(png);
          const link = document.createElement('a');
          link.href = pngUrl;
          link.download = variant === 'visited' ? 'visited-states-map.png' : 'us-map.png';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(pngUrl);
        }, 'image/png');
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const visitedCount = useMemo(
    () => (variant === 'visited' ? countFiftyStatesInCategory(displayAssignments, 0) : 0),
    [variant, displayAssignments]
  );
  const coloredCount = Object.keys(displayAssignments).length;

  const mapSvg = (
    <svg
      viewBox={US_MAP_VIEW_BOX}
      className="h-auto w-full"
      role="group"
      aria-label={`${state.title} — click a state to color it`}
    >
      {US_STATE_PATHS.map((s) => {
        const idx = displayAssignments[s.code];
        const fill = idx === undefined ? UNASSIGNED_FILL : state.categories[idx]?.color || UNASSIGNED_FILL;
        return (
          <path
            key={s.code}
            d={s.d}
            fill={fill}
            stroke={STROKE}
            strokeWidth={0.8}
            tabIndex={0}
            role="button"
            aria-label={`${s.name}${idx === undefined ? ', not colored' : `, ${state.categories[idx]?.label}`}. Activate to ${eraser ? 'clear' : 'paint'}.`}
            className="cursor-pointer outline-none transition-opacity hover:opacity-80 focus:opacity-80"
            onClick={() => applyToState(s.code)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                applyToState(s.code);
              }
            }}
          >
            <title>{s.name}</title>
          </path>
        );
      })}
      {state.showLabels &&
        US_STATE_PATHS.map((s) => (
          <text
            key={`label-${s.code}`}
            x={s.labelX}
            y={s.labelY}
            textAnchor="middle"
            fontSize={11}
            fontWeight="bold"
            fill="#292524"
            pointerEvents="none"
          >
            {s.code}
          </text>
        ))}
    </svg>
  );

  if (embed) {
    return (
      <div className="space-y-2 p-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-base font-extrabold text-stone-900">{state.title}</h1>
          {variant === 'visited' && (
            <span className="text-xs font-semibold text-[#2a6e4e]">
              {visitedCount} of 50 states visited ({((visitedCount / 50) * 100).toFixed(0)}%)
            </span>
          )}
        </div>
        {mapSvg}
        <div className="flex flex-wrap items-center gap-1.5">
          {state.categories.map((cat, i) => {
            const count = US_STATE_PATHS.filter((s) => displayAssignments[s.code] === i).length;
            const isActive = !eraser && activeCategory === i;
            return (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setActiveCategory(i);
                  setEraser(false);
                }}
                aria-pressed={isActive}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                  isActive
                    ? 'border-[#2a6e4e] bg-[#f4f7f4] text-stone-900'
                    : 'border-stone-200 text-stone-600 hover:border-[#2a6e4e]'
                }`}
              >
                <span
                  className="h-3 w-3 rounded-sm border border-stone-300"
                  style={{ backgroundColor: cat.color }}
                />
                {cat.label} ({count})
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setEraser((prev) => !prev)}
            aria-pressed={eraser}
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
              eraser
                ? 'border-[#2a6e4e] bg-[#2a6e4e] text-white'
                : 'border-stone-200 text-stone-600 hover:border-[#2a6e4e]'
            }`}
          >
            <Eraser className="h-3 w-3" /> Eraser
          </button>
          <span className="ml-auto flex gap-1.5">
            <button
              type="button"
              onClick={downloadPng}
              className="inline-flex items-center gap-1 rounded-full border border-stone-200 px-2.5 py-1 text-[11px] font-semibold text-stone-700 hover:border-[#2a6e4e] cursor-pointer"
            >
              <Download className="h-3 w-3" /> PNG
            </button>
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1 rounded-full border border-stone-200 px-2.5 py-1 text-[11px] font-semibold text-stone-700 hover:border-[#2a6e4e] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          </span>
        </div>
        <p className="text-[11px] text-stone-500">
          Click a state to paint it. Alaska, Hawaii and Puerto Rico are insets, not to scale.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <TrustStrip
        dataSource="US Census Bureau Boundary Geometry (Generalized)"
        accuracyMode="50 States + DC + Puerto Rico; AK/HI/PR Insets Not to Scale"
      />

      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-12">
        <div className="order-2 space-y-5 lg:order-1 lg:col-span-4 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:self-start lg:overflow-y-auto lg:pr-1">
          {variant === 'visited' && (
            <div className="rounded-2xl border border-[#2a6e4e]/20 bg-[#f4f7f4] p-6 shadow-xs text-center space-y-2">
              {isSample && (
                <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-800">
                  Sample
                </span>
              )}
              <div className="text-3xl font-extrabold text-stone-900">
                {visitedCount} of 50 states visited
              </div>
              <p className="text-xs text-stone-600">
                {((visitedCount / 50) * 100).toFixed(0)}% of the United States
                {displayAssignments['DC'] === 0 ? ' · plus Washington, DC' : ''}
                {displayAssignments['PR'] === 0 ? ' · plus Puerto Rico' : ''}
              </p>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-200">
                <div
                  className="h-full rounded-full bg-[#16a34a] transition-all"
                  style={{ width: `${(visitedCount / 50) * 100}%` }}
                />
              </div>
              <p className="text-[11px] text-stone-500">
                {isSample
                  ? 'This is a sample map. Click any state to start your own — the sample is not included in downloads or share links.'
                  : 'Click each state you have been to. DC and Puerto Rico can be colored too, but the count above is the 50 states only.'}
              </p>
            </div>
          )}

          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs space-y-4 text-xs">
            <div>
              <label htmlFor="us-map-title" className="font-bold uppercase tracking-wider text-stone-700 text-[11px] block mb-2">
                Map Title
              </label>
              <input
                id="us-map-title"
                type="text"
                value={state.title}
                maxLength={120}
                onChange={(e) => setState((prev) => ({ ...prev, title: e.target.value }))}
                className="min-h-11 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-900 focus:border-[#2a6e4e] focus:outline-none focus:ring-1 focus:ring-[#2a6e4e]"
              />
            </div>

            <div>
              <span className="font-bold uppercase tracking-wider text-stone-700 text-[11px] block mb-2">
                {variant === 'visited' ? 'Legend' : 'Categories (click one, then click states)'}
              </span>
              <ul className="space-y-2">
                {state.categories.map((cat, i) => {
                  const count = US_STATE_PATHS.filter((s) => displayAssignments[s.code] === i).length;
                  const isActive = !eraser && activeCategory === i;
                  return (
                    <li
                      key={i}
                      className={`flex items-center gap-2 rounded-xl border px-2 py-1.5 ${
                        isActive ? 'border-[#2a6e4e] bg-[#f4f7f4]' : 'border-stone-200'
                      }`}
                    >
                      <input
                        type="color"
                        value={cat.color}
                        onChange={(e) => updateCategory(i, { color: e.target.value })}
                        aria-label={`Color for ${cat.label}`}
                        className="h-11 w-11 shrink-0 cursor-pointer rounded border border-stone-200 bg-white p-0.5"
                      />
                      <input
                        type="text"
                        value={cat.label}
                        maxLength={60}
                        onChange={(e) => updateCategory(i, { label: e.target.value })}
                        aria-label={`Label for category ${i + 1}`}
                        className="min-h-11 w-full min-w-0 rounded-lg border border-transparent px-1.5 py-1 text-xs font-semibold text-stone-900 hover:border-stone-200 focus:border-[#2a6e4e] focus:outline-none"
                      />
                      <span className="shrink-0 text-stone-400">{count}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveCategory(i);
                          setEraser(false);
                        }}
                        className={`min-h-11 shrink-0 rounded-lg px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                          isActive ? 'bg-[#2a6e4e] text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                        }`}
                      >
                        {isActive ? 'Painting' : 'Paint'}
                      </button>
                      {variant === 'maker' && state.categories.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeCategory(i)}
                          aria-label={`Remove ${cat.label}`}
                          className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg p-1 text-stone-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
              <div className="mt-2 flex gap-2">
                {variant === 'maker' && (
                  <button
                    type="button"
                    onClick={addCategory}
                    className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-[11px] font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Category
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setEraser((prev) => !prev)}
                  className={`inline-flex min-h-11 items-center gap-1 rounded-xl border px-3 py-1.5 text-[11px] font-semibold cursor-pointer ${
                    eraser
                      ? 'border-[#2a6e4e] bg-[#2a6e4e] text-white'
                      : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
                  }`}
                >
                  <Eraser className="h-3.5 w-3.5" /> Eraser
                </button>
                <label className="ml-auto inline-flex min-h-11 items-center gap-1.5 text-[11px] font-semibold text-stone-600">
                  <input
                    type="checkbox"
                    checked={state.showLabels}
                    onChange={(e) => setState((prev) => ({ ...prev, showLabels: e.target.checked }))}
                    className="h-5 w-5 accent-[#2a6e4e]"
                  />
                  State labels
                </label>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-stone-500">
                {isSample
                  ? 'Sample coloring shown. Click any state to start your own map — the sample never appears in downloads or share links. '
                  : 'Click a state to paint it with the selected category. Click it again (or use the eraser) to clear it. '}
                {coloredCount} of {US_STATE_PATHS.length} areas colored
                (50 states + DC + Puerto Rico).
              </p>
            </div>

            <div className="flex flex-wrap gap-2 border-t border-stone-100 pt-3">
              <button
                type="button"
                onClick={downloadPng}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[#2a6e4e] px-4 py-2 text-xs font-semibold text-white hover:bg-[#23583e] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" /> PNG
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadFile(
                    buildUsMapExportSvg(state),
                    variant === 'visited' ? 'visited-states-map.svg' : 'us-map.svg',
                    'image/svg+xml'
                  )
                }
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" /> SVG
              </button>
              <button
                type="button"
                onClick={copyShareLink}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#2a6e4e]" /> : <Link2 className="h-3.5 w-3.5" />}
                {copied ? 'Link Copied' : 'Copy Share Link'}
              </button>
              <button
                type="button"
                onClick={reset}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
            </div>
          </div>

          <details className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs text-xs">
            <summary className="flex min-h-11 cursor-pointer items-center font-bold uppercase tracking-wider text-stone-700 text-[11px]">
              State List (keyboard-friendly alternative)
            </summary>
            <div className="mt-3 grid grid-cols-2 gap-1.5">
              {US_STATE_PATHS.map((s) => {
                const idx = displayAssignments[s.code];
                return (
                  <button
                    key={s.code}
                    type="button"
                    onClick={() => applyToState(s.code)}
                    aria-pressed={idx !== undefined}
                    className="flex min-h-11 items-center gap-2 rounded-lg border border-stone-200 px-2 py-1.5 text-left hover:border-[#2a6e4e] cursor-pointer"
                  >
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-sm border border-stone-300"
                      style={{ backgroundColor: idx === undefined ? UNASSIGNED_FILL : state.categories[idx]?.color }}
                    />
                    <span className="min-w-0 truncate text-stone-700">
                      {s.name} ({s.code})
                    </span>
                  </button>
                );
              })}
            </div>
          </details>
        </div>

        <div className="order-1 lg:order-2 lg:col-span-8">
          <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
            <h2 className="mb-2 text-center text-lg font-extrabold text-stone-900">{state.title}</h2>
            {mapSvg}
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-stone-100 pt-3 text-xs text-stone-700">
              {isSample && (
                <span className="inline-flex min-h-11 items-center rounded-full bg-amber-100 px-3 text-[11px] font-bold uppercase tracking-wider text-amber-800">
                  Sample
                </span>
              )}
              {state.categories.map((cat, i) => {
                const isActive = !eraser && activeCategory === i;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setActiveCategory(i);
                      setEraser(false);
                    }}
                    aria-pressed={isActive}
                    aria-label={`Paint with ${cat.label}`}
                    className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 font-semibold cursor-pointer ${
                      isActive
                        ? 'border-[#2a6e4e] bg-[#f4f7f4] text-stone-900'
                        : 'border-stone-200 text-stone-600 hover:border-[#2a6e4e]'
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-sm border border-stone-300"
                      style={{ backgroundColor: cat.color }}
                    />
                    {cat.label} ({US_STATE_PATHS.filter((s) => displayAssignments[s.code] === i).length})
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setEraser((prev) => !prev)}
                aria-pressed={eraser}
                className={`inline-flex min-h-11 items-center gap-1 rounded-full border px-3 font-semibold cursor-pointer ${
                  eraser
                    ? 'border-[#2a6e4e] bg-[#2a6e4e] text-white'
                    : 'border-stone-200 text-stone-600 hover:border-[#2a6e4e]'
                }`}
              >
                <Eraser className="h-3.5 w-3.5" /> Eraser
              </button>
            </div>
            {isSample && (
              <p className="mt-2 text-[11px] leading-relaxed text-stone-500">
                Sample map — pick a color above and click a state to make it yours. Downloads and
                share links only ever contain your own coloring.
              </p>
            )}
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-stone-500">
            Alaska, Hawaii, and Puerto Rico are shown as insets and are not to scale. State shapes
            are generalized Census Bureau outlines for coloring and labeling, not survey
            boundaries. Your map is stored only in the share link — nothing is uploaded.
          </p>
        </div>
      </div>
    </div>
  );
}
