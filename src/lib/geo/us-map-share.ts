/**
 * Compact URL share-state encoding for the US map maker / visited states
 * tools. Assignments are one character per unit (US_STATE_PATHS order):
 * '0' = unassigned, '1'..'9','a'.. = category index + 1.
 * Category labels/colors and the title ride in separate params.
 */
import { US_STATE_PATHS, US_FIFTY_STATE_CODES } from './us-state-paths';

export interface MapCategory {
  label: string;
  color: string;
}

export interface UsMapShareState {
  title: string;
  showLabels: boolean;
  categories: MapCategory[];
  /** state code -> category index */
  assignments: Record<string, number>;
}

const CHARSET = '0123456789abcdefghijklmnopqrstuvwxyz';
export const MAX_MAP_CATEGORIES = CHARSET.length - 1;

export function encodeAssignments(assignments: Record<string, number>): string {
  return US_STATE_PATHS.map((state) => {
    const idx = assignments[state.code];
    if (idx === undefined || idx < 0 || idx >= MAX_MAP_CATEGORIES) return '0';
    return CHARSET[idx + 1];
  }).join('');
}

export function decodeAssignments(encoded: string, categoryCount: number): Record<string, number> {
  const assignments: Record<string, number> = {};
  US_STATE_PATHS.forEach((state, i) => {
    const ch = encoded[i];
    if (!ch || ch === '0') return;
    const idx = CHARSET.indexOf(ch) - 1;
    if (idx >= 0 && idx < categoryCount) assignments[state.code] = idx;
  });
  return assignments;
}

function encodeCategories(categories: MapCategory[]): string {
  const json = JSON.stringify(categories.map((c) => [c.label, c.color]));
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeCategories(encoded: string): MapCategory[] | null {
  try {
    const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (!Array.isArray(parsed)) return null;
    const categories = parsed
      .filter(
        (item): item is [string, string] =>
          Array.isArray(item) &&
          typeof item[0] === 'string' &&
          typeof item[1] === 'string' &&
          /^#[0-9a-fA-F]{6}$/.test(item[1])
      )
      .slice(0, MAX_MAP_CATEGORIES)
      .map(([label, color]) => ({ label: label.slice(0, 60), color }));
    return categories.length ? categories : null;
  } catch {
    return null;
  }
}

/** Builds the query string (no leading '?') for a shareable map URL. */
export function encodeUsMapShareState(state: UsMapShareState): string {
  const params = new URLSearchParams();
  params.set('m', encodeAssignments(state.assignments));
  params.set('c', encodeCategories(state.categories));
  if (state.title.trim()) params.set('t', state.title.trim().slice(0, 120));
  if (!state.showLabels) params.set('labels', '0');
  return params.toString();
}

/**
 * Parses share params over a fallback state. Returns null when the params
 * carry no map data at all (so callers keep their defaults untouched).
 */
export function decodeUsMapShareState(
  params: URLSearchParams,
  fallback: UsMapShareState
): UsMapShareState | null {
  const encoded = params.get('m');
  if (!encoded) return null;
  const categories = decodeCategories(params.get('c') || '') || fallback.categories;
  return {
    title: (params.get('t') || fallback.title).slice(0, 120),
    showLabels: params.get('labels') !== '0',
    categories,
    assignments: decodeAssignments(encoded, categories.length),
  };
}

/** Count of the 50 states assigned to a category index (DC/PR excluded). */
export function countFiftyStatesInCategory(
  assignments: Record<string, number>,
  categoryIndex: number
): number {
  return US_FIFTY_STATE_CODES.filter((code) => assignments[code] === categoryIndex).length;
}
