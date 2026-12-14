'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { US_STATE_PATHS, US_MAP_VIEW_BOX } from '@/lib/geo/us-state-paths';

/**
 * Interactive hero mini-map: US states pre-colored by Census region.
 * Clicking (or Enter/Space on a focused state) paints it with the active
 * legend color. Initial render is deterministic, so SSR and first client
 * paint are identical and the aspect-ratio box reserves space (zero CLS).
 */

// US Census Bureau regions. DC is in the South region; Puerto Rico is a
// territory outside the four Census regions, so it starts uncolored.
const REGIONS = [
  {
    name: 'West',
    color: '#2E6FB7',
    codes: ['WA', 'OR', 'CA', 'NV', 'ID', 'MT', 'WY', 'UT', 'CO', 'AZ', 'NM', 'AK', 'HI'],
  },
  {
    name: 'Midwest',
    color: '#E8A33D',
    codes: ['ND', 'SD', 'NE', 'KS', 'MN', 'IA', 'MO', 'WI', 'IL', 'IN', 'MI', 'OH'],
  },
  {
    name: 'South',
    color: '#0B5C3F',
    codes: ['TX', 'OK', 'AR', 'LA', 'MS', 'AL', 'GA', 'FL', 'SC', 'NC', 'VA', 'WV', 'KY', 'TN', 'MD', 'DE', 'DC'],
  },
  {
    name: 'Northeast',
    color: '#C65D3B',
    codes: ['ME', 'NH', 'VT', 'MA', 'RI', 'CT', 'NY', 'NJ', 'PA'],
  },
] as const;

const TERRITORY_FILL = '#F3EFE3'; // land token — PR starts uncolored

const INITIAL_FILLS: Record<string, string> = Object.fromEntries(
  US_STATE_PATHS.map((state) => {
    const region = REGIONS.find((r) => (r.codes as readonly string[]).includes(state.code));
    return [state.code, region ? region.color : TERRITORY_FILL];
  })
);

const REGION_NAME: Record<string, string> = Object.fromEntries(
  REGIONS.flatMap((r) => r.codes.map((code) => [code, r.name]))
);

export function HeroMapDemo() {
  const [fills, setFills] = useState<Record<string, string>>(INITIAL_FILLS);
  const [paint, setPaint] = useState<string>(REGIONS[2].color); // South green
  const [hovered, setHovered] = useState<string | null>(null);

  const changed = useMemo(
    () => US_STATE_PATHS.some((s) => fills[s.code] !== INITIAL_FILLS[s.code]),
    [fills]
  );
  const paintName = REGIONS.find((r) => r.color === paint)?.name ?? 'selected';

  const paintState = (code: string) =>
    setFills((prev) => (prev[code] === paint ? prev : { ...prev, [code]: paint }));

  return (
    <div className="rounded-panel border border-line bg-surface p-4 shadow-map-frame">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-card text-ink">US Map Maker</p>
        <span className="inline-flex min-h-[32px] items-center rounded-chip bg-brand-tint px-3 text-caption font-bold text-brand">
          Try it — click a state
        </span>
      </div>

      <div className="relative aspect-[960/600] w-full overflow-hidden rounded-card bg-map-water">
        <svg
          viewBox={US_MAP_VIEW_BOX}
          className="block h-full w-full"
          role="group"
          aria-label="Interactive demo map of the United States, colored by Census region. Activate a state to paint it."
        >
          {US_STATE_PATHS.map((state) => {
            const region = REGION_NAME[state.code];
            const label = region
              ? `${state.name}, ${region} region. Activate to paint it with the ${paintName} color.`
              : `${state.name} (territory, outside the four Census regions). Activate to paint it.`;
            return (
              <path
                key={state.code}
                d={state.d}
                fill={fills[state.code]}
                stroke="#FFFFFF"
                strokeWidth={1.4}
                strokeLinejoin="round"
                tabIndex={0}
                role="button"
                aria-label={label}
                className="gms-hero-state"
                onClick={() => paintState(state.code)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    paintState(state.code);
                  }
                }}
                onMouseEnter={() => setHovered(state.name)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(state.name)}
                onBlur={() => setHovered(null)}
              >
                <title>{region ? `${state.name} — ${region}` : `${state.name} — territory`}</title>
              </path>
            );
          })}
        </svg>
        <span aria-hidden="true" className="gms-coord absolute bottom-2 left-3 text-ink-2">
          39.8°N&nbsp;&nbsp;98.6°W
        </span>
        <span aria-hidden="true" className="gms-coord absolute bottom-2 right-3 font-semibold text-ink-2">
          {hovered ?? ''}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="mr-1 text-caption font-semibold text-ink-2">Paint:</span>
        {REGIONS.map((region) => {
          const active = paint === region.color;
          return (
            <button
              key={region.name}
              type="button"
              aria-pressed={active}
              aria-label={`Paint with ${region.name} color`}
              onClick={() => setPaint(region.color)}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-chip border px-2.5 text-caption font-semibold transition-colors ${
                active
                  ? 'border-brand bg-brand-tint text-ink'
                  : 'border-line bg-surface text-ink-2 hover:border-brand hover:text-ink'
              }`}
            >
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 rounded-[4px] border border-white shadow-card"
                style={{ backgroundColor: region.color }}
              />
              {region.name}
            </button>
          );
        })}
        {changed && (
          <button
            type="button"
            onClick={() => setFills(INITIAL_FILLS)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-chip px-2.5 text-caption font-semibold text-brand transition-colors hover:bg-brand-tint"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        )}
      </div>

      <Link
        href="/tools/us-map-maker/"
        className="mt-1 inline-flex min-h-[44px] items-center gap-1.5 text-small font-bold text-brand transition-colors hover:text-brand-hover"
      >
        Open the full US Map Maker
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  );
}
