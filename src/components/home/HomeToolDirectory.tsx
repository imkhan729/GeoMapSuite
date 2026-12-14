'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { ToolRegistryItem } from '@/lib/tools/registry';
import {
  Search,
  LayoutGrid,
  List,
  ArrowRight,
  Sparkles,
  MapPin,
  Car,
  CircleDot,
  Maximize2,
  Route,
  Compass,
  Mountain,
  Globe2,
  FileCode,
  Crosshair,
  Ruler,
  Building2,
  Sun,
  X,
} from 'lucide-react';

const INITIAL_VISIBLE = 12;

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
  const [showAll, setShowAll] = useState(false);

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

  // Searching or filtering always shows every match; the unfiltered grid starts
  // with a short list. Hidden cards stay in the HTML, so every tool link is crawlable.
  const collapsed = !showAll && !searchQuery.trim() && activeCategory === 'all';

  return (
    <div className="space-y-6">
      {/* Search & Filter Header Container */}
      <div className="rounded-3xl border border-navy-200 bg-white p-5 sm:p-7 shadow-xs space-y-5">
        {/* Top Line: Search Input & View Mode */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-xl">
            <Search className="absolute left-4 top-3.5 h-4 w-4 text-navy-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${tools.length} tools (e.g. radius, what county am i in, drive time, elevation)...`} aria-label={`Search ${tools.length} tools (e.g. radius, what county am i in, drive time, elevation)...`}
              className="w-full rounded-2xl border border-navy-300 bg-navy-50 py-3 pl-11 pr-10 text-xs sm:text-sm text-navy-900 placeholder-navy-400 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-brand-500 transition-all shadow-2xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-3.5 p-0.5 rounded-full hover:bg-navy-200 text-navy-400 hover:text-navy-900 transition-colors"
                title="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 self-start sm:self-auto bg-navy-100 p-1 rounded-xl border border-navy-200">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'grid'
                  ? 'bg-white text-navy-900 shadow-xs'
                  : 'text-navy-500 hover:text-navy-900'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Cards</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('compact')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'compact'
                  ? 'bg-white text-navy-900 shadow-xs'
                  : 'text-navy-500 hover:text-navy-900'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>Compact</span>
            </button>
          </div>
        </div>

        {/* Popular Keywords Quick Pill Bar */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span className="font-semibold text-navy-500">Popular Searches:</span>
          {popularKeywords.map((item) => (
            <button
              key={item.label}
              onClick={() => setSearchQuery(item.query)}
              className={`rounded-lg px-2.5 py-1 transition-all select-none ${
                searchQuery.toLowerCase() === item.query.toLowerCase()
                  ? 'bg-brand-500 text-white font-semibold shadow-xs'
                  : 'bg-navy-100 text-navy-600 hover:bg-navy-200 border border-navy-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Category Tabs Strip */}
        <div className="flex flex-wrap items-center gap-2 border-t border-navy-200/70 pt-4 overflow-x-auto">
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
                  className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all select-none shrink-0 ${
                    isActive
                      ? 'bg-brand-500 text-white shadow-xs'
                      : 'bg-navy-100 text-navy-600 hover:bg-navy-200 border border-navy-200'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-white' : 'text-brand-500'}`} />
                  <span>{info.name}</span>
                  <span
                    className={`ml-1 text-[10px] px-1.5 py-0.5 rounded-full ${
                      isActive ? 'bg-white/20 text-white' : 'bg-navy-200 text-navy-500'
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
      <div className="flex items-center justify-between text-xs text-navy-500 px-1">
        <span>
          Showing <strong>{collapsed ? Math.min(INITIAL_VISIBLE, filteredTools.length) : filteredTools.length}</strong> of {tools.length} interactive tools
          {searchQuery && ` matching "${searchQuery}"`}
          {activeCategory !== 'all' && ` in ${CATEGORY_LABELS[activeCategory].name}`}
        </span>
        {(searchQuery || activeCategory !== 'all') && (
          <button
            onClick={() => {
              setSearchQuery('');
              setActiveCategory('all');
            }}
            className="text-brand-500 font-semibold hover:underline"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Zero Results State */}
      {filteredTools.length === 0 && (
        <div className="rounded-3xl border border-navy-200 bg-white p-12 text-center space-y-3 shadow-xs">
          <p className="text-base font-serif font-semibold text-navy-900">
            No map tools found matching &quot;{searchQuery}&quot;.
          </p>
          <p className="text-xs text-navy-500 max-w-sm mx-auto">
            Try searching for a different keyword like &quot;radius&quot;, &quot;county&quot;, &quot;elevation&quot;, or browse all {tools.length} tools by category.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setActiveCategory('all');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-500 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-600 transition-all shadow-xs"
          >
            View All {tools.length} Tools
          </button>
        </div>
      )}

      {/* View Mode: Cards Grid */}
      {viewMode === 'grid' && filteredTools.length > 0 && (
        <>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 sm:gap-5">
            {filteredTools.map((t, i) => (
              <li
                key={t.slug}
                hidden={collapsed && i >= INITIAL_VISIBLE}
                className="card card-interactive group relative flex flex-col"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold capitalize text-brand-700 ring-1 ring-inset ring-brand-100">
                    {t.category.replace(/-/g, ' ')}
                  </span>
                  {t.badge && (
                    <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-navy-400">
                      {t.badge}
                    </span>
                  )}
                </div>

                <h3 className="heading-3 mt-4 text-navy-900 transition-colors group-hover:text-brand-600">
                  <Link href={`/tools/${t.slug}/`} className="after:absolute after:inset-0 after:rounded-2xl">
                    {t.name}
                  </Link>
                </h3>

                <p className="body-copy-sm mt-2 line-clamp-3 text-navy-600">{t.description}</p>

                <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-brand-600">
                  Open tool
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </li>
            ))}
          </ul>
          {collapsed && filteredTools.length > INITIAL_VISIBLE && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setShowAll(true)}
                className="inline-flex items-center gap-2 rounded-full border border-navy-200 bg-white px-5 py-2.5 text-sm font-semibold text-navy-800 shadow-card transition hover:border-brand-300 hover:text-brand-600"
              >
                Show all {filteredTools.length} tools
                <ArrowRight className="h-4 w-4 rotate-90" aria-hidden="true" />
              </button>
            </div>
          )}
        </>
      )}

      {/* View Mode: Compact List */}
      {viewMode === 'compact' && filteredTools.length > 0 && (
        <div className="rounded-3xl border border-navy-200 bg-white p-6 shadow-xs overflow-hidden">
          <div className="divide-y divide-navy-200">
            {filteredTools.map((t) => (
              <div
                key={t.slug}
                className="group relative flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-3.5 px-3 rounded-xl hover:bg-navy-50 transition-colors"
              >
                <div className="space-y-1 sm:space-y-0 sm:flex sm:items-center sm:gap-4">
                  <span className="font-serif font-bold text-sm text-navy-900 group-hover:text-brand-500 transition-colors min-w-[240px]">
                    <Link href={`/tools/${t.slug}/`} className="after:absolute after:inset-0">
                      {t.name}
                    </Link>
                  </span>
                  <p className="text-xs text-navy-600 line-clamp-1 max-w-xl">
                    {t.description}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto">
                  <span className="text-[11px] font-semibold text-navy-500 bg-navy-100 px-2 py-0.5 rounded-md border border-navy-200">
                    {t.category.replace(/-/g, ' ')}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-500">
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
