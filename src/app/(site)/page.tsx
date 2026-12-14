import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import {
  Compass,
  MapPin,
  ArrowRight,
  ShieldCheck,
  Download,
  HelpCircle,
  Sparkles,
  Globe2,
  Building2,
  Printer,
  FileCode,
  Lock,
} from 'lucide-react';
import { getAllTools } from '@/lib/tools/registry';
import { getAllBlankMaps, getPopularBlankMaps } from '@/data/maps/blank-maps-registry';
import { SITE_CONFIG, buildCanonicalUrl } from '@/lib/seo/metadata';
import { generateFaqJsonLd } from '@/lib/seo/jsonld';
import { HomeFaqAccordion } from '@/components/home/HomeFaqAccordion';
import { HeroMapDemo } from '@/components/home/HeroMapDemo';
import { HeroSearch } from '@/components/home/HeroSearch';
import { RecentTools } from '@/components/home/RecentTools';
import { ToolThumb } from '@/components/tools/ToolThumb';
import { AdSlot } from '@/components/common/AdSlot';
import { HomeToolDirectory } from '@/components/home/HomeToolDirectory';

export const metadata: Metadata = {
  title: 'Free Map Tools & Printable Blank Maps (No Sign-Up) | GeoMap Suite',
  description:
    'Free map tools and printable blank maps: draw radius circles, measure distance and land area, convert GPS coordinates, find your county and elevation. No sign-up.',
  keywords: [
    'free interactive map tools',
    'printable blank maps',
    'drive time map',
    'what county am i in',
    'map radius tool',
    'distance between two places',
    'map area calculator',
    'latitude and longitude finder',
    'elevation finder',
    'what is my elevation',
    'coordinates to address',
    'address to coordinates',
    'us county map',
    'blank us map',
    'radius around address',
    'measure acres on map',
    'us states directory',
    'geomap suite',
  ],
  alternates: {
    canonical: buildCanonicalUrl('/'),
  },
  openGraph: {
    locale: 'en_US',
    images: [{ url: 'https://geomapsuite.com/og-image.png', width: 1200, height: 630, alt: 'GeoMap Suite — Free Map Tools & Printable Blank Maps' }],
    title: 'Free Map Tools & Printable Blank Maps (No Sign-Up) | GeoMap Suite',
    description:
      'Draw a map radius, measure distance and area, convert coordinates, find locations, and download free printable blank maps.',
    url: SITE_CONFIG.domain,
    siteName: SITE_CONFIG.name,
    type: 'website',
  },
};

export default function HomePage() {
  const allTools = getAllTools();
  const toolCount = allTools.length;
  const blankMapCount = getAllBlankMaps().length;
  const popularBlankMaps = getPopularBlankMaps().slice(0, 8);

  const homeFaqs = [
    {
      q: 'Are all map tools and printable blank maps on GeoMap Suite completely free?',
      a: 'Yes. Every interactive map tool, geodesic calculator, coordinate converter, and downloadable vector blank map on GeoMap Suite is 100% free to use. There are no paywalls, no tiered subscriptions, no credit card requirements, and no daily usage limits.',
    },
    {
      q: 'How does the "What County Am I In?" tool work?',
      a: 'The County Finder takes your GPS coordinates (via HTML5 Geolocation) or geocoded street address and performs an instant client-side point-in-polygon containment check against official US Census Bureau TIGER/Line boundary polygons for all 3,143 US counties and county equivalents. It accurately identifies Louisiana parishes, Alaska boroughs and census areas, and Virginia’s 38 independent cities that exist outside standard county territory.',
    },
    {
      q: 'What is the Map Radius Tool and how is it used?',
      a: 'The Map Radius Tool draws exact geodesic distance circles around any chosen address or coordinates in miles, kilometers, or nautical miles. Unlike flat map circles that distort near the poles, our tool calculates true ellipsoidal radii on the WGS84 reference ellipsoid (EPSG:4326), providing precise 5-mile, 10-mile, or custom radius buffers with real-time area and circumference metrics.',
    },
    {
      q: 'How does the Drive Time Map calculate travel time polygons (isochrones)?',
      a: 'The Drive Time Map creates approximate 15, 30, 45, or 60-minute travel rings from average speeds for driving, cycling, or walking. The estimates are useful for early planning, but they do not follow the road network, live traffic, barriers, or turn restrictions.',
    },
    {
      q: 'How does client-side processing protect my data privacy?',
      a: 'Core geometry calculations and file parsing run in your browser. Features such as address search, reverse geocoding, map tiles, and elevation lookup send the necessary query or coordinates to the named third-party data provider; uploaded spatial files are processed locally.',
    },
    {
      q: 'How accurate is the Map Area Calculator for measuring property acreage?',
      a: 'The Map Area Calculator allows you to trace property lines and land parcels by placing polygon markers on high-resolution satellite or topographic basemaps. It computes geodesic surface area and perimeter using Karney ellipsoidal algorithms (WGS84), providing instant conversion across acres, hectares, square feet, square meters, and square miles.',
    },
    {
      q: 'What coordinate formats does the Latitude and Longitude Finder convert?',
      a: 'Our coordinate tools support bi-directional conversion between Decimal Degrees (DD, e.g. 40.7128, -74.0060), Degrees Minutes Seconds (DMS, e.g. 40° 42\' 46" N, 74° 00\' 21" W), Degrees Decimal Minutes (DDM), Universal Transverse Mercator (UTM) with grid zones, Military Grid Reference System (MGRS), and Web Mercator meters (EPSG:3857).',
    },
    {
      q: 'How is elevation determined for coordinates and trail profiles?',
      a: 'Elevation inquiries are sampled from high-resolution digital elevation models, primarily the Copernicus GLO-90 global 90-meter digital elevation model and USGS 3D Elevation Program (3DEP) datasets for North America, providing instant height above sea level in feet and meters.',
    },
    {
      q: 'Can I print or edit the blank outline maps for classroom or commercial use?',
      a: `Yes. All ${blankMapCount} vector blank maps are released under the Creative Commons CC0 1.0 Universal Public Domain Dedication. You have complete legal freedom to print, modify, and publish them in classroom worksheets, school quizzes, textbooks, commercial publications, and digital products without paying licensing fees or requesting permission.`,
    },
    {
      q: 'Can I export map calculations and geometries into GIS software like QGIS or ArcGIS?',
      a: 'Yes. Output geometries generated across our tool suite can be exported in standardized industry formats including GeoJSON (RFC 7946), KML (Keyhole Markup Language), CSV latitude/longitude points, high-resolution PNGs, and scalable vector graphics (SVG). These files import directly into QGIS, Esri ArcGIS Pro, and Google Earth.',
    },
  ];

  // FAQPage schema only: these FAQs are written for this page.
  // Organization/WebSite schema is emitted once by the root layout.
  const faqJsonLd = generateFaqJsonLd(
    homeFaqs.map((faq) => ({ question: faq.q, answer: faq.a })),
    { pageSpecific: true }
  );

  return (
    <div className="space-y-16 pb-16">
      {/* Schema.org Structured Data */}
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}

      {/* Hero: split layout with live mini-map demo (blueprint B) */}
      <section className="gms-graticule relative overflow-hidden border-b border-line bg-paper">
        <div className="relative z-10 mx-auto grid max-w-container items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[55fr_45fr] lg:gap-12 lg:py-16">
          <div>
            <p className="gms-eyebrow text-brand">Free map tools · No sign-up</p>
            <h1 className="mt-3 text-display tracking-tight text-ink">
              Free Interactive Map Tools &amp; Printable Blank Maps
            </h1>
            <p className="mt-4 max-w-[68ch] text-body text-ink-2 sm:text-[17px]">
              Color US states and counties, look up ZIP codes, measure distances, and print clean
              blank maps for class or work — free, in your browser, nothing to install.
            </p>

            <div className="mt-6">
              <HeroSearch tools={allTools} blankMapCount={blankMapCount} />
            </div>

            <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 lg:flex-wrap lg:overflow-visible">
              <span className="shrink-0 text-small font-semibold text-ink-2">I want to…</span>
              {[
                { label: 'Color a US map', href: '/tools/us-map-maker/' },
                { label: 'Print a blank US map', href: '/maps/blank/united-states/' },
                { label: 'Find a ZIP code', href: '/tools/what-zip-code-am-i-in/' },
                { label: 'Quiz myself on states', href: '/tools/us-states-map-quiz/' },
                { label: 'Measure a distance', href: '/tools/distance-between-places/' },
              ].map((chip) => (
                <Link
                  key={chip.href}
                  href={chip.href}
                  className="inline-flex min-h-[44px] shrink-0 items-center rounded-chip border border-line bg-surface px-3.5 text-small font-semibold text-ink-2 transition-colors hover:border-brand hover:text-brand"
                >
                  {chip.label}
                </Link>
              ))}
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href="/tools/us-map-maker/"
                className="inline-flex h-[52px] items-center justify-center rounded-input bg-brand px-7 text-[15px] font-bold text-white shadow-card transition-colors hover:bg-brand-hover"
              >
                Make a US map — free
              </Link>
              <Link
                href="/maps/blank/"
                className="inline-flex h-[52px] items-center justify-center rounded-input border-[1.5px] border-brand bg-surface px-7 text-[15px] font-bold text-brand transition-colors hover:bg-brand-tint"
              >
                Browse printable maps
              </Link>
            </div>

            <ul className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-caption font-medium text-ink-2">
              <li className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-brand" aria-hidden="true" />
                100% free
              </li>
              <li aria-hidden="true" className="text-line">·</li>
              <li>No sign-up</li>
              <li aria-hidden="true" className="text-line">·</li>
              <li className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-brand" aria-hidden="true" />
                Census TIGER boundaries
              </li>
              <li aria-hidden="true" className="text-line">·</li>
              <li className="inline-flex items-center gap-1.5">
                <Printer className="h-4 w-4 text-brand" aria-hidden="true" />
                SVG &amp; PDF export
              </li>
              <li aria-hidden="true" className="text-line">·</li>
              <li>
                {toolCount} tools · {blankMapCount} blank maps
              </li>
            </ul>
          </div>

          <HeroMapDemo />
        </div>
      </section>

      {/* Main Content Layout Container */}
      <div className="mx-auto max-w-container px-4 sm:px-6 space-y-16">
        <RecentTools tools={allTools.map((t) => ({ slug: t.slug, name: t.name, category: t.category }))} />
        {/* Section 1: Flagship High-Volume Search Tools */}
        <section className="space-y-6">
          <div className="border-b border-line pb-4">
            <div className="gms-eyebrow mb-1 flex items-center gap-2 text-brand">
              <Sparkles className="h-4 w-4" />
              <span>Start here</span>
            </div>
            <h2 className="text-h2 text-ink">
              Most Popular Free Map Tools
            </h2>
            <p className="mt-1 max-w-[68ch] text-small text-ink-2">
              Engineered for real estate agents, delivery dispatchers, outdoor hikers, researchers,
              and students. Executed directly in your browser with zero latency.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                slug: 'what-county-am-i-in',
                category: 'location',
                name: 'What County Am I In?',
                badge: 'GPS or Address',
                desc: 'Instantly detects your governing US county, 5-digit FIPS code, and county seat using browser GPS or street address search across all 3,143 US county equivalents.',
                tags: ['Point-in-Polygon', '5-Digit FIPS'],
                cta: 'Find My County',
                meta: 'Instant GPS · Free',
              },
              {
                slug: 'drive-time-map',
                category: 'measurement',
                name: 'Drive Time Map (Approximate Rings)',
                badge: 'Travel Isochrones',
                desc: 'Creates approximate 15, 30, 45, and 60-minute driving, walking, or cycling planning rings from average travel speeds. No account or API key is required.',
                tags: ['15–60 min Bands', 'Planning Estimate'],
                cta: 'Generate Drive Time',
                meta: 'Approximate · Free',
              },
              {
                slug: 'map-radius',
                category: 'measurement',
                name: 'Map Radius Tool',
                badge: 'Distance Buffer',
                desc: 'Draw accurate 5-mile, 10-mile, or custom kilometer distance circles around any address or point. Computes geodesic area and circumference on the WGS84 ellipsoid.',
                tags: ['Miles & Km', 'WGS84 Geodesics'],
                cta: 'Draw Distance Radius',
                meta: 'Accurate Buffer · Free',
              },
              {
                slug: 'distance-between-places',
                category: 'measurement',
                name: 'Distance Between Two Places',
                badge: 'Great-Circle Path',
                desc: 'Calculates exact straight-line "as the crow flies" distance, compass headings, flight arc routes, and geographic midpoints between any two cities or coordinates on Earth.',
                tags: ['Initial Bearing', 'Flight Path Arc'],
                cta: 'Calculate Distance',
                meta: 'Flight & Land · Free',
              },
              {
                slug: 'map-area-calculator',
                category: 'measurement',
                name: 'Map Area Calculator',
                badge: 'Acreage Measure',
                desc: 'Measure property parcels, land areas, and turf coverage by sketching polygons on satellite maps. Displays measurements in acres, square feet, hectares, and square meters.',
                tags: ['Acres & Sq Feet', 'Satellite Basemap'],
                cta: 'Measure Land Area',
                meta: 'Real Estate · Free',
              },
              {
                slug: 'elevation-finder',
                category: 'reference',
                name: 'Elevation Finder & My Altitude',
                badge: 'Copernicus DEM',
                desc: 'Sample elevation above sea level for any GPS coordinate, address, mountain summit, or trail path using Copernicus GLO-90 global 90-meter digital elevation models.',
                tags: ['Feet & Meters', 'Copernicus 90m'],
                cta: 'Lookup Elevation',
                meta: 'Topographic · Free',
              },
            ].map((tool) => (
              <div
                key={tool.slug}
                className="group relative flex flex-col overflow-hidden rounded-card border border-line bg-surface shadow-card transition-all hover:-translate-y-0.5 hover:border-brand hover:shadow-card-hover"
              >
                <ToolThumb slug={tool.slug} category={tool.category} className="block aspect-[16/7] w-full" />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-card text-ink transition-colors group-hover:text-brand">
                      <Link href={`/tools/${tool.slug}/`} className="after:absolute after:inset-0">
                        {tool.name}
                      </Link>
                    </h3>
                    <span className="shrink-0 rounded-chip bg-brand-tint px-2.5 py-1 text-[11px] font-bold text-brand">
                      {tool.badge}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-small text-ink-2">{tool.desc}</p>
                  <div className="flex flex-wrap gap-1.5 pb-4 pt-3">
                    {tool.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-line bg-paper px-2 py-0.5 text-[10px] font-medium text-ink-3"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="mt-auto flex items-center justify-between border-t border-line pt-3.5 text-caption font-bold text-brand">
                    <span className="inline-flex items-center gap-1">
                      {tool.cta}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                    <span className="font-normal text-ink-3">{tool.meta}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <AdSlot variant="responsive" />

        {/* Section 2: Interactive Live Tool Search & Category Directory */}
        <section className="space-y-6">
          <div className="border-b border-line pb-4">
            <div className="gms-eyebrow mb-1 flex items-center gap-2 text-brand">
              <Compass className="h-4 w-4" />
              <span>All tools</span>
            </div>
            <h2 className="text-h2 text-ink">
              Search All {toolCount} Interactive Map Tools
            </h2>
            <p className="mt-1 max-w-[68ch] text-small text-ink-2">
              Filter by category, search by primary keyword, or switch between detailed cards and a compact
              alphabetical directory.
            </p>
          </div>

          {/* Interactive Client Component */}
          <HomeToolDirectory tools={allTools} />
        </section>

        {/* Section 3: Printable Blank Maps Showcase */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-line pb-4">
            <div>
              <div className="gms-eyebrow mb-1 flex items-center gap-2 text-brand">
                <Printer className="h-4 w-4" />
                <span>Print at home</span>
              </div>
              <h2 className="text-h2 text-ink">
                Printable Blank Maps Library ({blankMapCount} Maps)
              </h2>
              <p className="mt-1 max-w-[68ch] text-small text-ink-2">
                High-resolution vector SVG, print-ready PDF, and PNG maps for classroom quizzes,
                sales territories, and graphic design. Formatted for US Letter and A4 paper.
              </p>
            </div>

            <Link
              href="/maps/blank/"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-input bg-brand px-4 text-small font-bold text-white shadow-card transition-colors hover:bg-brand-hover"
            >
              <span>Explore All {blankMapCount} Blank Maps</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { name: 'United States', slug: 'united-states', desc: '50 states with borders & insets', tag: 'Most Popular' },
              { name: 'World Map', slug: 'world', desc: 'Global outline on Robinson projection', tag: 'Classroom' },
              { name: 'California', slug: 'california', desc: '58 internal county boundaries', tag: 'US County Map' },
              { name: 'Texas', slug: 'texas', desc: 'All 254 Texas counties detailed', tag: 'US County Map' },
              { name: 'Florida', slug: 'florida', desc: '67 Florida counties and coastlines', tag: 'US County Map' },
              { name: 'New York', slug: 'new-york', desc: '62 counties & NYC 5 boroughs', tag: 'US County Map' },
              { name: 'Europe', slug: 'europe', desc: '44 sovereign nations shown, with borders', tag: 'Continent' },
              { name: 'Japan', slug: 'japan', desc: '47 prefectures and islands', tag: 'Country' },
            ].map((map) => (
              <div
                key={map.slug}
                className="group relative flex flex-col justify-between overflow-hidden rounded-card border border-line bg-surface shadow-card transition-all hover:-translate-y-0.5 hover:border-brand hover:shadow-card-hover"
              >
                {/* World/Europe colored SVGs are 0.4-2.6 MB; a motif thumb keeps
                    the homepage light. Smaller maps use their real preview. */}
                {map.slug === 'world' || map.slug === 'europe' ? (
                  <ToolThumb slug={`blank-${map.slug}-map`} className="block aspect-[4/3] w-full" />
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={`/maps/blank/${map.slug}-colored.svg`}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    width={400}
                    height={300}
                    className="aspect-[4/3] w-full bg-map-land object-contain p-2"
                  />
                )}
                <div className="p-4">
                  <span className="text-[10px] font-bold text-brand uppercase tracking-wide">
                    {map.tag}
                  </span>
                  <h3 className="text-card text-ink group-hover:text-brand transition-colors mt-1">
                    <Link href={`/maps/blank/${map.slug}/`} className="after:absolute after:inset-0">
                      {map.name.endsWith('Map') ? `Blank ${map.name}` : `Blank ${map.name} Map`}
                    </Link>
                  </h3>
                  <p className="text-[11px] text-ink-3 mt-1 leading-snug">
                    {map.desc}
                  </p>
                <div className="mt-4 flex items-center justify-between border-t border-line pt-2.5 text-xs font-semibold text-brand">
                  <span>Print &amp; SVG</span>
                  <Download className="h-3.5 w-3.5 transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
                </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 4: US States & Counties Reference Hub Feature */}
        <section className="rounded-panel border border-line bg-brand-tint/50 p-6 sm:p-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-6">
            <div className="space-y-1">
              <span className="gms-eyebrow text-brand">
                States &amp; counties
              </span>
              <h2 className="text-h2 text-ink">
                United States Reference Hub &amp; Counties Directory
              </h2>
              <p className="text-xs sm:text-sm text-ink-2 max-w-2xl leading-relaxed">
                Comprehensive reference covering all <strong>50 US States</strong> and the <strong>District of Columbia</strong>.
                Compare 3,143 counties, 2024 Census populations, land areas, capitals, and FIPS codes.
              </p>
            </div>

            <Link
              href="/states/"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-input bg-brand px-4 text-small font-bold text-white shadow-card transition-colors hover:bg-brand-hover"
            >
              <span>Explore All 50 States</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {[
              { name: 'California', slug: 'california', code: 'CA', counties: 58, pop: '39.0M' },
              { name: 'Texas', slug: 'texas', code: 'TX', counties: 254, pop: '30.5M' },
              { name: 'Florida', slug: 'florida', code: 'FL', counties: 67, pop: '22.6M' },
              { name: 'New York', slug: 'new-york', code: 'NY', counties: 62, pop: '19.5M' },
              { name: 'Pennsylvania', slug: 'pennsylvania', code: 'PA', counties: 67, pop: '12.9M' },
              { name: 'Illinois', slug: 'illinois', code: 'IL', counties: 102, pop: '12.5M' },
              { name: 'Ohio', slug: 'ohio', code: 'OH', counties: 88, pop: '11.7M' },
              { name: 'Georgia', slug: 'georgia', code: 'GA', counties: 159, pop: '11.0M' },
              { name: 'North Carolina', slug: 'north-carolina', code: 'NC', counties: 100, pop: '10.8M' },
              { name: 'Michigan', slug: 'michigan', code: 'MI', counties: 83, pop: '10.0M' },
            ].map((st) => (
              <div
                key={st.slug}
                className="group relative rounded-card border border-line bg-surface p-3.5 shadow-card transition-all hover:-translate-y-0.5 hover:border-brand hover:shadow-card-hover"
              >
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="font-mono font-bold text-brand">{st.code}</span>
                  <span className="text-ink-3">{st.counties} Counties</span>
                </div>
                <div className="text-small font-bold text-ink group-hover:text-brand transition-colors">
                  <Link href={`/states/${st.slug}/counties/`} className="after:absolute after:inset-0">
                    {st.name}
                    <span className="sr-only"> counties list &amp; FIPS</span>
                  </Link>
                </div>
                <div className="text-[11px] text-ink-3 mt-0.5">
                  Pop: {st.pop}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 5: Why GeoMap Suite? Core Technical Principles (E-E-A-T Authority) */}
        <section className="space-y-6">
          <div className="border-b border-line pb-4">
            <div className="gms-eyebrow mb-1 flex items-center gap-2 text-brand">
              <ShieldCheck className="h-4 w-4" />
              <span>How we build it</span>
            </div>
            <h2 className="text-h2 text-ink">
              Why Professionals &amp; Educators Choose GeoMap Suite
            </h2>
            <p className="mt-1 max-w-[68ch] text-small text-ink-2">
              Engineered from the ground up for cartographic accuracy, user privacy, and cross-platform
              GIS interoperability.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-xs text-ink-2 leading-relaxed">
            <div className="rounded-card border border-line bg-surface p-6 shadow-card space-y-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-tint text-brand">
                <Globe2 className="h-5 w-5" />
              </div>
              <h3 className="text-card text-ink">
                True Geodesic Ellipsoidal Math
              </h3>
              <p>
                Flat Web Mercator maps distort distance and area by over 400% near the poles. GeoMap Suite
                implements Karney algorithms on the WGS84 ellipsoid, so distance and area math is numerically precise for exact input coordinates (GPS and address inputs are typically accurate to meters).
              </p>
            </div>

            <div className="rounded-card border border-line bg-surface p-6 shadow-card space-y-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-tint text-brand">
                <Lock className="h-5 w-5" />
              </div>
              <h3 className="text-card text-ink">
                Browser-Based Calculations, Honest Privacy
              </h3>
              <p>
                Point-in-polygon checks, coordinate conversions, and buffer calculations run in your
                browser, and we do not store your coordinates. Address search is sent to the geocoding
                provider, and the site uses Google Analytics (GA4) for aggregate usage statistics.
              </p>
            </div>

            <div className="rounded-card border border-line bg-surface p-6 shadow-card space-y-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-tint text-brand">
                <Building2 className="h-5 w-5" />
              </div>
              <h3 className="text-card text-ink">
                Official Public Data Foundations
              </h3>
              <p>
                Strictly built on verified public-domain cartography: US Census Bureau TIGER/Line,
                OpenStreetMap routable networks, Natural Earth, and Copernicus GLO-90 DEM elevation.
              </p>
            </div>

            <div className="rounded-card border border-line bg-surface p-6 shadow-card space-y-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-tint text-brand">
                <FileCode className="h-5 w-5" />
              </div>
              <h3 className="text-card text-ink">
                Seamless GIS &amp; Vector Exports
              </h3>
              <p>
                Export calculations and boundaries directly to GeoJSON (RFC 7946), KML, CSV coordinates,
                scalable SVG outlines, and high-resolution PNGs for QGIS, ArcGIS, or graphic design.
              </p>
            </div>
          </div>
        </section>

        <AdSlot variant="native" />

        {/* Section 6: High Search Intent FAQ Section */}
        <section id="faq" className="space-y-6">
          <div className="border-b border-line pb-4">
            <div className="gms-eyebrow mb-1 flex items-center gap-2 text-brand">
              <HelpCircle className="h-4 w-4" />
              <span>Common questions</span>
            </div>
            <h2 className="text-h2 text-ink">
              Frequently Asked Questions About GeoMap Suite
            </h2>
            <p className="mt-1 max-w-[68ch] text-small text-ink-2">
              Answers to common questions regarding our interactive geographic tools, blank map licensing,
              accuracy benchmarks, and supported GIS data formats.
            </p>
          </div>

          <HomeFaqAccordion items={homeFaqs} />
        </section>
      </div>
    </div>
  );
}
