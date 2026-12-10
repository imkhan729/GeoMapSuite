import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { buildCanonicalUrl, SITE_CONFIG } from '@/lib/seo/metadata';
import { ToolsDirectoryClient, ToolCategorySection } from './ToolsDirectoryClient';
import { getAllTools, TOOL_CATEGORIES } from '@/lib/tools/registry';
import { AdSlot } from '@/components/common/AdSlot';
import { generateFaqJsonLd, generateBreadcrumbJsonLd } from '@/lib/seo/jsonld';

export const metadata: Metadata = {
  title: 'Free Map Tools: Radius, Distance & GPS | GeoMap Suite',
  description:
    'Find free map tools for radius circles, distance, land area, GPS coordinates, elevation, county lookup, and KML or GPX files. No account required.',
  keywords: [
    'free map tools',
    'map radius tool',
    'drive time map',
    'map area calculator',
    'distance between two places',
    'what county am i in',
    'what zip code am i in',
    'gps coordinate converter',
    'utm to lat long',
    'elevation finder',
    'kml viewer',
    'geojson viewer',
    'gpx viewer',
    'day night map',
    'moon phase calendar',
    'geomapsuite',
  ],
  alternates: {
    canonical: buildCanonicalUrl('/tools'),
  },
  openGraph: {
    locale: 'en_US',
    images: [{ url: 'https://geomapsuite.com/og-image.png', width: 1200, height: 630, alt: 'GeoMap Suite — Free Map Tools & Printable Blank Maps' }],
    title: 'Free Map Tools: Radius, Distance & GPS | GeoMap Suite',
    description:
      'Find locations, measure map distance and area, convert GPS coordinates, and explore geographic data with free online tools.',
    url: buildCanonicalUrl('/tools'),
    siteName: SITE_CONFIG.name,
    type: 'website',
  },
};

/**
 * Directory sections are derived from the tool registry (the single
 * source of truth for implemented tools), so counts and hrefs can
 * never drift from the canonical /tools/<slug>/ routes.
 */
function buildToolSections(): ToolCategorySection[] {
  const tools = getAllTools();
  return TOOL_CATEGORIES.map((category) => ({
    id: category.id,
    title: category.label,
    tools: tools
      .filter((tool) => tool.category === category.id)
      .map((tool) => ({
        name:
          tool.slug === 'drive-time-map'
            ? 'Drive Time Map (Approximate)'
            : tool.name,
        href: `/tools/${tool.slug}/`,
        scope: tool.scope,
        desc: tool.description,
        category: tool.category,
      })),
  })).filter((section) => section.tools.length > 0);
}

export default function ToolsDirectoryPage() {
  const toolSections = buildToolSections();
  const allTools = toolSections.flatMap((s) => s.tools);
  const toolCount = allTools.length;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Free Map Tools',
    description:
      `${toolCount} free interactive map tools for finding locations, measuring distances and areas, converting coordinates, looking up the city / country / US state for any lat-lng pair, finding the nearest National Park, generating Google Maps embed code, and creating annotated cartographic maps.`,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: allTools.length,
      itemListElement: allTools.map((tool, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: tool.name,
        url: buildCanonicalUrl(tool.href),
      })),
    },
  };

  const breadcrumbJsonLd = generateBreadcrumbJsonLd([
    { name: 'Home', url: '/' },
    { name: 'Tools', url: '/tools/' },
  ]);

  const toolsFaqs = [
    {
      q: 'What are the most popular free online map tools on GeoMap Suite?',
      a: 'The flagship tools on GeoMap Suite include the Map Radius Tool (drawing concentric distance circles), Drive Time Map (creating approximate average-speed travel rings), Map Area Calculator (measuring polygon acreage), Distance Between Two Places (computing WGS84 geodesics), What County Am I In, and the Elevation Finder.',
    },
    {
      q: 'How do I draw a radius circle on a map for free?',
      a: 'Navigate to the Map Radius Tool, enter an address or click directly on the interactive map to establish your center point, and set your desired radius distance (e.g., 5 miles, 10 kilometers, or 500 feet). The tool draws an exact geodesic circle, calculates internal land area in acres and square miles, and provides instant GeoJSON and KML exports.',
    },
    {
      q: 'How do I find out what county or municipality I am currently in?',
      a: 'Open the "What County Am I In?" or "What City Am I In?" tool and click "Use Current Location". Your browser will securely sample your device coordinates and query official US Census Bureau TIGER boundary shapefiles to identify your legal county, 5-digit FIPS code, and municipal jurisdiction.',
    },
    {
      q: 'What is the difference between straight-line distance and a drive time isochrone?',
      a: 'A straight-line distance calculates the shortest geometric path across Earth. GeoMap Suite\'s drive-time tool converts average travel speeds into approximate 15, 30, 45, or 60-minute planning rings; it does not trace roads or account for traffic, bridges, barriers, or turn restrictions.',
    },
    {
      q: 'Can I convert coordinates between Decimal Degrees, UTM, and MGRS for free?',
      a: 'Yes. GeoMap Suite provides specialized coordinate converters including Lat/Long to UTM, MGRS Converter, Geohash Converter, and Google Plus Code Converter. All coordinate transformations run locally in your web browser; results are as accurate as the coordinates you enter.',
    },
    {
      q: 'Is GeoMap Suite completely free to use without registration or watermarks?',
      a: `Yes. All ${toolCount} map tools, coordinate converters, and cartographic utilities on GeoMap Suite are 100% free with no account registration, no credit cards, no usage limits, and no watermark restrictions.`,
    },
  ];

  // FAQs are written for this directory page, so FAQPage is opted in.
  const faqJsonLd = generateFaqJsonLd(
    toolsFaqs.map((faq) => ({ question: faq.q, answer: faq.a })),
    { pageSpecific: true }
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 pb-16 space-y-12">
      {/* Schema.org Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}

      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="text-xs text-[#8a8880] flex items-center gap-1.5">
        <Link href="/" className="hover:text-[#1a1a18] transition-colors">
          Home
        </Link>
        <span className="text-[#d8d5cd]">/</span>
        <span className="text-[#4a4843] font-medium">Tools</span>
      </nav>

      {/* Page Header */}
      <header className="space-y-3 max-w-3xl">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1a1a18]">
          Free Map Tools
        </h1>
        <p className="text-sm sm:text-[15px] leading-relaxed text-[#4a4843]">
          {toolCount} interactive tools for finding locations, measuring distances and areas, converting coordinates, looking up the city / country / US state for any lat-lng pair, finding the nearest National Park, generating Google Maps embed code, viewing KML, GeoJSON, and GPX files in the browser with one-click conversion between all three, exploring county and demographic data, creating annotated cartographic maps, looking up elevation or time zones, tracking tonight&apos;s moon phase, tunnelling through the Earth on twin globes, and mapping Earth&apos;s major geographic lines — Equator, Tropics, Polar Circles, Prime Meridian, International Date Line. All tools are free and work in your browser — no sign-up required.
        </p>
        <p className="text-xs sm:text-sm text-[#8a8880] pt-1">
          Looking for data instead of tools? Browse the{' '}
          <Link
            href="/states/"
            className="text-[#2a6e4e] hover:underline font-medium border-b border-[#2a6e4e]/30"
          >
            US counties by state
          </Link>{' '}
          reference pages — one per state, with population, area, and median income for every county.
        </p>
      </header>

      {/* Interactive Tools Directory Client View */}
      <ToolsDirectoryClient sections={toolSections} />

      {/* Section: Frequently Asked Questions (People Also Ask) */}
      <section className="border-t border-[#e8e6e1] pt-12 space-y-6">
        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#2a6e4e]">
            Frequently Asked Questions
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1a1a18]">
            People Also Ask About Online Map Tools
          </h2>
          <p className="text-sm text-[#6b6860] max-w-2xl">
            Direct answers to common questions about measuring distance, drawing radius perimeters, converting coordinates, and accessing public geographic data.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {toolsFaqs.map((faq, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-[#e8e6e1] bg-[#fcfbf9] p-5 sm:p-6 space-y-2.5 transition-shadow hover:shadow-xs"
            >
              <h3 className="text-base font-semibold text-[#1a1a18] flex items-start gap-2">
                <span className="font-serif text-[#2a6e4e] font-bold text-lg leading-none shrink-0 mt-0.5">
                  Q.
                </span>
                <span>{faq.q}</span>
              </h3>
              <p className="text-xs sm:text-sm text-[#54524b] leading-relaxed pl-5">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>
      <AdSlot variant="native" />
    </div>
  );
}
