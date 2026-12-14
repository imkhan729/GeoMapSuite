'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Star, History, X } from 'lucide-react';
import { ToolThumb } from '@/components/tools/ToolThumb';

/**
 * Recently-used + favorites retention, stored only in the visitor's browser.
 *
 * Storage contract (shared with the tool-page template, which records visits):
 *   localStorage 'gms-recent-tools'   — JSON array of tool slugs,
 *                                       most-recent-first, max 8
 *   localStorage 'gms-favorite-tools' — JSON array of tool slugs, max 8
 * No account, no server copy. Empty state renders nothing.
 */
export const RECENT_TOOLS_KEY = 'gms-recent-tools';
export const FAVORITE_TOOLS_KEY = 'gms-favorite-tools';
const MAX_STORED = 8;
const CHANGE_EVENT = 'gms-tools-storage-changed';

export function readStoredSlugs(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.filter((v): v is string => typeof v === 'string'))].slice(0, MAX_STORED);
  } catch {
    return [];
  }
}

function writeStoredSlugs(key: string, slugs: string[]) {
  try {
    window.localStorage.setItem(key, JSON.stringify(slugs.slice(0, MAX_STORED)));
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
  } catch {
    // Storage unavailable (private mode etc.) — retention just stays off.
  }
}

/** Record a tool visit, most-recent-first, de-duplicated, max 8. */
export function recordRecentTool(slug: string) {
  if (typeof window === 'undefined') return;
  const next = [slug, ...readStoredSlugs(RECENT_TOOLS_KEY).filter((s) => s !== slug)];
  writeStoredSlugs(RECENT_TOOLS_KEY, next);
}

export function toggleFavoriteTool(slug: string): string[] {
  const current = readStoredSlugs(FAVORITE_TOOLS_KEY);
  const next = current.includes(slug)
    ? current.filter((s) => s !== slug)
    : [slug, ...current];
  writeStoredSlugs(FAVORITE_TOOLS_KEY, next);
  return next.slice(0, MAX_STORED);
}

function useStoredSlugs(key: string): string[] {
  const [slugs, setSlugs] = useState<string[]>([]);
  useEffect(() => {
    const sync = () => setSlugs(readStoredSlugs(key));
    sync();
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, [key]);
  return slugs;
}

/** Star toggle for catalog cards. Sits above stretched-link overlays. */
export function FavoriteButton({ slug, name }: { slug: string; name: string }) {
  const favorites = useStoredSlugs(FAVORITE_TOOLS_KEY);
  const isFavorite = favorites.includes(slug);
  return (
    <button
      type="button"
      aria-pressed={isFavorite}
      aria-label={isFavorite ? `Remove ${name} from favorites` : `Save ${name} as a favorite`}
      title={isFavorite ? 'Remove from favorites' : 'Save as favorite'}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavoriteTool(slug);
      }}
      className="relative z-10 inline-flex h-11 w-11 items-center justify-center rounded-chip text-ink-3 transition-colors hover:bg-brand-tint hover:text-brand"
    >
      <Star
        className="h-5 w-5"
        fill={isFavorite ? '#D97706' : 'none'}
        stroke={isFavorite ? '#D97706' : 'currentColor'}
        aria-hidden="true"
      />
    </button>
  );
}

export interface RecentToolItem {
  slug: string;
  name: string;
  category: string;
}

function ToolRow({
  title,
  icon,
  tools,
  onClear,
}: {
  title: string;
  icon: React.ReactNode;
  tools: RecentToolItem[];
  onClear?: () => void;
}) {
  if (tools.length === 0) return null;
  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-h3 text-ink">
          {icon}
          {title}
        </h2>
        {onClear && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-input px-2 text-caption font-semibold text-ink-3 transition-colors hover:text-ink"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            Clear
          </button>
        )}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tools.map((tool) => (
          <div
            key={tool.slug}
            className="group relative overflow-hidden rounded-card border border-line bg-surface shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
          >
            <ToolThumb slug={tool.slug} category={tool.category} className="block h-20 w-full" />
            <div className="flex items-center justify-between gap-2 px-4 py-2">
              <h3 className="text-card text-ink group-hover:text-brand">
                <Link
                  href={`/tools/${tool.slug}/`}
                  onClick={() => recordRecentTool(tool.slug)}
                  className="after:absolute after:inset-0"
                >
                  {tool.name}
                </Link>
              </h3>
              <FavoriteButton slug={tool.slug} name={tool.name} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RecentTools({ tools }: { tools: RecentToolItem[] }) {
  const recentSlugs = useStoredSlugs(RECENT_TOOLS_KEY);
  const favoriteSlugs = useStoredSlugs(FAVORITE_TOOLS_KEY);

  const bySlug = new Map(tools.map((t) => [t.slug, t]));
  const resolve = (slugs: string[]) =>
    slugs.map((s) => bySlug.get(s)).filter((t): t is RecentToolItem => Boolean(t));

  const recent = resolve(recentSlugs);
  const favorites = resolve(favoriteSlugs);

  const clearRecent = useCallback(() => writeStoredSlugs(RECENT_TOOLS_KEY, []), []);

  // No fake empty state: first-time visitors simply don't see this section.
  if (recent.length === 0 && favorites.length === 0) return null;

  return (
    <section aria-label="Your tools" className="space-y-8">
      <ToolRow
        title="Pick up where you left off"
        icon={<History className="h-5 w-5 text-brand" aria-hidden="true" />}
        tools={recent}
        onClear={clearRecent}
      />
      <ToolRow
        title="Your favorites"
        icon={<Star className="h-5 w-5 text-accent" aria-hidden="true" />}
        tools={favorites}
      />
    </section>
  );
}
