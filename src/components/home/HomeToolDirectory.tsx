'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { ToolRegistryItem } from '@/lib/tools/registry';
import { ToolThumb } from '@/components/tools/ToolThumb';
import { FavoriteButton, recordRecentTool } from './RecentTools';
import {
  Search,
  LayoutGrid,
  List,
  ArrowRight,
  Sparkles,
  MapPin,
  Compass,
  Mountain,
  FileCode,
  Crosshair,
  Ruler,
  X,
} from 'lucide-react';

interface Props {
  tools: ToolRegistryItem[];
}

type CategoryTab = 'all' | 'measurement' | 'location' | 'coordinates' | 'cartography' | 'data' | 'reference';

const CATEGORY_LABELS: Record<CategoryTab, { name: string; icon: React.ElementType }> = {
  all: { name: 'All Tools', icon: Sparkles },
  location: { name: 'Location & Counties', icon: MapPin },
  measurement: { name: 'Distance & Area', icon: Ruler },
  coordinates: { name: 'Coordinates & GPS', icon: Crosshair },
  cartography: { name: 'Map Makers', icon: Compass },
  reference: { name: 'Elevation & Sun', icon: Mountain },
  data: { name: 'GIS & Formats', icon: FileCode },
};

export function HomeToolDirectory({ tools }: Props) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryTab>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'compact'>('grid');

  // Fast popular keywords
  const popularKeywords = [
    { label: 'Drive Time Map', query: 'drive time' },
    { label: 'What County Am I In?', query: 'county' },
    { label: 'Map Radius Tool', query: 'radius' },
    { label: 'Distance Calculator', query: 'distance' },
    { label: 'Map Area (Acres)', query: 'area' },
    { label: 'Lat/Long Finder', query: 'latitude' },
    { label: 'Elevation Finder', query: 'elevation' },
    { label: 'US County Map', query: 'county map' },
  ];

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: tools.length };
    tools.forEach((t) => {
      counts[t.category] = (counts[t.category] || 0) + 1;
    });
    return counts;
  }, [tools]);

  const filteredTools = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    return tools.filter((t) => {
      // Category match
      if (activeCategory !== 'all') {
        if (activeCategory === 'location' && t.category !== 'location') return false;
        if (activeCategory === 'measurement' && t.category !== 'measurement') return false;
        if (activeCategory === 'coordinates' && t.category !== 'coordinates') return false;
        if (activeCategory === 'cartography' && t.category !== 'cartography') return false;
        if (activeCategory === 'reference' && t.category !== 'reference' && t.category !== 'geographic-lines') return false;
        if (activeCategory === 'data' && t.category !== 'data') return false;
      }

      // Search query match
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.shortName.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.primaryKeyword.toLowerCase().includes(q) ||
        t.secondaryKeywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [tools, searchQuery, activeCategory]);

  return (
    <div className="space-y-6">
      {/* Search & Filter Header Container */}
      <div className="rounded-panel border border-line bg-surface p-5 sm:p-7 shadow-card space-y-5">
        {/* Top Line: Search Input & View Mode */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-xl">
            <Search className="absolute left-4 top-3.5 h-4 w-4 text-ink-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${tools.length} tools (e.g. radius, what county am i in, drive time, elevation)...`}
              className="min-h-[52px] w-full rounded-[12px] border border-line bg-paper py-3 pl-11 pr-12 text-small text-ink placeholder-ink-3 shadow-card transition-all focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/25"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-1 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-chip text-ink-3 transition-colors hover:bg-line hover:text-ink"
                title="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 self-start sm:self-auto bg-paper p-1 rounded-xl border border-line">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`flex min-h-[44px] items-center gap-1.5 rounded-input px-3 text-xs font-semibold transition-all ${
                viewMode === 'grid'
                  ? 'bg-surface text-ink shadow-card'
                  : 'text-ink-3 hover:text-ink'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Cards</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('compact')}
              className={`flex min-h-[44px] items-center gap-1.5 rounded-input px-3 text-xs font-semibold transition-all ${
                viewMode === 'compact'
                  ? 'bg-surface text-ink shadow-card'
                  : 'text-ink-3 hover:text-ink'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>Compact</span>
            </button>
          </div>
        </div>

        {/* Popular Keywords Quick Pill Bar */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span className="font-semibold text-ink-3">Popular Searches:</span>
          {popularKeywords.map((item) => (
            <button
              key={item.label}
              onClick={() => setSearchQuery(item.query)}
              className={`inline-flex min-h-[44px] select-none items-center rounded-chip px-3 text-small transition-all ${
                searchQuery.toLowerCase() === item.query.toLowerCase()
                  ? 'bg-brand text-white font-semibold shadow-card'
                  : 'bg-paper text-ink-2 hover:bg-brand-tint border border-line'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Category Tabs Strip */}
        <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4 overflow-x-auto">
          {(['all', 'location', 'measurement', 'coordinates', 'cartography', 'reference', 'data'] as CategoryTab[]).map(
            (tab) => {
              const info = CATEGORY_LABELS[tab];
              const Icon = info.icon;
              const isActive = activeCategory === tab;
              const count = categoryCounts[tab] || (tab === 'reference' ? (categoryCounts['reference'] || 0) + (categoryCounts['geographic-lines'] || 0) : 0);

              return (
                <button
                  key={tab}
                  onClick={() => setActiveCategory(tab)}
                  className={`flex min-h-[44px] shrink-0 select-none items-center gap-1.5 rounded-chip px-3.5 text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-brand text-white shadow-card'
                      : 'bg-paper text-ink-2 hover:bg-brand-tint border border-line'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-white' : 'text-brand'}`} />
                  <span>{info.name}</span>
                  <span
                    className={`ml-1 text-[10px] px-1.5 py-0.5 rounded-full ${
                      isActive ? 'bg-surface/20 text-white' : 'bg-line text-ink-3'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            }
          )}
        </div>
      </div>

      {/* Results Meta Info */}
      <div className="flex items-center justify-between text-xs text-ink-3 px-1">
        <span>
          Showing <strong>{filteredTools.length}</strong> of {tools.length} interactive tools
          {searchQuery && ` matching "${searchQuery}"`}
          {activeCategory !== 'all' && ` in ${CATEGORY_LABELS[activeCategory].name}`}
        </span>
        {(searchQuery || activeCategory !== 'all') && (
          <button
            onClick={() => {
              setSearchQuery('');
              setActiveCategory('all');
            }}
            className="inline-flex min-h-[44px] items-center rounded-input px-2 font-semibold text-brand hover:underline"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Zero Results State */}
      {filteredTools.length === 0 && (
        <div className="rounded-panel border border-line bg-surface p-12 text-center space-y-3 shadow-card">
          <p className="text-h3 text-ink">
            No map tools found matching &quot;{searchQuery}&quot;.
          </p>
          <p className="text-xs text-ink-3 max-w-sm mx-auto">
            Try searching for a different keyword like &quot;radius&quot;, &quot;county&quot;, &quot;elevation&quot;, or browse all {tools.length} tools by category.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setActiveCategory('all');
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-input bg-brand px-4 text-small font-bold text-white shadow-card transition-colors hover:bg-brand-hover"
          >
            View All {tools.length} Tools
          </button>
        </div>
      )}

      {/* View Mode: Cards Grid */}
      {viewMode === 'grid' && filteredTools.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTools.map((t) => (
            <div
              key={t.slug}
              className="group relative flex flex-col overflow-hidden rounded-card border border-line bg-surface shadow-card transition-all hover:-translate-y-0.5 hover:border-brand hover:shadow-card-hover"
            >
              <div className="relative">
                <ToolThumb slug={t.slug} category={t.category} className="block aspect-[16/7] w-full" />
                <div className="absolute right-1 top-1 rounded-chip bg-surface/90 shadow-card">
                  <FavoriteButton slug={t.slug} name={t.name} />
                </div>
              </div>
              <div className="flex flex-1 flex-col p-5">
              <div className="space-y-3">
                {/* Header row: Badge and category */}
                <div className="flex items-center justify-between text-xs">
                  <span className="rounded-md bg-brand-tint px-2.5 py-1 text-[11px] font-semibold capitalize text-brand">
                    {t.category.replace(/-/g, ' ')}
                  </span>
                  {t.badge && (
                    <span className="rounded-md bg-paper border border-line px-2 py-0.5 text-[10px] font-bold text-ink-3 uppercase tracking-wide">
                      {t.badge}
                    </span>
                  )}
                </div>

                {/* Tool Name */}
                <h3 className="text-card text-ink transition-colors group-hover:text-brand">
                  <Link
                    href={`/tools/${t.slug}/`}
                    onClick={() => recordRecentTool(t.slug)}
                    className="after:absolute after:inset-0"
                  >
                    {t.name}
                  </Link>
                </h3>

                {/* Readable Description */}
                <p className="line-clamp-2 text-small text-ink-2">
                  {t.description}
                </p>

                {/* Keywords Chips */}
                {t.secondaryKeywords.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {t.secondaryKeywords.slice(0, 2).map((kw) => (
                      <span
                        key={kw}
                        className="rounded-md bg-paper px-2 py-0.5 text-[10px] text-ink-3 border border-line"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="h-5" aria-hidden="true" />

              {/* Bottom Action Footer */}
              <div className="mt-auto flex items-center justify-between border-t border-line pt-3.5 text-xs font-semibold text-brand">
                <span className="inline-flex items-center gap-1">
                  <span>Open Tool</span>
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
                <span className="text-[11px] font-normal text-ink-3">Browser · Free</span>
              </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* View Mode: Compact List */}
      {viewMode === 'compact' && filteredTools.length > 0 && (
        <div className="rounded-panel border border-line bg-surface p-6 shadow-card overflow-hidden">
          <div className="divide-y divide-line">
            {filteredTools.map((t) => (
              <div
                key={t.slug}
                className="group relative flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-3.5 px-3 rounded-xl hover:bg-paper transition-colors"
              >
                <div className="space-y-1 sm:space-y-0 sm:flex sm:items-center sm:gap-4">
                  <span className="min-w-[240px] text-small font-bold text-ink transition-colors group-hover:text-brand">
                    <Link
                      href={`/tools/${t.slug}/`}
                      onClick={() => recordRecentTool(t.slug)}
                      className="after:absolute after:inset-0"
                    >
                      {t.name}
                    </Link>
                  </span>
                  <p className="text-xs text-ink-2 line-clamp-1 max-w-xl">
                    {t.description}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto">
                  <span className="text-[11px] font-semibold text-ink-3 bg-paper px-2 py-0.5 rounded-md border border-line">
                    {t.category.replace(/-/g, ' ')}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand">
                    <span>Launch</span>
                    <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
