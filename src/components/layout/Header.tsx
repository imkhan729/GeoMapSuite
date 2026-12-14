'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, Menu, X, ChevronDown, ArrowRight, MapPin } from 'lucide-react';
import { CommandPalette } from './CommandPalette';
import { TOOLS_MENU, MAPS_MENU } from '@/data/navigation';

type MenuId = 'tools' | 'maps';

interface HeaderProps {
  /** Passed from the server layout so the full tool registry stays out of the client bundle. */
  toolCount: number;
  blankMapCount: number;
}

const navLinkClass =
  'rounded-lg px-3 py-2 text-sm font-medium text-navy-600 transition-colors hover:bg-navy-100 hover:text-navy-900';

export function Header({ toolCount, blankMapCount }: HeaderProps) {
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState<MenuId | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<MenuId>('tools');
  const [shortcutLabel, setShortcutLabel] = useState('Ctrl K');

  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const triggerRefs = useRef<Record<MenuId, HTMLButtonElement | null>>({ tools: null, maps: null });

  const closeAll = useCallback(() => {
    setOpenMenu(null);
    setIsMobileMenuOpen(false);
  }, []);

  // Close menus on route change.
  useEffect(() => {
    closeAll();
  }, [pathname, closeAll]);

  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) setShortcutLabel('⌘K');
  }, []);

  // Global shortcuts: ⌘K / Ctrl+K and "/" open search; Escape closes menus.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        !!target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((open) => !open);
        closeAll();
      } else if (e.key === '/' && !typing) {
        e.preventDefault();
        setIsSearchOpen(true);
        closeAll();
      } else if (e.key === 'Escape') {
        setOpenMenu((current) => {
          if (current) triggerRefs.current[current]?.focus();
          return null;
        });
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeAll]);

  // Close desktop menu on outside click.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setOpenMenu(null);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  // Lock page scroll behind the mobile drawer.
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isMobileMenuOpen]);

  const hoverOpen = (menu: MenuId) => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    setOpenMenu(menu);
  };
  const hoverClose = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setOpenMenu(null), 180);
  };

  const isActive = (prefix: string) => pathname?.startsWith(prefix);

  const menuTrigger = (menu: MenuId, label: string, activePrefix: string) => (
    <button
      ref={(el) => {
        triggerRefs.current[menu] = el;
      }}
      type="button"
      aria-expanded={openMenu === menu}
      aria-controls={`${menu}-menu`}
      onClick={() => setOpenMenu(openMenu === menu ? null : menu)}
      className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
        openMenu === menu || isActive(activePrefix)
          ? 'bg-brand-50 text-brand-600'
          : 'text-navy-600 hover:bg-navy-100 hover:text-navy-900'
      }`}
    >
      {label}
      <ChevronDown
        aria-hidden="true"
        className={`h-3.5 w-3.5 opacity-70 transition-transform duration-150 ${openMenu === menu ? 'rotate-180' : ''}`}
      />
    </button>
  );

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-lg focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      <header
        ref={headerRef}
        className="sticky top-0 z-50 w-full border-b border-navy-200/80 bg-navy-50/85 backdrop-blur-md supports-[backdrop-filter]:bg-navy-50/75"
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-2 no-underline" aria-label="GeoMap Suite home">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-white shadow-sm">
              <MapPin className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <span className="font-serif text-[21px] leading-none">
              <span className="font-bold text-navy-900">GeoMap</span>{' '}
              <span className="font-medium text-brand-500">Suite</span>
            </span>
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-0.5 md:flex">
            <div onMouseEnter={() => hoverOpen('tools')} onMouseLeave={hoverClose}>
              {menuTrigger('tools', 'Tools', '/tools/')}
            </div>
            <div onMouseEnter={() => hoverOpen('maps')} onMouseLeave={hoverClose}>
              {menuTrigger('maps', 'Maps', '/maps/')}
            </div>
            <Link href="/states/" className={navLinkClass} aria-current={isActive('/states/') ? 'page' : undefined}>
              US States
            </Link>
            <Link href="/guides/" className={`${navLinkClass} hidden lg:inline-flex`} aria-current={isActive('/guides/') ? 'page' : undefined}>
              Guides
            </Link>
            <Link href="/blog/" className={navLinkClass} aria-current={isActive('/blog/') ? 'page' : undefined}>
              Blog
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="flex h-10 items-center gap-2 rounded-xl border border-navy-200 bg-white px-3 text-sm text-navy-500 shadow-xs transition-colors hover:border-navy-300 hover:text-navy-900 md:w-56 lg:w-64"
              aria-label="Search tools and maps"
              aria-keyshortcuts="Control+K Meta+K /"
            >
              <Search className="h-4 w-4 shrink-0 text-navy-400" aria-hidden="true" />
              <span className="hidden flex-1 text-left md:inline">Search tools…</span>
              <kbd className="hidden rounded-md border border-navy-200 bg-navy-100 px-1.5 py-0.5 font-sans text-[11px] font-semibold text-navy-500 md:inline">
                {shortcutLabel}
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen((open) => !open);
                setOpenMenu(null);
              }}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-navy-200 bg-white text-navy-900 hover:bg-navy-100 md:hidden"
              aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-menu"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Desktop mega menus. Always in the DOM (hidden when closed) so every
            page links to every tool and key map for crawlers. */}
        <div
          id="tools-menu"
          hidden={openMenu !== 'tools'}
          onMouseEnter={() => hoverOpen('tools')}
          onMouseLeave={hoverClose}
          className="absolute inset-x-0 top-16 z-50 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-navy-200 bg-white shadow-xl animate-fade-in max-md:!hidden"
        >
          <div className="mx-auto max-w-7xl px-6 py-7">
            <div className="grid grid-cols-3 gap-x-8 gap-y-6 lg:grid-cols-6">
              {TOOLS_MENU.map((category) => (
                <div key={category.label}>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-brand-500">{category.label}</p>
                  <ul className="space-y-0.5">
                    {category.tools.map((tool) => (
                      <li key={tool.href}>
                        <Link
                          href={tool.href}
                          className="-mx-2 block rounded-md px-2 py-1.5 text-[13px] leading-snug text-navy-700 transition-colors hover:bg-brand-50 hover:text-brand-600"
                        >
                          {tool.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-navy-100 pt-4">
              <p className="text-xs text-navy-500">{toolCount} free geographic calculators, converters and map makers. No sign-up.</p>
              <Link href="/tools/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-500 hover:underline">
                All {toolCount} tools <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        <div
          id="maps-menu"
          hidden={openMenu !== 'maps'}
          onMouseEnter={() => hoverOpen('maps')}
          onMouseLeave={hoverClose}
          className="absolute inset-x-0 top-16 z-50 border-b border-navy-200 bg-white shadow-xl animate-fade-in max-md:!hidden"
        >
          <div className="mx-auto max-w-7xl px-6 py-7">
            <div className="grid grid-cols-4 gap-8">
              {MAPS_MENU.map((category) => (
                <div key={category.label}>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-brand-500">{category.label}</p>
                  <ul className="space-y-0.5">
                    {category.maps.map((mapItem) => (
                      <li key={mapItem.href}>
                        <Link
                          href={mapItem.href}
                          className={`-mx-2 block rounded-md px-2 py-1.5 text-[13px] leading-snug transition-colors hover:bg-brand-50 ${
                            mapItem.all ? 'font-semibold text-brand-500' : 'text-navy-700 hover:text-brand-600'
                          }`}
                        >
                          {mapItem.name}
                          {mapItem.all && ' →'}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-navy-100 pt-4">
              <p className="text-xs text-navy-500">Printable blank map outlines as SVG, PNG and PDF for classrooms and cartography.</p>
              <Link href="/maps/blank/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-500 hover:underline">
                All {blankMapCount} blank maps <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        {/* Mobile drawer */}
        <div
          id="mobile-menu"
          hidden={!isMobileMenuOpen}
          className="h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-navy-200 bg-white px-4 pb-10 pt-4 md:!hidden"
        >
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-navy-100 p-1" role="tablist" aria-label="Menu sections">
            {(['tools', 'maps'] as const).map((section) => (
              <button
                key={section}
                type="button"
                role="tab"
                aria-selected={mobileSection === section}
                onClick={() => setMobileSection(section)}
                className={`rounded-lg py-2.5 text-sm font-semibold transition-colors ${
                  mobileSection === section ? 'bg-white text-brand-600 shadow-sm' : 'text-navy-600'
                }`}
              >
                {section === 'tools' ? `Tools (${toolCount})` : `Maps (${blankMapCount})`}
              </button>
            ))}
          </div>

          <div className="mt-5 space-y-6" role="tabpanel">
            {mobileSection === 'tools' ? (
              <>
                <Link href="/tools/" className="flex items-center justify-between rounded-xl bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-600">
                  Browse all tools <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                {TOOLS_MENU.map((cat) => (
                  <div key={cat.label}>
                    <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-accent-tan">{cat.label}</p>
                    <ul className="divide-y divide-navy-100">
                      {cat.tools.map((t) => (
                        <li key={t.href}>
                          <Link href={t.href} className="block py-3 text-[15px] text-navy-800">
                            {t.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </>
            ) : (
              <>
                <Link href="/maps/blank/" className="flex items-center justify-between rounded-xl bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-600">
                  Browse all blank maps <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                {MAPS_MENU.map((cat) => (
                  <div key={cat.label}>
                    <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-accent-tan">{cat.label}</p>
                    <ul className="divide-y divide-navy-100">
                      {cat.maps
                        .filter((m) => !m.all)
                        .map((m) => (
                          <li key={m.href}>
                            <Link href={m.href} className="block py-3 text-[15px] text-navy-800">
                              {m.name}
                            </Link>
                          </li>
                        ))}
                    </ul>
                  </div>
                ))}
              </>
            )}
          </div>

          <div className="mt-8 grid grid-cols-2 gap-2 border-t border-navy-100 pt-5 text-sm font-medium">
            {[
              ['/states/', 'US States'],
              ['/guides/', 'Guides'],
              ['/blog/', 'Blog'],
              ['/about/', 'About'],
            ].map(([href, label]) => (
              <Link key={href} href={href} className="rounded-lg border border-navy-200 px-3 py-2.5 text-center text-navy-700">
                {label}
              </Link>
            ))}
          </div>
        </div>
      </header>

      <CommandPalette isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
}
