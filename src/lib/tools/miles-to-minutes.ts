/**
 * Pure miles-to-minutes math for /tools/miles-to-minutes/.
 *
 * Core formula: minutes = miles / mph * 60.
 * Running/walking pace (minutes per mile) is the reciprocal view:
 * minutes = miles * paceMinPerMile, and mph = 60 / paceMinPerMile.
 * All functions return null for non-positive or non-finite inputs so the
 * UI can show a validation message instead of Infinity/NaN.
 */

export type TravelMode = 'running' | 'walking' | 'driving' | 'cycling';

export interface PacePreset {
  label: string;
  mode: TravelMode;
  /** Exactly one of mph / paceMinPerMile is the authored value. */
  mph: number;
  paceMinPerMile: number;
}

function positive(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}

/** minutes = miles / mph * 60. Null when inputs are not positive. */
export function minutesFromMph(miles: number, mph: number): number | null {
  if (!positive(miles) || !positive(mph)) return null;
  return (miles / mph) * 60;
}

/** minutes = miles * pace (min/mile). Null when inputs are not positive. */
export function minutesFromPace(miles: number, paceMinPerMile: number): number | null {
  if (!positive(miles) || !positive(paceMinPerMile)) return null;
  return miles * paceMinPerMile;
}

/** mph = 60 / pace. Null when pace is not positive. */
export function paceToMph(paceMinPerMile: number): number | null {
  if (!positive(paceMinPerMile)) return null;
  return 60 / paceMinPerMile;
}

/** pace (min/mile) = 60 / mph. Null when mph is not positive. */
export function mphToPace(mph: number): number | null {
  if (!positive(mph)) return null;
  return 60 / mph;
}

/** Parse a pace typed as "9", "9.5", or "9:30" into decimal min/mile. */
export function parsePaceInput(raw: string): number | null {
  const text = raw.trim();
  if (!text) return null;
  const colon = /^(\d+):([0-5]?\d)$/.exec(text);
  if (colon) {
    const value = Number(colon[1]) + Number(colon[2]) / 60;
    return positive(value) ? value : null;
  }
  const value = Number(text);
  return positive(value) ? value : null;
}

/** Format decimal minutes as "45 min", "1 h 30 min", or "2 h 5 min 30 s" style. */
export function formatMinutes(totalMinutes: number | null): string {
  if (totalMinutes === null || !Number.isFinite(totalMinutes) || totalMinutes < 0) return '—';
  const totalSeconds = Math.round(totalMinutes * 60);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) return s > 0 && m === 0 ? `${h} h ${s} s` : `${h} h ${m} min`;
  if (m > 0) return s > 0 ? `${m} min ${s} s` : `${m} min`;
  return `${s} s`;
}

/** Format decimal minutes as a clock-style duration "1:30:00" / "45:00". */
export function formatClock(totalMinutes: number | null): string {
  if (totalMinutes === null || !Number.isFinite(totalMinutes) || totalMinutes < 0) return '—';
  const totalSeconds = Math.round(totalMinutes * 60);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m);
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

/** Format a pace in decimal min/mile as "9:30 /mi". */
export function formatPace(paceMinPerMile: number | null): string {
  if (paceMinPerMile === null || !positive(paceMinPerMile)) return '—';
  const totalSeconds = Math.round(paceMinPerMile * 60);
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, '0')} /mi`;
}

function preset(label: string, mode: TravelMode, mph: number): PacePreset {
  return { label, mode, mph, paceMinPerMile: 60 / mph };
}
function pacePreset(label: string, mode: TravelMode, paceMinPerMile: number): PacePreset {
  return { label, mode, mph: 60 / paceMinPerMile, paceMinPerMile };
}

/** Common paces/speeds used by the reference table and preset buttons. */
export const PACE_PRESETS: PacePreset[] = [
  pacePreset('Walking 20:00 /mi (3 mph)', 'walking', 20),
  pacePreset('Brisk walking 15:00 /mi (4 mph)', 'walking', 15),
  pacePreset('Easy running 12:00 /mi', 'running', 12),
  pacePreset('Running 10:00 /mi', 'running', 10),
  pacePreset('Running 9:00 /mi', 'running', 9),
  pacePreset('Running 8:00 /mi', 'running', 8),
  pacePreset('Running 7:00 /mi', 'running', 7),
  pacePreset('Running 6:00 /mi', 'running', 6),
  preset('Cycling 12 mph', 'cycling', 12),
  preset('Cycling 15 mph', 'cycling', 15),
  preset('Driving 25 mph (city)', 'driving', 25),
  preset('Driving 35 mph', 'driving', 35),
  preset('Driving 45 mph', 'driving', 45),
  preset('Driving 55 mph', 'driving', 55),
  preset('Driving 65 mph (highway)', 'driving', 65),
  preset('Driving 70 mph (highway)', 'driving', 70),
];

export interface ReferenceRow {
  label: string;
  mode: TravelMode;
  mph: number;
  paceMinPerMile: number;
  /** Minutes for each requested distance, same order as `distances`. */
  minutes: (number | null)[];
}

/** Build the reference table: minutes for each distance at each preset. */
export function buildReferenceRows(distances: number[]): ReferenceRow[] {
  return PACE_PRESETS.map((p) => ({
    label: p.label,
    mode: p.mode,
    mph: p.mph,
    paceMinPerMile: p.paceMinPerMile,
    minutes: distances.map((d) => minutesFromMph(d, p.mph)),
  }));
}

/** Distances covered by in-page sections (no programmatic child pages). */
export const FEATURED_DISTANCES = [1, 5, 10, 26.2] as const;
