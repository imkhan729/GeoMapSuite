'use client';

import { useEffect } from 'react';

/** localStorage key holding a JSON array of recently used tool slugs (MRU first). */
export const RECENT_TOOLS_KEY = 'gms-recent-tools';
export const RECENT_TOOLS_MAX = 8;

/**
 * Records the current tool in localStorage on mount so the homepage /
 * catalog can offer a "recently used" row. Stores slugs only — no
 * inputs, coordinates, or results ever leave (or enter) this list.
 */
export function RecentToolRecorder({ slug }: { slug: string }) {
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(RECENT_TOOLS_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      const previous = Array.isArray(parsed)
        ? parsed.filter((item): item is string => typeof item === 'string')
        : [];
      const next = [slug, ...previous.filter((item) => item !== slug)].slice(0, RECENT_TOOLS_MAX);
      window.localStorage.setItem(RECENT_TOOLS_KEY, JSON.stringify(next));
    } catch {
      // Private mode / storage disabled: recent-tools is a nicety, never an error.
    }
  }, [slug]);

  return null;
}
