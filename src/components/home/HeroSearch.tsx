'use client';

import React, { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Search } from 'lucide-react';
import { recordRecentTool } from './RecentTools';

export interface HeroSearchTool {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  category: string;
}

/**
 * Hero search: inline filtering of the tool registry (top 6), linking
 * straight to tool pages. The Ctrl K chip focuses the input (the header
 * command palette has no global opener to dispatch to).
 */
export function HeroSearch({
  tools,
  blankMapCount,
}: {
  tools: HeroSearchTool[];
  blankMapCount: number;
}) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const results = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return [];
    const scored = tools
      .map((tool) => {
        const name = tool.name.toLowerCase();
        const haystack = [
          name,
          tool.shortName.toLowerCase(),
          tool.primaryKeyword.toLowerCase(),
          tool.description.toLowerCase(),
          ...tool.secondaryKeywords.map((k) => k.toLowerCase()),
        ];
        let score = -1;
        if (name.startsWith(q)) score = 4;
        else if (name.includes(q)) score = 3;
        else if (tool.primaryKeyword.toLowerCase().includes(q)) score = 2;
        else if (haystack.some((h) => h.includes(q))) score = 1;
        return { tool, score };
      })
      .filter((r) => r.score >= 0)
      .sort((a, b) => b.score - a.score || a.tool.name.localeCompare(b.tool.name));
    return scored.slice(0, 6).map((r) => r.tool);
  }, [tools, query]);

  const showResults = open && query.trim().length > 0;

  const goTo = (slug: string) => {
    recordRecentTool(slug);
    router.push(`/tools/${slug}/`);
  };

  return (
    <div className="relative">
      <label htmlFor="hero-tool-search" className="sr-only">
        Search {tools.length} free map tools and {blankMapCount} printable blank maps
      </label>
      <Search
        className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-3"
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        id="hero-tool-search"
        type="search"
        role="combobox"
        aria-expanded={showResults}
        aria-controls="hero-tool-results"
        aria-activedescendant={activeIndex >= 0 ? `hero-tool-option-${activeIndex}` : undefined}
        autoComplete="off"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
          setActiveIndex(-1);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && results.length > 0) {
            e.preventDefault();
            setActiveIndex((i) => (i + 1) % results.length);
          } else if (e.key === 'ArrowUp' && results.length > 0) {
            e.preventDefault();
            setActiveIndex((i) => (i <= 0 ? results.length - 1 : i - 1));
          } else if (e.key === 'Enter' && results.length > 0) {
            e.preventDefault();
            goTo(results[activeIndex >= 0 ? activeIndex : 0].slug);
          } else if (e.key === 'Escape') {
            setOpen(false);
            setActiveIndex(-1);
          }
        }}
        placeholder={`Search ${tools.length} tools & ${blankMapCount} blank maps — try “radius” or “ZIP code”`}
        className="h-14 w-full rounded-[12px] border border-line bg-surface pl-12 pr-24 text-body text-ink shadow-card placeholder:text-ink-3 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25"
      />
      <button
        type="button"
        aria-label="Focus tool search (Ctrl K)"
        onClick={() => inputRef.current?.focus()}
        className="absolute right-2.5 top-1/2 inline-flex min-h-[44px] -translate-y-1/2 items-center gap-1 rounded-input border border-line bg-paper px-2.5 text-caption font-semibold text-ink-2 transition-colors hover:border-brand hover:text-brand"
      >
        <kbd aria-hidden="true" className="font-sans">Ctrl</kbd>
        <kbd aria-hidden="true" className="font-sans">K</kbd>
      </button>

      {showResults && (
        <div className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-panel border border-line bg-surface shadow-card-hover">
          {results.length > 0 ? (
            <ul id="hero-tool-results" role="listbox" aria-label="Matching tools" className="max-h-[22rem] overflow-y-auto py-2">
              {results.map((tool, i) => (
                <li
                  key={tool.slug}
                  id={`hero-tool-option-${i}`}
                  role="option"
                  aria-selected={i === activeIndex}
                >
                  <Link
                    href={`/tools/${tool.slug}/`}
                    onClick={() => recordRecentTool(tool.slug)}
                    onMouseEnter={() => setActiveIndex(i)}
                    className={`flex min-h-[44px] items-center justify-between gap-3 px-4 py-2.5 ${
                      i === activeIndex ? 'bg-brand-tint' : 'bg-surface'
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-small font-bold text-ink">{tool.name}</span>
                      <span className="block truncate text-caption text-ink-3">{tool.description}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-4 text-small text-ink-2">
              No tool matches “{query.trim()}”.{' '}
              <Link href="/tools/" className="font-bold text-brand hover:text-brand-hover">
                Browse all {tools.length} tools
              </Link>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
