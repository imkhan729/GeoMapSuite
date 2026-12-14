'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Search, Compass, ChevronRight, X } from 'lucide-react';

export interface ToolItem {
  name: string;
  href: string;
  scope: 'us-only' | 'worldwide' | 'regional';
  desc: string;
  category: string;
}

export interface ToolCategorySection {
  id: string;
  title: string;
  tools: ToolItem[];
}

interface ToolsDirectoryClientProps {
  sections: ToolCategorySection[];
}

export function ToolsDirectoryClient({ sections }: ToolsDirectoryClientProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');

  // Flatten tools for search
  const allTools = useMemo(() => {
    return sections.flatMap((sec) =>
      sec.tools.map((t) => ({
        ...t,
        categoryTitle: sec.title,
        categoryId: sec.id,
      }))
    );
  }, [sections]);

  // Filter tools based on search query and category
  const filteredSections = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return sections
      .filter((sec) => activeCategory === 'all' || sec.id === activeCategory)
      .map((sec) => {
        const matchingTools = sec.tools.filter((tool) => {
          if (!query) return true;
          return (
            tool.name.toLowerCase().includes(query) ||
            tool.desc.toLowerCase().includes(query) ||
            sec.title.toLowerCase().includes(query)
          );
        });

        return {
          ...sec,
          tools: matchingTools,
        };
      })
      .filter((sec) => sec.tools.length > 0);
  }, [sections, searchQuery, activeCategory]);

  const totalFilteredCount = filteredSections.reduce((acc, sec) => acc + sec.tools.length, 0);

  return (
    <div className="space-y-8">
      {/* Search and Category Filter Toolbar */}
      <div className="space-y-4 pt-2">
        <div className="relative max-w-xl">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-navy-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tools by name, function, or keyword..." aria-label="Search tools by name, function, or keyword"
            className="w-full pl-10 pr-10 py-2.5 bg-white border border-navy-200 rounded-xl text-sm text-navy-900 placeholder-navy-500 focus:outline-none focus:border-accent-tan focus:ring-1 focus:ring-accent-tan shadow-2xs transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-navy-500 hover:text-navy-900"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Category Pill Filters */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-b border-navy-200 pb-4 overflow-x-auto">
          <button
            onClick={() => setActiveCategory('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
              activeCategory === 'all'
                ? 'bg-navy-900 text-white shadow-2xs'
                : 'bg-white border border-navy-200 text-[#4a4843] hover:bg-[#f5f4f0] hover:border-navy-300'
            }`}
          >
            All Tools ({allTools.length})
          </button>
          {sections.map((sec) => (
            <button
              key={sec.id}
              onClick={() => setActiveCategory(sec.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-all ${
                activeCategory === sec.id
                  ? 'bg-navy-900 text-white shadow-2xs'
                  : 'bg-white border border-navy-200 text-[#4a4843] hover:bg-[#f5f4f0] hover:border-navy-300'
              }`}
            >
              {sec.title} ({sec.tools.length})
            </button>
          ))}
        </div>
      </div>

      {/* No results message */}
      {filteredSections.length === 0 && (
        <div className="rounded-2xl border border-dashed border-navy-300 bg-white p-12 text-center">
          <Compass className="mx-auto h-8 w-8 text-navy-500 mb-3" />
          <h3 className="text-base font-semibold text-navy-900">No tools found</h3>
          <p className="text-xs text-navy-500 mt-1">
            No tools matched your query &quot;{searchQuery}&quot;. Try adjusting your search term or view all tools.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setActiveCategory('all');
            }}
            className="mt-4 rounded-lg bg-brand-500 px-4 py-2 text-xs font-medium text-white hover:bg-brand-600 transition-colors"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Render Categorized Sections */}
      {filteredSections.map((section) => (
        <section key={section.id} className="space-y-4">
          <div className="flex items-baseline justify-between border-b border-[#f0eee8] pb-2">
            <h2 className="font-serif text-[20px] font-semibold tracking-tight text-navy-900">
              {section.title}
            </h2>
            <span className="text-xs text-navy-500 font-normal">
              {section.tools.length} {section.tools.length === 1 ? 'tool' : 'tools'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {section.tools.map((tool) => (
              <div key={tool.href} className="card card-interactive group relative flex flex-col !p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="heading-3 text-navy-900 transition-colors group-hover:text-brand-600">
                    <Link href={tool.href} className="after:absolute after:inset-0 after:rounded-2xl">
                      {tool.name}
                    </Link>
                  </h3>
                  <span
                    className={`mt-0.5 shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
                      tool.scope === 'us-only'
                        ? 'bg-sky-50 text-sky-800 ring-sky-100'
                        : 'bg-brand-50 text-brand-700 ring-brand-100'
                    }`}
                  >
                    {tool.scope === 'us-only' ? 'US only' : tool.scope === 'regional' ? 'Regional' : 'Worldwide'}
                  </span>
                </div>
                <p className="body-copy-sm mt-2 text-navy-600">{tool.desc}</p>
                <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-brand-600">
                  Open tool
                  <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
