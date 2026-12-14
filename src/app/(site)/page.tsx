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
  Search,
  Sparkles,
  Navigation,
  Globe2,
  FileSpreadsheet,
  Maximize2,
  Building2,
  Car,
  CircleDot,
  Route,
  Crosshair,
  Ruler,
  Mountain,
  Layers,
  CheckCircle2,
  Printer,
  FileCode,
  Lock,
} from 'lucide-react';
import { getAllTools } from '@/lib/tools/registry';
import { getAllBlankMaps, getPopularBlankMaps } from '@/data/maps/blank-maps-registry';
import { SITE_CONFIG, buildCanonicalUrl } from '@/lib/seo/metadata';
import { generateFaqJsonLd } from '@/lib/seo/jsonld';
import { HomeFaqAccordion } from '@/components/home/HomeFaqAccordion';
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
    <div className="space-y-16 pb-20">
      {/* Schema.org Structured Data */}
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}

      {/* Hero Section: Clean, Authoritative & Adjusted for Viewport */}
      <section className="relative overflow-hidden border-b border-navy-200 bg-navy-50 py-10 sm:py-14 lg:py-16 text-center">
        {/* Subtle Watermark World Map Background */}
        <div
          className="absolute inset-0 flex items-center justify-center opacity-[0.06] pointer-events-none overflow-hidden select-none"
          aria-hidden="true"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/maps/blank/world-colored.svg"
            alt="Colored world map"
            role="presentation"
            width={1600}
            height={800}
            className="w-[125%] max-w-[1600px] h-auto object-contain"
          />
        </div>

        <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6">
          {/* H1 Main Heading: Compact Serif matching SimpleMapLab typography */}
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-navy-900 leading-[1.18] m-0">
            Free Interactive Map Tools &amp; Printable Blank Maps
          </h1>

          {/* Readable Subtitle with High-Volume Keywords */}
          <p className="text-[15px] sm:text-[17px] text-navy-500 leading-[1.65] max-w-[640px] mx-auto mt-4 sm:mt-5">
            {toolCount} interactive geographic tools and {blankMapCount} printable blank maps. Approximate drive-time rings, radius circles,
            distance calculators, county finders, elevation lookup, and more. All free, no sign-up required.
          </p>

          {/* Action Buttons */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3 sm:gap-3.5">
            <Link
              href="/tools/"
              className="inline-flex items-center justify-center px-7 py-3 sm:py-3.5 bg-brand-500 hover:bg-brand-600 text-white text-[15px] font-semibold rounded-[10px] transition-colors shadow-xs"
            >
              Explore All Tools
            </Link>
            <Link
              href="/maps/blank/"
              className="inline-flex items-center justify-center px-7 py-3 sm:py-3.5 bg-transparent hover:bg-navy-100 text-brand-500 border-[1.5px] border-brand-500 text-[15px] font-semibold rounded-[10px] transition-colors"
            >
              Browse Blank Maps
            </Link>
            <Link
              href="/states/"
              className="inline-flex items-center justify-center px-6 py-3 sm:py-3.5 bg-white hover:bg-navy-100 text-navy-600 hover:text-navy-900 border border-navy-200 text-[15px] font-medium rounded-[10px] transition-colors shadow-2xs"
            >
              US States &amp; Counties
            </Link>
          </div>

          {/* Compact Trust Guarantees Bar */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-navy-500">
            <div className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-brand-500" />
              <span>100% Free, No Sign-Up</span>
            </div>
            <span className="hidden sm:inline text-navy-300">·</span>
            <div className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-brand-500" />
              <span>US Census TIGER Data</span>
            </div>
            <span className="hidden sm:inline text-navy-300">·</span>
            <div className="inline-flex items-center gap-1.5">
              <Globe2 className="h-3.5 w-3.5 text-brand-500" />
              <span>WGS84 Geodesics</span>
            </div>
            <span className="hidden sm:inline text-navy-300">·</span>
            <div className="inline-flex items-center gap-1.5">
              <Printer className="h-3.5 w-3.5 text-brand-500" />
              <span>Vector SVG &amp; PDF</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Layout Container */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Section 1: Flagship High-Volume Search Tools */}
        <section className="space-y-6">
          <div className="border-b border-navy-200 pb-4">
            <div className="flex items-center gap-2 text-xs font-bold text-brand-500 uppercase tracking-wider mb-1">
              <Sparkles className="h-4 w-4" />
              <span>High-Volume Core Utilities</span>
            </div>
            <h2 className="heading-2 sm:text-[32px]">
              Most Popular Free Map Tools
            </h2>
            <p className="body-copy mt-2">
              Engineered for real estate agents, delivery dispatchers, outdoor hikers, researchers,
              and students. Executed directly in your browser with zero latency.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Tool 1: What County Am I In? */}
            <div
              className="card card-interactive group relative flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 ring-1 ring-inset ring-brand-100 transition-colors group-hover:bg-brand-500 group-hover:text-white group-hover:ring-brand-500">
                    <MapPin className="h-6 w-6" />
                  </div>
                  <span className="px-2.5 py-1 text-[11px] font-bold rounded-full bg-brand-50 text-brand-700 border border-brand-100">
                    GPS or Address
                  </span>
                </div>

                <h3 className="font-display text-xl font-bold leading-snug text-navy-900 transition-colors group-hover:text-brand-600">
                  <Link href="/tools/what-county-am-i-in/" className="after:absolute after:inset-0">
                    What County Am I In?
                  </Link>
                </h3>

                <p className="body-copy-sm mt-2 text-navy-600">
                  Instantly detects your governing US county, 5-digit FIPS code, and county seat using
                  browser GPS or street address search across all 3,143 US county equivalents.
                </p>

                <div className="flex flex-wrap gap-1.5 pt-3">
                  <span className="rounded-full bg-navy-100 px-2.5 py-0.5 text-[11px] font-medium text-navy-600">
                    Point-in-Polygon
                  </span>
                  <span className="rounded-full bg-navy-100 px-2.5 py-0.5 text-[11px] font-medium text-navy-600">
                    5-Digit FIPS
                  </span>
                  <span className="rounded-full bg-navy-100 px-2.5 py-0.5 text-[11px] font-medium text-navy-600">
                    Census Boundaries
                  </span>
                </div>
              </div>

              <div className="mt-5 pt-3.5 border-t border-navy-200/70 flex items-center justify-between text-xs font-semibold text-brand-500">
                <span className="inline-flex items-center gap-1">
                  <span>Find My County</span>
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
                <span className="text-[11px] font-normal text-navy-500">Instant GPS · Free</span>
              </div>
            </div>

            {/* Tool 2: Drive Time Map */}
            <div
              className="card card-interactive group relative flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 ring-1 ring-inset ring-brand-100 transition-colors group-hover:bg-brand-500 group-hover:text-white group-hover:ring-brand-500">
                    <Car className="h-6 w-6" />
                  </div>
                  <span className="px-2.5 py-1 text-[11px] font-bold rounded-full bg-brand-50 text-brand-700 border border-brand-100">
                    Travel Isochrones
                  </span>
                </div>

                <h3 className="font-display text-xl font-bold leading-snug text-navy-900 transition-colors group-hover:text-brand-600">
                  <Link href="/tools/drive-time-map/" className="after:absolute after:inset-0">
                    Drive Time Map (Approximate Rings)
                  </Link>
                </h3>

                <p className="body-copy-sm mt-2 text-navy-600">
                  Creates approximate 15, 30, 45, and 60-minute driving, walking, or cycling planning rings
                  from average travel speeds. No account or API key is required.
                </p>

                <div className="flex flex-wrap gap-1.5 pt-3">
                  <span className="rounded-full bg-navy-100 px-2.5 py-0.5 text-[11px] font-medium text-navy-600">
                    15–60 min Bands
                  </span>
                  <span className="rounded-full bg-navy-100 px-2.5 py-0.5 text-[11px] font-medium text-navy-600">
                    OpenStreetMap
                  </span>
                  <span className="rounded-full bg-navy-100 px-2.5 py-0.5 text-[11px] font-medium text-navy-600">
                    Planning Estimate
                  </span>
                </div>
              </div>

              <div className="mt-5 pt-3.5 border-t border-navy-200/70 flex items-center justify-between text-xs font-semibold text-brand-500">
                <span className="inline-flex items-center gap-1">
                  <span>Generate Drive Time</span>
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
                <span className="text-[11px] font-normal text-navy-500">Approximate · Free</span>
              </div>
            </div>

            {/* Tool 3: Map Radius Tool */}
            <div
              className="card card-interactive group relative flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 ring-1 ring-inset ring-brand-100 transition-colors group-hover:bg-brand-500 group-hover:text-white group-hover:ring-brand-500">
                    <CircleDot className="h-6 w-6" />
                  </div>
                  <span className="px-2.5 py-1 text-[11px] font-bold rounded-full bg-brand-50 text-brand-700 border border-brand-100">
                    Distance Buffer
                  </span>
                </div>

                <h3 className="font-display text-xl font-bold leading-snug text-navy-900 transition-colors group-hover:text-brand-600">
                  <Link href="/tools/map-radius/" className="after:absolute after:inset-0">
                    Map Radius Tool
                  </Link>
                </h3>

                <p className="body-copy-sm mt-2 text-navy-600">
                  Draw accurate 5-mile, 10-mile, or custom kilometer distance circles around any address or
                  point. Computes geodesic area and circumference on the WGS84 ellipsoid.
                </p>

                <div className="flex flex-wrap gap-1.5 pt-3">
                  <span className="rounded-full bg-navy-100 px-2.5 py-0.5 text-[11px] font-medium text-navy-600">
                    Miles &amp; Km
                  </span>
                  <span className="rounded-full bg-navy-100 px-2.5 py-0.5 text-[11px] font-medium text-navy-600">
                    WGS84 Geodesics
                  </span>
                  <span className="rounded-full bg-navy-100 px-2.5 py-0.5 text-[11px] font-medium text-navy-600">
                    GeoJSON / KML
                  </span>
                </div>
              </div>

              <div className="mt-5 pt-3.5 border-t border-navy-200/70 flex items-center justify-between text-xs font-semibold text-brand-500">
                <span className="inline-flex items-center gap-1">
                  <span>Draw Distance Radius</span>
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
                <span className="text-[11px] font-normal text-navy-500">Accurate Buffer · Free</span>
              </div>
            </div>

            {/* Tool 4: Distance Between Two Places */}
            <div
              className="card card-interactive group relative flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 ring-1 ring-inset ring-brand-100 transition-colors group-hover:bg-brand-500 group-hover:text-white group-hover:ring-brand-500">
                    <Route className="h-6 w-6" />
                  </div>
                  <span className="px-2.5 py-1 text-[11px] font-bold rounded-full bg-brand-50 text-brand-700 border border-brand-100">
                    Great-Circle Path
                  </span>
                </div>

                <h3 className="font-display text-xl font-bold leading-snug text-navy-900 transition-colors group-hover:text-brand-600">
                  <Link href="/tools/distance-between-places/" className="after:absolute after:inset-0">
                    Distance Between Two Places
                  </Link>
                </h3>

                <p className="body-copy-sm mt-2 text-navy-600">
                  Calculates exact straight-line &quot;as the crow flies&quot; distance, compass headings,
                  flight arc routes, and geographic midpoints between any two cities or coordinates on Earth.
                </p>

                <div className="flex flex-wrap gap-1.5 pt-3">
                  <span className="rounded-full bg-navy-100 px-2.5 py-0.5 text-[11px] font-medium text-navy-600">
                    Karney Geodesics
                  </span>
                  <span className="rounded-full bg-navy-100 px-2.5 py-0.5 text-[11px] font-medium text-navy-600">
                    Initial Bearing
                  </span>
                  <span className="rounded-full bg-navy-100 px-2.5 py-0.5 text-[11px] font-medium text-navy-600">
                    Flight Path Arc
                  </span>
                </div>
              </div>

              <div className="mt-5 pt-3.5 border-t border-navy-200/70 flex items-center justify-between text-xs font-semibold text-brand-500">
                <span className="inline-flex items-center gap-1">
                  <span>Calculate Distance</span>
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
                <span className="text-[11px] font-normal text-navy-500">Flight &amp; Land · Free</span>
              </div>
            </div>

            {/* Tool 5: Map Area Calculator */}
            <div
              className="card card-interactive group relative flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 ring-1 ring-inset ring-brand-100 transition-colors group-hover:bg-brand-500 group-hover:text-white group-hover:ring-brand-500">
                    <Maximize2 className="h-6 w-6" />
                  </div>
                  <span className="px-2.5 py-1 text-[11px] font-bold rounded-full bg-brand-50 text-brand-700 border border-brand-100">
                    Acreage Measure
                  </span>
                </div>

                <h3 className="font-display text-xl font-bold leading-snug text-navy-900 transition-colors group-hover:text-brand-600">
                  <Link href="/tools/map-area-calculator/" className="after:absolute after:inset-0">
                    Map Area Calculator
                  </Link>
                </h3>

                <p className="body-copy-sm mt-2 text-navy-600">
                  Measure property parcels, land areas, and turf coverage by sketching polygons on satellite
                  maps. Displays measurements in acres, square feet, hectares, and square meters.
                </p>

                <div className="flex flex-wrap gap-1.5 pt-3">
                  <span className="rounded-full bg-navy-100 px-2.5 py-0.5 text-[11px] font-medium text-navy-600">
                    Acres &amp; Sq Feet
                  </span>
                  <span className="rounded-full bg-navy-100 px-2.5 py-0.5 text-[11px] font-medium text-navy-600">
                    Satellite Basemap
                  </span>
                  <span className="rounded-full bg-navy-100 px-2.5 py-0.5 text-[11px] font-medium text-navy-600">
                    Perimeter Measure
                  </span>
                </div>
              </div>

              <div className="mt-5 pt-3.5 border-t border-navy-200/70 flex items-center justify-between text-xs font-semibold text-brand-500">
                <span className="inline-flex items-center gap-1">
                  <span>Measure Land Area</span>
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
                <span className="text-[11px] font-normal text-navy-500">Real Estate · Free</span>
              </div>
            </div>

            {/* Tool 6: Elevation Finder */}
            <div
              className="card card-interactive group relative flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 ring-1 ring-inset ring-brand-100 transition-colors group-hover:bg-brand-500 group-hover:text-white group-hover:ring-brand-500">
                    <Mountain className="h-6 w-6" />
                  </div>
                  <span className="px-2.5 py-1 text-[11px] font-bold rounded-full bg-brand-50 text-brand-700 border border-brand-100">
                    Copernicus DEM
                  </span>
                </div>

                <h3 className="font-display text-xl font-bold leading-snug text-navy-900 transition-colors group-hover:text-brand-600">
                  <Link href="/tools/elevation-finder/" className="after:absolute after:inset-0">
                    Elevation Finder &amp; My Altitude
                  </Link>
                </h3>

                <p className="body-copy-sm mt-2 text-navy-600">
                  Sample elevation above sea level for any GPS coordinate, address, mountain summit, or trail
                  path using Copernicus GLO-90 global 90-meter digital elevation models.
                </p>

                <div className="flex flex-wrap gap-1.5 pt-3">
                  <span className="rounded-full bg-navy-100 px-2.5 py-0.5 text-[11px] font-medium text-navy-600">
                    Height Above Sea Level
                  </span>
                  <span className="rounded-full bg-navy-100 px-2.5 py-0.5 text-[11px] font-medium text-navy-600">
                    Feet &amp; Meters
                  </span>
                  <span className="rounded-full bg-navy-100 px-2.5 py-0.5 text-[11px] font-medium text-navy-600">
                    Copernicus 90m
                  </span>
                </div>
              </div>

              <div className="mt-5 pt-3.5 border-t border-navy-200/70 flex items-center justify-between text-xs font-semibold text-brand-500">
                <span className="inline-flex items-center gap-1">
                  <span>Lookup Elevation</span>
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
                <span className="text-[11px] font-normal text-navy-500">Topographic · Free</span>
              </div>
            </div>
          </div>
        </section>

        <AdSlot variant="responsive" />

        {/* Section 2: Interactive Live Tool Search & Category Directory */}
        <section className="space-y-6">
          <div className="border-b border-navy-200 pb-4">
            <div className="flex items-center gap-2 text-xs font-bold text-brand-500 uppercase tracking-wider mb-1">
              <Compass className="h-4 w-4" />
              <span>Full Geographic Software Catalog</span>
            </div>
            <h2 className="heading-2 sm:text-[32px]">
              Search All {toolCount} Interactive Map Tools
            </h2>
            <p className="body-copy mt-2">
              Filter by category, search by primary keyword, or switch between detailed cards and a compact
              alphabetical directory.
            </p>
          </div>

          {/* Interactive Client Component */}
          <HomeToolDirectory tools={allTools} />
        </section>

        {/* Section 3: Printable Blank Maps Showcase */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-navy-200 pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-brand-500 uppercase tracking-wider mb-1">
                <Printer className="h-4 w-4" />
                <span>Printable Cartographic Outlines</span>
              </div>
              <h2 className="heading-2 sm:text-[32px]">
                Printable Blank Maps Library ({blankMapCount} Maps)
              </h2>
              <p className="body-copy mt-2">
                High-resolution vector SVG, print-ready PDF, and PNG maps for classroom quizzes,
                sales territories, and graphic design. Formatted for US Letter and A4 paper.
              </p>
            </div>

            <Link
              href="/maps/blank/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-500 px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-600 transition-all shadow-xs shrink-0"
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
                className="card card-interactive group relative flex flex-col justify-between !p-5"
              >
                <div>
                  <span className="text-[10px] font-bold text-brand-500 uppercase tracking-wide">
                    {map.tag}
                  </span>
                  <h3 className="font-serif text-base font-bold text-navy-900 group-hover:text-brand-500 transition-colors mt-1">
                    <Link href={`/maps/blank/${map.slug}/`} className="after:absolute after:inset-0">
                      {map.name.endsWith('Map') ? `Blank ${map.name}` : `Blank ${map.name} Map`}
                    </Link>
                  </h3>
                  <p className="mt-1 text-[13px] leading-snug text-navy-500">
                    {map.desc}
                  </p>
                </div>

                <div className="mt-4 pt-2.5 border-t border-navy-200/70 flex items-center justify-between text-xs font-semibold text-brand-500">
                  <span>Print &amp; SVG</span>
                  <Download className="h-3.5 w-3.5 group-hover:translate-y-0.5 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 4: US States & Counties Reference Hub Feature */}
        <section className="rounded-3xl border border-navy-200/80 bg-gradient-to-b from-navy-100 to-navy-50 p-6 sm:p-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-navy-200 pb-6">
            <div className="space-y-1">
              <span className="text-xs font-bold text-brand-500 uppercase tracking-wide">
                Authoritative Demographic Resource
              </span>
              <h2 className="heading-2 sm:text-[32px]">
                United States Reference Hub &amp; Counties Directory
              </h2>
              <p className="body-copy">
                Comprehensive reference covering all <strong>50 US States</strong> and the <strong>District of Columbia</strong>.
                Compare 3,143 counties, 2024 Census populations, land areas, capitals, and FIPS codes.
              </p>
            </div>

            <Link
              href="/states/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-500 px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-600 transition-all shadow-xs shrink-0"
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
                className="card card-interactive group relative !p-4"
              >
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="font-mono font-bold text-brand-500">{st.code}</span>
                  <span className="text-navy-500">{st.counties} Counties</span>
                </div>
                <div className="font-serif font-bold text-sm text-navy-900 group-hover:text-brand-500 transition-colors">
                  <Link href={`/states/${st.slug}/counties/`} className="after:absolute after:inset-0">
                    {st.name}
                    <span className="sr-only"> counties list &amp; FIPS</span>
                  </Link>
                </div>
                <div className="text-[11px] text-navy-500 mt-0.5">
                  Pop: {st.pop}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 5: Why GeoMap Suite? Core Technical Principles (E-E-A-T Authority) */}
        <section className="space-y-6">
          <div className="border-b border-navy-200 pb-4">
            <div className="flex items-center gap-2 text-xs font-bold text-brand-500 uppercase tracking-wider mb-1">
              <ShieldCheck className="h-4 w-4" />
              <span>Scientific Precision &amp; Data Ethics</span>
            </div>
            <h2 className="heading-2 sm:text-[32px]">
              Why Professionals &amp; Educators Choose GeoMap Suite
            </h2>
            <p className="body-copy mt-2">
              Engineered from the ground up for cartographic accuracy, user privacy, and cross-platform
              GIS interoperability.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-[15px] leading-[1.65] text-navy-600">
            <div className="card space-y-2.5">
              <div className="icon-tile">
                <Globe2 className="h-5 w-5" />
              </div>
              <h3 className="heading-3">
                True Geodesic Ellipsoidal Math
              </h3>
              <p>
                Flat Web Mercator maps distort distance and area by over 400% near the poles. GeoMap Suite
                implements Karney algorithms on the WGS84 ellipsoid, so distance and area math is numerically precise for exact input coordinates (GPS and address inputs are typically accurate to meters).
              </p>
            </div>

            <div className="card space-y-2.5">
              <div className="icon-tile">
                <Lock className="h-5 w-5" />
              </div>
              <h3 className="heading-3">
                Browser-Based Calculations, Honest Privacy
              </h3>
              <p>
                Point-in-polygon checks, coordinate conversions, and buffer calculations run in your
                browser, and we do not store your coordinates. Address search is sent to the geocoding
                provider, and the site uses Google Analytics (GA4) for aggregate usage statistics.
              </p>
            </div>

            <div className="card space-y-2.5">
              <div className="icon-tile">
                <Building2 className="h-5 w-5" />
              </div>
              <h3 className="heading-3">
                Official Public Data Foundations
              </h3>
              <p>
                Strictly built on verified public-domain cartography: US Census Bureau TIGER/Line,
                OpenStreetMap routable networks, Natural Earth, and Copernicus GLO-90 DEM elevation.
              </p>
            </div>

            <div className="card space-y-2.5">
              <div className="icon-tile">
                <FileCode className="h-5 w-5" />
              </div>
              <h3 className="heading-3">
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
          <div className="border-b border-navy-200 pb-4">
            <div className="flex items-center gap-2 text-xs font-bold text-brand-500 uppercase tracking-wider mb-1">
              <HelpCircle className="h-4 w-4" />
              <span>Questions &amp; Technical Support</span>
            </div>
            <h2 className="heading-2 sm:text-[32px]">
              Frequently Asked Questions About GeoMap Suite
            </h2>
            <p className="body-copy mt-2">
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
