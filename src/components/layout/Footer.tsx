import React from 'react';
import Link from 'next/link';
import { ShieldCheck, MapPin, Sparkles, ArrowRight } from 'lucide-react';
import { getAllTools } from '@/lib/tools/registry';
import { getAllBlankMaps } from '@/data/maps/blank-maps-registry';

export function Footer() {
  const currentYear = new Date().getFullYear();
  const toolCount = getAllTools().length;
  const blankMapCount = getAllBlankMaps().length;

  return (
    <footer className="gms-graticule-dark bg-brand-ink text-on-dark-2">
      {/* Pre-footer CTA band — continuous with the dark footer (blueprint A) */}
      <div className="gms-contours border-b border-white/10">
        <div className="mx-auto flex max-w-container flex-col items-start gap-6 px-4 py-12 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-h2 text-on-dark">Make your first map in under a minute.</h2>
            <p className="mt-2 text-body text-on-dark-2">Free forever. No sign-up, no watermark.</p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link
              href="/tools/us-map-maker/"
              className="inline-flex h-[52px] items-center justify-center rounded-input bg-on-dark px-7 text-[15px] font-bold text-brand-ink transition-colors hover:bg-white"
            >
              Open the US Map Maker
            </Link>
            <Link
              href="/maps/blank/"
              className="inline-flex h-[52px] items-center justify-center rounded-input border-[1.5px] border-on-dark-2/60 px-7 text-[15px] font-bold text-on-dark transition-colors hover:border-on-dark hover:bg-white/5"
            >
              Browse printable maps
            </Link>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-container px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand & Mission Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="inline-flex shrink-0 items-baseline gap-1 whitespace-nowrap overflow-visible px-0.5 no-underline transition-opacity hover:opacity-90">
              <span className="font-serif text-2xl font-bold text-on-dark">
                GeoMap
              </span>
              <span className="font-serif text-2xl font-medium text-map-amber">
                Suite
              </span>
            </Link>
            <p className="max-w-sm text-small text-on-dark-2">
              Free interactive map tools and printable blank maps. Built on open data from OpenStreetMap, US Census Bureau, Natural Earth, and Copernicus DEM. Calculations run in your browser — no sign-up required. Address search uses a geocoding provider; see our privacy policy for analytics details.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2 text-caption text-on-dark-2">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-map-teal" />
                <span>No coordinate storage</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-map-teal" />
                <span>Open-data powered</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-map-amber" />
                <span>{toolCount} tools &amp; {blankMapCount} maps</span>
              </div>
            </div>
          </div>

          {/* Column 1: Popular Free Tools */}
          <div>
            <h3 className="gms-eyebrow text-on-dark">Tools</h3>
            <ul className="mt-3 space-y-1 text-small">
              <li>
                <Link href="/tools/drive-time-map/" className="inline-block py-1 text-on-dark-2 transition-colors hover:text-white">
                  Drive Time Map (Approximate)
                </Link>
              </li>
              <li>
                <Link href="/tools/what-county-am-i-in/" className="inline-block py-1 text-on-dark-2 transition-colors hover:text-white">
                  What County Am I In?
                </Link>
              </li>
              <li>
                <Link href="/tools/map-radius/" className="inline-block py-1 text-on-dark-2 transition-colors hover:text-white">
                  Map Radius Tool
                </Link>
              </li>
              <li>
                <Link href="/tools/map-drawer/" className="inline-block py-1 text-on-dark-2 transition-colors hover:text-white">
                  Map Drawer
                </Link>
              </li>
              <li>
                <Link href="/tools/coordinates-to-address/" className="inline-block py-1 text-on-dark-2 transition-colors hover:text-white">
                  Coordinates to Address
                </Link>
              </li>
              <li>
                <Link href="/tools/distance-between-places/" className="inline-block py-1 text-on-dark-2 transition-colors hover:text-white">
                  Distance Calculator
                </Link>
              </li>
              <li>
                <Link href="/tools/latitude-longitude-finder/" className="inline-block py-1 text-on-dark-2 transition-colors hover:text-white">
                  Lat/Lng Finder
                </Link>
              </li>
              <li>
                <Link href="/tools/elevation-finder/" className="inline-block py-1 text-on-dark-2 transition-colors hover:text-white">
                  Elevation Profile
                </Link>
              </li>
              <li>
                <Link href="/tools/us-time-zone-map/" className="inline-block py-1 text-on-dark-2 transition-colors hover:text-white">
                  US Time Zone Map
                </Link>
              </li>
              <li>
                <Link href="/tools/world-time-zone-map/" className="inline-block py-1 text-on-dark-2 transition-colors hover:text-white">
                  World Time Zone Map
                </Link>
              </li>
              <li className="pt-1">
                <Link href="/tools/" className="inline-flex min-h-[44px] items-center gap-1 text-caption font-bold text-map-amber hover:underline">
                  All {toolCount} tools <ArrowRight className="h-3 w-3" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Printable Blank Maps */}
          <div>
            <h3 className="gms-eyebrow text-on-dark">Printable maps</h3>
            <ul className="mt-3 space-y-1 text-small">
              <li>
                <Link href="/maps/blank/united-states/" className="inline-block py-1 text-on-dark-2 transition-colors hover:text-white">
                  United States
                </Link>
              </li>
              <li>
                <Link href="/maps/blank/world/" className="inline-block py-1 text-on-dark-2 transition-colors hover:text-white">
                  World Map
                </Link>
              </li>
              <li>
                <Link href="/maps/blank/europe/" className="inline-block py-1 text-on-dark-2 transition-colors hover:text-white">
                  Europe
                </Link>
              </li>
              <li>
                <Link href="/maps/blank/california/" className="inline-block py-1 text-on-dark-2 transition-colors hover:text-white">
                  California
                </Link>
              </li>
              <li>
                <Link href="/maps/blank/texas/" className="inline-block py-1 text-on-dark-2 transition-colors hover:text-white">
                  Texas
                </Link>
              </li>
              <li>
                <Link href="/maps/blank/japan/" className="inline-block py-1 text-on-dark-2 transition-colors hover:text-white">
                  Japan
                </Link>
              </li>
              <li>
                <Link href="/maps/blank/france/" className="inline-block py-1 text-on-dark-2 transition-colors hover:text-white">
                  France
                </Link>
              </li>
              <li>
                <Link href="/maps/blank/australia/" className="inline-block py-1 text-on-dark-2 transition-colors hover:text-white">
                  Australia
                </Link>
              </li>
              <li className="pt-1">
                <Link href="/maps/blank/" className="inline-flex min-h-[44px] items-center gap-1 text-caption font-bold text-map-amber hover:underline">
                  All {blankMapCount} blank maps <ArrowRight className="h-3 w-3" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Studies, Data & Trust */}
          <div>
            <h3 className="gms-eyebrow text-on-dark">Learn, about &amp; sources</h3>
            <ul className="mt-3 space-y-1 text-small">
              <li>
                <Link href="/states/" className="inline-block py-1 text-on-dark-2 transition-colors hover:text-white">
                  Counties by State
                </Link>
              </li>
              <li>
                <Link href="/blog/" className="inline-block py-1 text-on-dark-2 transition-colors hover:text-white">
                  Blog & Geospatial Insights
                </Link>
              </li>
              <li>
                <Link href="/tools/country-size-comparison/" className="inline-block py-1 text-on-dark-2 transition-colors hover:text-white">
                  Country Size Comparison
                </Link>
              </li>
              <li>
                <Link href="/glossary/" className="inline-block py-1 text-on-dark-2 transition-colors hover:text-white">
                  Geographic Glossary
                </Link>
              </li>
              <li>
                <Link href="/methodology/" className="inline-block py-1 text-on-dark-2 transition-colors hover:text-white">
                  Methodology & Math
                </Link>
              </li>
              <li>
                <Link href="/data-sources/" className="inline-block py-1 text-on-dark-2 transition-colors hover:text-white">
                  Data Sources & Licenses
                </Link>
              </li>
              <li>
                <Link href="/editorial-policy/" className="inline-block py-1 text-on-dark-2 transition-colors hover:text-white">
                  Editorial Policy
                </Link>
              </li>
              <li>
                <Link href="/corrections/" className="inline-block py-1 text-on-dark-2 transition-colors hover:text-white">
                  Corrections & Updates
                </Link>
              </li>
              <li>
                <Link href="/contact/" className="inline-block py-1 text-on-dark-2 transition-colors hover:text-white">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/about/" className="inline-block py-1 text-on-dark-2 transition-colors hover:text-white">
                  About GeoMap Suite
                </Link>
              </li>
              <li>
                <Link href="/privacy/" className="inline-block py-1 text-on-dark-2 transition-colors hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms/" className="inline-block py-1 text-on-dark-2 transition-colors hover:text-white">
                  Terms of Use
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Descriptive state/county links (county pages otherwise only
            linked from the /states/ hub) */}
        <nav aria-label="US counties by state" className="mt-10 border-t border-white/10 pt-6 text-small text-on-dark-2">
          <span className="font-semibold text-on-dark">US counties by state:</span>{' '}
          <Link href="/states/texas/counties/" className="transition-colors hover:text-white">Texas counties list &amp; FIPS</Link>
          {' · '}
          <Link href="/states/california/counties/" className="transition-colors hover:text-white">California counties list &amp; FIPS</Link>
          {' · '}
          <Link href="/states/florida/counties/" className="transition-colors hover:text-white">Florida counties list &amp; FIPS</Link>
          {' · '}
          <Link href="/states/new-york/counties/" className="transition-colors hover:text-white">New York counties list &amp; FIPS</Link>
          {' · '}
          <Link href="/states/" className="font-bold text-map-amber hover:underline">All 50 states + DC county lists</Link>
        </nav>

        {/* Bottom Attribution Bar */}
        <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-caption text-on-dark-2 sm:flex-row">
          <p>© {currentYear} GeoMap Suite. Data: US Census Bureau · Natural Earth · OpenStreetMap · Copernicus GLO-90 DEM.</p>
          <div className="flex items-center gap-4">
            <Link href="/data-sources/" className="transition-colors hover:text-white">
              Attribution & Licenses
            </Link>
            <span>•</span>
            <Link href="/privacy/" className="transition-colors hover:text-white">
              Privacy & Cookies
            </Link>
            <span>•</span>
            <Link href="/terms/" className="transition-colors hover:text-white">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
