'use client';
import { trackCalculatorModeSelect } from '@/lib/analytics';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  FEATURED_DISTANCES,
  PACE_PRESETS,
  TravelMode,
  buildReferenceRows,
  formatClock,
  formatMinutes,
  formatPace,
  minutesFromMph,
  minutesFromPace,
  mphToPace,
  paceToMph,
  parsePaceInput,
} from '@/lib/tools/miles-to-minutes';

const MODE_LABELS: Record<TravelMode, string> = {
  running: 'Running',
  walking: 'Walking',
  driving: 'Driving',
  cycling: 'Cycling',
};

/**
 * /tools/miles-to-minutes/ — minutes = miles / mph × 60, with running /
 * walking pace (min/mile) and driving/cycling speed (mph) modes, a
 * reference table, and in-page sections for 1 / 5 / 10 / 26.2 miles.
 * The table and sections render on the server too (initial state), so
 * the answers are in the static HTML.
 */
export function MilesToMinutesView() {
  const [mode, setMode] = useState<TravelMode>('running');
  const [milesText, setMilesText] = useState('10');
  const [paceText, setPaceText] = useState('9:00');
  const [mphText, setMphText] = useState('55');

  const miles = Number(milesText);
  const pace = parsePaceInput(paceText);
  const mphInput = Number(mphText);
  const usesPace = mode === 'running' || mode === 'walking';

  const result = useMemo(() => {
    if (usesPace) {
      if (pace === null) return null;
      const minutes = minutesFromPace(miles, pace);
      return minutes === null ? null : { minutes, mph: paceToMph(pace), pace };
    }
    const minutes = minutesFromMph(miles, mphInput);
    return minutes === null ? null : { minutes, mph: mphInput, pace: mphToPace(mphInput) };
  }, [usesPace, pace, miles, mphInput]);

  const referenceRows = useMemo(() => buildReferenceRows([...FEATURED_DISTANCES]), []);
  const presetsForMode = PACE_PRESETS.filter((p) => p.mode === mode);

  const applyPreset = (label: string) => {
    const preset = PACE_PRESETS.find((p) => p.label === label);
    if (!preset) return;
    if (usesPace) {
      const totalSeconds = Math.round(preset.paceMinPerMile * 60);
      setPaceText(`${Math.floor(totalSeconds / 60)}:${String(totalSeconds % 60).padStart(2, '0')}`);
    } else {
      setMphText(String(preset.mph));
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Travel mode">
          {(Object.keys(MODE_LABELS) as TravelMode[]).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              onClick={() => { setMode(m); trackCalculatorModeSelect('miles-to-minutes', m); }}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                mode === m
                  ? 'bg-[#2a6e4e] text-white'
                  : 'border border-[#e0ddd6] bg-white text-[#1a1a18] hover:border-[#2a6e4e]'
              }`}
            >
              {MODE_LABELS[m]}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="text-sm font-semibold text-[#1a1a18]">Distance (miles)</span>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={milesText}
              onChange={(e) => setMilesText(e.target.value)}
              className="w-full rounded-xl border border-[#e0ddd6] bg-white px-4 py-3 text-base text-[#1a1a18] focus:border-[#2a6e4e] focus:outline-none"
            />
          </label>
          {usesPace ? (
            <label className="block space-y-1.5">
              <span className="text-sm font-semibold text-[#1a1a18]">Pace (minutes per mile)</span>
              <input
                type="text"
                inputMode="decimal"
                value={paceText}
                onChange={(e) => setPaceText(e.target.value)}
                placeholder="9:00 or 9.5" aria-label="9:00 or 9.5"
                className="w-full rounded-xl border border-[#e0ddd6] bg-white px-4 py-3 text-base text-[#1a1a18] focus:border-[#2a6e4e] focus:outline-none"
              />
              <span className="block text-xs text-[#737067]">Type 9:30 or 9.5 — both mean nine and a half minutes per mile.</span>
            </label>
          ) : (
            <label className="block space-y-1.5">
              <span className="text-sm font-semibold text-[#1a1a18]">Average speed (mph)</span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={mphText}
                onChange={(e) => setMphText(e.target.value)}
                className="w-full rounded-xl border border-[#e0ddd6] bg-white px-4 py-3 text-base text-[#1a1a18] focus:border-[#2a6e4e] focus:outline-none"
              />
              <span className="block text-xs text-[#737067]">Use your average speed for the whole trip, not the speed limit.</span>
            </label>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {presetsForMode.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => applyPreset(p.label)}
              className="rounded-full border border-[#e0ddd6] bg-[#fcfbf9] px-3 py-1.5 text-xs font-semibold text-[#54524b] hover:border-[#2a6e4e] hover:text-[#235c41]"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-[#c7ded2] bg-[#f4f8f5] p-5" aria-live="polite">
          {result ? (
            <>
              <p className="text-2xl font-serif font-semibold text-[#1a1a18]">
                {miles} {miles === 1 ? 'mile' : 'miles'} takes {formatMinutes(result.minutes)}
                <span className="text-base text-[#54524b]"> ({formatClock(result.minutes)})</span>
              </p>
              <p className="mt-1 text-sm text-[#54524b]">
                {result.minutes.toFixed(1)} minutes total · average speed{' '}
                {result.mph !== null ? `${result.mph.toFixed(1)} mph` : '—'} · pace {formatPace(result.pace)}.
                Formula: minutes = miles ÷ mph × 60.
              </p>
            </>
          ) : (
            <p className="text-sm text-[#54524b]">
              Enter a distance above zero and a {usesPace ? 'pace like 9:00' : 'speed above zero'} to see the time in minutes.
            </p>
          )}
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold text-[#1a1a18]">
          Miles to minutes reference table
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-[#54524b]">
          How long 1, 5, 10, and 26.2 miles (a marathon) take at common walking and running paces
          and cycling and driving speeds. For example, <strong>10 miles at a 9:00-per-mile running
          pace takes 90 minutes</strong>, and 10 miles driving at 55 mph takes about 11 minutes.
          Times assume a steady pace or average speed with no stops.
        </p>
        <div className="overflow-x-auto rounded-xl border border-[#e8e6e1]">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-[#fcfbf9] border-b border-[#e8e6e1] text-[#737067] font-semibold">
                <th className="py-3 px-4">Pace / speed</th>
                {FEATURED_DISTANCES.map((d) => (
                  <th key={d} className="py-3 px-4">{d} {d === 1 ? 'mile' : 'miles'}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0eee8] text-[#54524b]">
              {referenceRows.map((row) => (
                <tr key={row.label}>
                  <td className="py-2.5 px-4 font-medium text-[#1a1a18]">{row.label}</td>
                  {row.minutes.map((m, i) => (
                    <td key={i} className="py-2.5 px-4">
                      {m === null ? '—' : `${formatMinutes(m)} (${m.toFixed(m < 10 ? 1 : 0)} min)`}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {FEATURED_DISTANCES.map((d) => (
        <section key={d} className="space-y-2">
          <h2 className="font-serif text-xl font-semibold text-[#1a1a18]">
            How many minutes is {d} {d === 1 ? 'mile' : 'miles'}?
          </h2>
          <p className="max-w-3xl text-sm leading-relaxed text-[#54524b]">
            {d === 1 &&
              'One mile takes 20 minutes walking at 3 mph, 15 minutes at a brisk 4 mph walk, 10 minutes running at a 10:00 pace, and just over a minute driving at 55 mph (about 1.1 minutes). Your pace in minutes per mile is exactly the time for one mile.'}
            {d === 5 &&
              'Five miles takes 1 h 40 min walking at 3 mph, 50 minutes running at a 10:00 pace, 40 minutes at an 8:00 pace, and about 5.5 minutes driving at 55 mph. A 5-mile run at 9:00 per mile takes 45 minutes.'}
            {d === 10 &&
              'Ten miles in minutes: 200 minutes (3 h 20 min) walking at 3 mph, 100 minutes running at a 10:00 pace, 90 minutes at 9:00 per mile, 80 minutes at 8:00 per mile, 60 minutes at a fast 6:00 pace, and about 11 minutes driving at 55 mph or 24 minutes at 25 mph in city traffic.'}
            {d === 26.2 &&
              'A marathon (26.2 miles) takes 4 h 22 min at a 10:00 pace, 3 h 56 min at 9:00 per mile, 3 h 30 min at 8:00 per mile, and 2 h 37 min at 6:00 per mile. Walking it at 3 mph takes about 8 h 44 min; driving 26.2 miles at 55 mph takes about 29 minutes.'}
          </p>
        </section>
      ))}

      <p className="text-sm text-[#54524b]">
        Measuring a route instead? Plot it point by point with{' '}
        <Link href="/tools/how-far-did-i-run/" className="font-semibold text-[#2a6e4e] hover:underline">How Far Did I Run?</Link>{' '}
        or solve for speed and distance with the{' '}
        <Link href="/tools/speed-distance-time-calculator/" className="font-semibold text-[#2a6e4e] hover:underline">Speed, Distance &amp; Time Calculator</Link>.
      </p>
    </div>
  );
}
