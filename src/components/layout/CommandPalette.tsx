'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Compass, Map as MapIcon, FileText, X, CornerDownLeft, Loader2 } from 'lucide-react';
import { MAPS_MENU } from '@/data/navigation';
import { rankSearchItems, type SearchItem } from '@/lib/search/rank';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

const STATIC_ITEMS: SearchItem[] = [
  ...MAPS_MENU.flatMap((cat) =>
    cat.maps
      .filter((m) => !m.all)
      .map((m) => ({
        kind: 'map' as const,
        title: `${m.name} blank map`,
        subtitle: `Printable ${cat.label.toLowerCase()} outline · SVG, PNG, PDF`,
        href: m.href,
        keywords: [m.name, 'blank map', 'printable', 'outline', cat.label],
      })),
  ),
  { kind: 'page', title: 'All blank maps', subtitle: 'Printable map library', href: '/maps/blank/', keywords: ['maps', 'printable', 'outline'] },
  { kind: 'page', title: 'US states & counties', subtitle: 'County lists, FIPS codes and seats for every state', href: '/states/', keywords: ['county', 'fips', 'state'] },
  { kind: 'page', title: 'Guides', subtitle: 'How-to guides for map tools', href: '/guides/', keywords: ['how to', 'tutorial'] },
  { kind: 'page', title: 'Glossary', subtitle: 'Geographic terms explained', href: '/glossary/', keywords: ['definition', 'term'] },
  { kind: 'page', title: 'Blog', subtitle: 'Geospatial articles and datasets', href: '/blog/', keywords: ['articles'] },
];

const ICONS = { tool: Compass, map: MapIcon, page: FileText } as const;

export function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [toolItems, setToolItems] = useState<SearchItem[] | null>(null);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // Load the tool index only when search is first opened.
  useEffect(() => {
    if (!isOpen || toolItems) return;
    let cancelled = false;
    import('@/lib/tools/registry').then(({ getAllTools }) => {
      if (cancelled) return;
      setToolItems(
        getAllTools().map((t) => ({
          kind: 'tool' as const,
          title: t.name,
          subtitle: t.description,
          href: `/tools/${t.slug}/`,
          keywords: [t.shortName, t.primaryKeyword, ...t.secondaryKeywords],
          badge: t.badge,
        })),
      );
    });
    return () => {
      cancelled = true;
    };
  }, [isOpen, toolItems]);

  const results = useMemo(
    () => rankSearchItems([...(toolItems ?? []), ...STATIC_ITEMS], query, 12),
    [toolItems, query],
  );

  // Reset, focus, lock scroll, and restore focus on close.
  useEffect(() => {
    if (!isOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    setQuery('');
    setSelectedIndex(0);
    requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, [isOpen]);

  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${selectedIndex}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  if (!isOpen) return null;

  const go = (item: SearchItem) => {
    onClose();
    router.push(item.href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      onClose();
    } else if (e.key === 'ArrowDown' && results.length) {
      e.preventDefault();
      setSelectedIndex((i) => (i + 1) % results.length);
    } else if (e.key === 'ArrowUp' && results.length) {
      e.preventDefault();
      setSelectedIndex((i) => (i - 1 + results.length) % results.length);
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      e.preventDefault();
      go(results[selectedIndex]);
    } else if (e.key === 'Tab') {
      // Keep focus inside the dialog.
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>('input, button, a[href]');
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  const activeId = results[selectedIndex] ? `search-option-${selectedIndex}` : undefined;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center bg-navy-950/50 px-3 pt-[8dvh] backdrop-blur-sm animate-fade-in sm:pt-[12dvh]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Search GeoMap Suite"
        onKeyDown={onKeyDown}
        className="flex max-h-[80dvh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-navy-200 bg-white shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-navy-200 px-4">
          <Search className="h-5 w-5 shrink-0 text-brand-500" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            role="combobox"
            aria-expanded="true"
            aria-controls="search-results"
            aria-activedescendant={activeId}
            aria-autocomplete="list"
            aria-label="Search tools, maps and pages"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Search tools, maps, pages…"
            className="h-14 w-full bg-transparent text-base text-navy-900 placeholder:text-navy-400 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            autoComplete="off"
            spellCheck={false}
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-navy-400 hover:bg-navy-100 hover:text-navy-700"
            aria-label="Close search"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <ul id="search-results" ref={listRef} role="listbox" aria-label="Results" className="flex-1 overflow-y-auto p-2">
          {!toolItems && (
            <li className="flex items-center gap-2 px-3 py-2 text-xs text-navy-500" aria-live="polite">
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> Loading tools…
            </li>
          )}
          {results.map((item, index) => {
            const Icon = ICONS[item.kind];
            const selected = index === selectedIndex;
            return (
              <li
                key={item.href}
                id={`search-option-${index}`}
                data-index={index}
                role="option"
                aria-selected={selected}
                onClick={() => go(item)}
                onMouseMove={() => setSelectedIndex(index)}
                className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 ${
                  selected ? 'bg-brand-50' : ''
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                    selected ? 'bg-brand-500 text-white' : 'bg-navy-100 text-navy-600'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold text-navy-900">{item.title}</span>
                    {item.badge && (
                      <span className="rounded-full bg-brand-100 px-1.5 py-0.5 text-[10px] font-bold text-brand-800">{item.badge}</span>
                    )}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-navy-500">{item.subtitle}</span>
                </span>
                {selected && <CornerDownLeft className="h-4 w-4 shrink-0 text-brand-500" aria-hidden="true" />}
              </li>
            );
          })}
          {toolItems && results.length === 0 && (
            <li className="px-3 py-10 text-center text-sm text-navy-500">
              No results for &ldquo;{query}&rdquo;. Try &ldquo;radius&rdquo;, &ldquo;county&rdquo; or &ldquo;elevation&rdquo;.
            </li>
          )}
        </ul>

        <div className="hidden items-center gap-4 border-t border-navy-100 bg-navy-50 px-4 py-2 text-[11px] text-navy-500 sm:flex">
          <span>
            <kbd className="rounded border border-navy-200 bg-white px-1 font-sans">↑</kbd>{' '}
            <kbd className="rounded border border-navy-200 bg-white px-1 font-sans">↓</kbd> navigate
          </span>
          <span>
            <kbd className="rounded border border-navy-200 bg-white px-1 font-sans">↵</kbd> open
          </span>
          <span>
            <kbd className="rounded border border-navy-200 bg-white px-1 font-sans">esc</kbd> close
          </span>
        </div>
      </div>
    </div>
  );
}
