import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { getAllBlankMaps, getBlankMapBySlug } from '@/data/maps/blank-maps-registry';
import { BlankMapViewer } from '@/features/maps/BlankMapViewer';
import { MapFaqAccordion } from '@/components/maps/MapFaqAccordion';
import { buildCanonicalUrl, buildBlankMapSeoTitle, buildBlankMapSeoDescription, blankMapUnitsPhrase, withDefiniteArticle, SITE_CONFIG } from '@/lib/seo/metadata';
import { AmazonRecommendations } from '@/components/common/AmazonRecommendations';
import { AdSlot } from '@/components/common/AdSlot';
import { PrintButton } from '@/components/maps/PrintButton';
import { EmbedCodeBox } from '@/components/tools/EmbedCodeBox';
import type { BlankMapEntry } from '@/data/maps/blank-maps-registry';

/** Human phrase for the subdivisions shown, with fact-checked special cases. */
function unitsPhrase(mapItem: BlankMapEntry): string {
  if (mapItem.slug === 'united-states') return '50 states and Washington, DC';
  if (mapItem.slug === 'world')
    return '195 countries (193 UN member states plus Vatican City and Palestine)';
  if (mapItem.slug === 'district-of-columbia') return 'Washington, DC';
  if (mapItem.slug === 'germany') return 'the national outline (Bundesland boundaries not included yet)';
  if (mapItem.slug === 'india') return 'the national outline (state boundaries not included yet)';
  return `${mapItem.adminUnitsCount} ${mapItem.adminUnitsName.toLowerCase()}`;
}

/** Blueprint title/H1: "Blank US Map: Printable 50 States Outline (PDF, SVG, PNG)". */
function pageTopic(mapItem: BlankMapEntry): string {
  if (mapItem.slug === 'united-states')
    return 'Blank US Map: Printable 50 States Outline (PDF, SVG, PNG)';
  if (mapItem.slug === 'world')
    return 'Blank World Map: Printable Outline with 195 Countries';
  if (mapItem.slug === 'germany')
    return 'Blank Germany Map: Printable National Outline (PDF, SVG, PNG)';
  if (mapItem.slug === 'india')
    return 'Blank India Map Outline: Printable National Outline (PDF, SVG, PNG)';
  if (mapItem.slug === 'europe')
    return `Blank Europe Map: Printable Outline with ${mapItem.adminUnitsCount} Countries (PDF, SVG, PNG)`;
  if (mapItem.category === 'us-state' && mapItem.adminUnitsCount > 1)
    return `Blank ${mapItem.name} Map: Printable ${mapItem.adminUnitsName} Outline (PDF, SVG, PNG)`;
  return `Blank ${mapItem.name} Map: Printable Outline (PDF, SVG, PNG)`;
}


/** Parent continent / country map slug for a region, when one exists. */
const REGION_PARENT_SLUG: Record<string, string> = {
  Europe: 'europe',
  Asia: 'asia',
  Africa: 'africa',
  'North America': 'north-america',
  'South America': 'south-america',
  Oceania: 'oceania',
  'United States': 'united-states',
};

/**
 * Neighbor / same-region blank maps for internal linking. Real
 * neighbors (from borderingEntities) come first, then the parent
 * continent/country map, then same-region maps in a deterministic
 * rotation keyed by this page's slug — so long-tail country pages
 * receive links instead of the same first 8 registry entries.
 */
function relatedBlankMaps(mapItem: BlankMapEntry): BlankMapEntry[] {
  const all = getAllBlankMaps();
  const byName = new Map(all.map((m) => [m.name.toLowerCase(), m]));
  const picked: BlankMapEntry[] = [];
  const seen = new Set<string>([mapItem.slug]);
  const add = (m: BlankMapEntry | undefined) => {
    if (m && !seen.has(m.slug)) {
      seen.add(m.slug);
      picked.push(m);
    }
  };

  for (const entity of mapItem.facts.borderingEntities ?? []) {
    add(byName.get(entity.replace(/\s*\([^)]*\)\s*$/, '').trim().toLowerCase()));
  }
  const parentSlug = REGION_PARENT_SLUG[mapItem.region];
  if (parentSlug) add(all.find((m) => m.slug === parentSlug));
  if (mapItem.category === 'continent') {
    add(all.find((m) => m.slug === 'world'));
  }

  let hash = 0;
  for (const ch of mapItem.slug) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  const fillFrom = (pool: BlankMapEntry[]) => {
    if (pool.length === 0) return;
    const start = hash % pool.length;
    for (let i = 0; i < pool.length && picked.length < 12; i++) {
      add(pool[(start + i) % pool.length]);
    }
  };
  const bySlug = (a: BlankMapEntry, b: BlankMapEntry) =>
    a.slug.localeCompare(b.slug);
  if (mapItem.slug === 'world') {
    fillFrom(all.filter((m) => m.category === 'continent').sort(bySlug));
  }
  // Same region first, then same category, each in slug rotation.
  fillFrom(
    all
      .filter((m) => m.slug !== mapItem.slug && m.region === mapItem.region)
      .sort(bySlug)
  );
  fillFrom(
    all
      .filter((m) => m.slug !== mapItem.slug && m.category === mapItem.category)
      .sort(bySlug)
  );
  return picked.slice(0, 12);
}

/** 40–60 word answer-first summary rendered under the H1. */
function answerFirstParagraph(mapItem: BlankMapEntry): string {
  const place = withDefiniteArticle(mapItem.name);
  const units =
    mapItem.slug === 'united-states'
      ? 'all 50 states and Washington, DC'
      : mapItem.slug === 'world'
        ? '195 countries'
        : mapItem.slug === 'district-of-columbia'
          ? 'Washington, DC'
          : mapItem.slug === 'germany' || mapItem.slug === 'india'
            ? 'the national outline'
            : `${mapItem.adminUnitsCount} ${mapItem.adminUnitsName}`;
  return `A blank map of ${place} shows ${units} as unlabeled outlines you can print or edit for free. Download blank, labeled, colored, or city versions in PDF, SVG, or PNG — no sign-up and no watermark. The files are public domain (CC0), so they work for lessons, quizzes, presentations, and commercial projects.`;
}

export async function generateStaticParams() {
  return getAllBlankMaps().map((m) => ({ slug: m.slug }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await props.params;
  const mapItem = getBlankMapBySlug(slug);
  if (!mapItem) return {};

  // No brand suffix: it pushed the format hook into SERP truncation.
  const title = buildBlankMapSeoTitle(mapItem);
  const description = buildBlankMapSeoDescription(mapItem);
  const canonical = buildCanonicalUrl(`/maps/blank/${mapItem.slug}`);

  return {
    title,
    description,
    keywords: [
      `blank ${mapItem.name.toLowerCase()} map`,
      `printable ${mapItem.name.toLowerCase()} map`,
      `${mapItem.name.toLowerCase()} map outline`,
      `${mapItem.name.toLowerCase()} blank map pdf`,
      `${mapItem.name.toLowerCase()} svg map`,
      ...mapItem.keywords,
    ],
    alternates: { canonical },
    openGraph: {
    locale: 'en_US',
      title,
      description,
      url: canonical,
      type: 'website',
      images: [
        {
          url: `${SITE_CONFIG.domain}/og-image.png`,
          width: 1200,
          height: 630,
          alt: `Blank Map of ${withDefiniteArticle(mapItem.name)}`,
        },
      ],
    },
    twitter: {
      images: ['https://geomapsuite.com/og-image.png'],
      card: 'summary_large_image',
      title,
      description: `Free printable blank map of ${withDefiniteArticle(mapItem.name)} — ${blankMapUnitsPhrase(mapItem)}. PDF, SVG, and PNG downloads. No sign-up.`,
    },
  };
}

export default async function BlankMapPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const mapItem = getBlankMapBySlug(slug);

  if (!mapItem) {
    notFound();
  }

  // Canonicalize URL: if accessed via an alias or alternate slug, permanently redirect
  if (slug !== mapItem.slug) {
    permanentRedirect(`/maps/blank/${mapItem.slug}/`);
  }

  const relatedMaps = relatedBlankMaps(mapItem);

  const subType = mapItem.adminUnitsName.split(' ')[0] || 'Subdivisions';
  const density = (mapItem.areaSqKm > 0 ? (parseFloat(mapItem.population) * (mapItem.population.includes('Million') ? 1000000 : mapItem.population.includes('Billion') ? 1000000000 : 1)) / mapItem.areaSqKm : 0);
  const densityFormatted = density > 0 ? `${Math.round(density / 0.386102).toLocaleString('en-US')} / mi² (${Math.round(density).toLocaleString('en-US')} / km²)` : '—';

  // Specific FAQs for this territory/state/country
  const specificFaqs = (mapItem.faqs || []).map((f) => ({
    q: f.q,
    a: f.a,
  }));

  // Comprehensive People Also Ask style FAQ list
  const generalFaqs = [
    {
      q: `Is the blank map of ${withDefiniteArticle(mapItem.name)} really free?`,
      a: `Yes. Every variant — blank, labeled, colored, and ${mapItem.slug === 'united-states' ? 'with cities + counties' : 'with cities'} — is 100% free to download in SVG, PNG, and PDF. No signup, no watermark, and no attribution required. The map is released into the public domain under CC0.`,
    },
    {
      q: `Can I use the ${mapItem.name} map for commercial projects?`,
      a: `Yes. You can use it in textbooks, YouTube videos, slide presentations, blog posts, commercial merchandise, and client reports. Because the underlying boundary data comes from public-domain government sources (US Census Bureau and Natural Earth), you owe nothing to anyone.`,
    },
    {
      q: `What is the difference between SVG, PNG, and PDF?`,
      a: `SVG is vector format — it scales to any dimension with zero pixelation, and you can ungroup and recolor each boundary in Illustrator, Inkscape, or Figma. PNG is a high-resolution raster image (available up to 7,200 px wide) ideal for Word, Google Docs, or Keynote. PDF is optimized for laser printing — it preserves crisp vector paths at standard US Letter, A4, or large poster sizes.`,
    },
    {
      q: `What size will it print at?`,
      a: `The SVG and PDF versions print cleanly at any size with zero quality loss. The PNG renders at 2,400 to 7,200 pixels on the long edge, printing with continuous-tone sharpness up to 48″ × 30″ at 150 DPI or 24″ × 15″ at 300 DPI.`,
    },
    {
      q: `Which variant should I use for a geography quiz?`,
      a: `Use the "Blank" variant for quizzes where students fill in the names themselves, and the "Labeled" variant as the teacher answer key. The "Colored" variant is ideal for visual study guides.${mapItem.slug === 'united-states' ? ' Note the US "With cities + counties" variant shows county outlines, not just the 50 states — the Blank variant is the true 50-states + DC outline.' : ''}`,
    },
    {
      q: `Can I edit the map and add my own custom labels or colors?`,
      a: `Yes. Open the downloaded SVG file in Figma, Adobe Illustrator, or free Inkscape. Every ${subType.toLowerCase().replace(/s$/, '')} is a separate, named SVG path element that you can independently select, recolor, label, or modify.`,
    },
    {
      q: `What subdivisions are shown on this map?`,
      a: `${unitsPhrase(mapItem)} are included as distinct vector paths on the ${mapItem.name} map. Boundaries follow authoritative USGS, US Census Bureau, and Natural Earth datasets.`,
    },
    {
      q: `What cartographic projection is the map drawn in?`,
      a: `${mapItem.recommendedProjection}. This projection minimizes angular and area distortions across ${mapItem.name}'s geographic bounds.`,
    },
    {
      q: `Where does the boundary data come from?`,
      a: `Data is compiled from official open public-domain sources: the US Census Bureau (TIGER/Line and us-atlas) for US geography and Natural Earth (1:50 million scale) for international borders, projected and converted via d3-geo.`,
    },
    {
      q: `How do I print this map at full page size?`,
      a: `Download the PDF, open it in your browser or Acrobat/Preview, select Print, and choose "Scale to fit" or "100%". The aspect ratio is calibrated to fill the printable area of standard US Letter or A4 sheets with comfortable margins.`,
    },
    {
      q: `Does the colored variant follow political party or demographic data?`,
      a: `No. The colors are an arbitrary 12-color pastel harmonic palette chosen purely so that adjacent borders contrast cleanly without heavy ink consumption.`,
    },
    {
      q: `Can I use this map offline?`,
      a: `Yes. Once downloaded to your computer, the SVG, PNG, or PDF file lives locally on your hard drive — no internet connection or server access is required.`,
    },
  ];

  // Specific FAQs take priority at the top, filtered to avoid duplicate topics
  const allFaqs = [
    ...specificFaqs,
    ...generalFaqs.filter(
      (g) => !specificFaqs.some((s) => s.q.toLowerCase().includes(g.q.slice(0, 18).toLowerCase()))
    ),
  ];

  // Schema.org Structured Data
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        'itemListElement': [
          {
            '@type': 'ListItem',
            'position': 1,
            'name': 'Home',
            'item': SITE_CONFIG.domain,
          },
          {
            '@type': 'ListItem',
            'position': 2,
            'name': 'Blank Maps',
            'item': `${SITE_CONFIG.domain}/maps/blank/`,
          },
          {
            '@type': 'ListItem',
            'position': 3,
            'name': mapItem.name,
            'item': `${SITE_CONFIG.domain}/maps/blank/${mapItem.slug}/`,
          },
        ],
      },
      {
        '@type': 'ImageObject',
        'name': `Blank Map of ${withDefiniteArticle(mapItem.name)}`,
        'description': `Free printable blank map of ${withDefiniteArticle(mapItem.name)} — ${unitsPhrase(mapItem)}. PDF, SVG, and PNG downloads. Public domain.`,
        'contentUrl': `${SITE_CONFIG.domain}/maps/blank/${mapItem.slug}.svg`,
        'encodingFormat': 'image/svg+xml',
        'license': 'https://creativecommons.org/publicdomain/zero/1.0/',
        'acquireLicensePage': `${SITE_CONFIG.domain}/maps/blank/${mapItem.slug}/`,
        'creditText': SITE_CONFIG.name,
        'creator': {
          '@type': 'Organization',
          'name': SITE_CONFIG.name,
          'url': SITE_CONFIG.domain,
        },
        'copyrightNotice': `${SITE_CONFIG.name} map artwork is dedicated to the public domain under CC0 1.0.`,
      },
      {
        '@type': 'Dataset',
        'name': `${mapItem.name} boundary geometry`,
        'description': `Boundary geometry for ${mapItem.name} (${unitsPhrase(mapItem)}), derived from public-domain sources.`,
        'license': 'https://creativecommons.org/publicdomain/zero/1.0/',
        'isAccessibleForFree': true,
        'distribution': [
          {
            '@type': 'DataDownload',
            'encodingFormat': 'image/svg+xml',
            'contentUrl': `${SITE_CONFIG.domain}/maps/blank/${mapItem.slug}.svg`,
          },
          {
            '@type': 'DataDownload',
            'encodingFormat': 'image/svg+xml',
            'contentUrl': `${SITE_CONFIG.domain}/maps/blank/${mapItem.slug}-labeled.svg`,
          },
          {
            '@type': 'DataDownload',
            'encodingFormat': 'image/svg+xml',
            'contentUrl': `${SITE_CONFIG.domain}/maps/blank/${mapItem.slug}-colored.svg`,
          },
          {
            '@type': 'DataDownload',
            'encodingFormat': 'image/svg+xml',
            'contentUrl': `${SITE_CONFIG.domain}/maps/blank/${mapItem.slug}-cities.svg`,
          },
        ],
      },
    ],
  };

  return (
    <div className="max-w-[1120px] mx-auto px-4 sm:px-6 py-6 pb-20 space-y-7">
      {/* JSON-LD Script */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="text-[13px] text-[#8a8880] flex items-center gap-1.5">
        <Link href="/" className="hover:text-[#1a1a18] transition-colors">
          Home
        </Link>
        <span className="text-[#c5c2ba]">/</span>
        <Link href="/maps/blank/" className="hover:text-[#1a1a18] transition-colors">
          Blank Maps
        </Link>
        <span className="text-[#c5c2ba]">/</span>
        <span className="text-[#1a1a18] font-medium">{mapItem.name}</span>
      </nav>

      {/* Header Block */}
      <header className="space-y-2">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1a1a18] leading-tight">
          {pageTopic(mapItem)}
        </h1>
        <p className="text-[#6b6860] text-sm sm:text-base leading-relaxed max-w-3xl">
          {answerFirstParagraph(mapItem)}
        </p>
        <p className="text-xs text-[#6b6860]">
          Prepared by the{' '}
          <Link href="/methodology/" className="font-semibold text-[#2a6e4e] hover:underline">
            GeoMap Suite Team
          </Link>
          .
        </p>
        {mapItem.category === 'us-state' && mapItem.adminUnitsCount > 1 && (
          <p className="print-hidden text-sm">
            <Link
              href={`/states/${mapItem.slug}/counties/`}
              className="font-semibold text-[#2a6e4e] hover:underline"
            >
              All {mapItem.adminUnitsCount} {mapItem.name} counties — list, county seats &amp; FIPS codes →
            </Link>
            {' · '}
            <Link
              href="/tools/what-county-am-i-in/"
              className="font-semibold text-[#2a6e4e] hover:underline"
            >
              What county am I in?
            </Link>
          </p>
        )}
        {(mapItem.slug === 'united-states' || mapItem.slug === 'world') && (
          <p className="print-hidden text-sm">
            <Link
              href={`/maps/blank/${mapItem.slug}/worksheet/`}
              className="font-semibold text-[#2a6e4e] hover:underline"
            >
              {mapItem.slug === 'united-states'
                ? 'Printable worksheet: label the 50 states (quiz + answer key) →'
                : 'Printable worksheet: label 195 countries (quiz + answer key) →'}
            </Link>
          </p>
        )}
      </header>

      {/* Quick Answer Banner (4 Columns) */}
      <div className="bg-[#f5f8f6] border border-[#cfe3d8] rounded-xl p-5 grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div>
          <div className="text-[11px] font-semibold text-[#6b6860] tracking-wider uppercase mb-1">
            Free downloads
          </div>
          <div className="font-serif text-lg font-semibold text-[#1a1a18]">
            SVG · PNG · PDF
          </div>
        </div>

        <div>
          <div className="text-[11px] font-semibold text-[#6b6860] tracking-wider uppercase mb-1">
            Variants
          </div>
          <div className="font-serif text-lg font-semibold text-[#1a1a18]">
            4 versions
          </div>
        </div>

        <div>
          <div className="text-[11px] font-semibold text-[#6b6860] tracking-wider uppercase mb-1">
            {mapItem.slug === 'united-states' ? 'states + DC' : subType.toLowerCase()}
          </div>
          <div className="font-serif text-lg font-semibold text-[#1a1a18]">
            {mapItem.slug === 'united-states' ? '50 + DC' : mapItem.adminUnitsCount}
          </div>
        </div>

        <div>
          <div className="text-[11px] font-semibold text-[#6b6860] tracking-wider uppercase mb-1">
            License
          </div>
          <div className="font-serif text-lg font-semibold text-[#1a1a18]">
            Public domain
          </div>
        </div>
      </div>

      {/* Interactive Map Visualizer & Controls Panel */}
      <section className="space-y-4">
        <BlankMapViewer mapItem={mapItem} />
      </section>

      {mapItem.slug === 'united-states' && (
        <EmbedCodeBox
          slug="blank-us-map"
          note="The map artwork is public domain (CC0), so attribution is requested, not licence-required."
        />
      )}

      <AdSlot variant="banner300x250" />

      {/* "On this page" Jump Nav */}
      <nav className="bg-[#f5f3ee] rounded-xl p-4 text-sm">
        <div className="font-semibold text-[#1a1a18] mb-2">On this page</div>
        <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs sm:text-sm text-[#2a6e4e]">
          <a href="#about" className="hover:underline">About this map</a>
          <a href="#factsheet" className="hover:underline">{mapItem.name} factsheet</a>
          <a href="#variants" className="hover:underline">The 4 variants explained</a>
          <a href="#uses" className="hover:underline">Common uses</a>
          <a href="#education" className="hover:underline">Classroom ideas</a>
          <a href="#print" className="hover:underline">How to print</a>
          <a href="#regions" className="hover:underline">{subType.toLowerCase()} list</a>
          <a href="#license" className="hover:underline">License</a>
          <a href="#glossary" className="hover:underline">Glossary</a>
          <a href="#faq" className="hover:underline">FAQ</a>
        </div>
      </nav>

      {/* Main Content Sections */}
      <div className="space-y-12 pt-4">
        
        {/* 1. About */}
        <section id="about" className="space-y-3.5 max-w-[760px]">
          <h2 className="font-serif text-2xl font-semibold text-[#1a1a18] tracking-tight">
            About this blank map of {withDefiniteArticle(mapItem.name)}
          </h2>
          <p className="text-sm sm:text-base text-[#5c5a55] leading-relaxed">
            This is a free, high-resolution blank outline map of {withDefiniteArticle(mapItem.name)}, showing {unitsPhrase(mapItem)}. It is rendered fresh from public-domain boundary data (US Census Bureau via us-atlas or Natural Earth 1:50m) and exported as clean vector paths — no watermark, no signup, and no attribution required.
          </p>
          <p className="text-sm sm:text-base text-[#5c5a55] leading-relaxed">
            {mapItem.name} is home to approximately {mapItem.population} and covers {(mapItem.areaSqKm * 0.386102).toLocaleString('en-US', { maximumFractionDigits: 0 })} mi² ({mapItem.areaSqKm.toLocaleString('en-US')} km²). {mapItem.capital && `The capital is ${mapItem.capital}.`}
          </p>
          <p className="text-sm sm:text-base text-[#5c5a55] leading-relaxed">
            {mapItem.slug === 'united-states'
              ? 'The blank, labeled, and colored variants share the exact same 51 state + DC outlines, so you can download the blank version for student worksheets and print the labeled version as the grading answer key. The fourth variant, "With cities + counties," is a denser map with county-level outlines and major city dots.'
              : 'You can download the blank version for student worksheets, then print the labeled version as the grading answer key.'}
          </p>
        </section>

        {/* 2. Factsheet */}
        <section id="factsheet" className="space-y-3.5">
          <h2 className="font-serif text-2xl font-semibold text-[#1a1a18] tracking-tight">
            {mapItem.name} factsheet
          </h2>
          <div className="bg-white border border-[#e0ddd6] rounded-xl overflow-hidden shadow-2xs">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <tbody className="divide-y divide-[#f0eee8]">
                <tr>
                  <td className="py-3 px-4 text-[#6b6860] w-1/3">Type</td>
                  <td className="py-3 px-4 font-medium text-[#1a1a18]">{mapItem.category === 'us-state' ? 'US State' : mapItem.category === 'country' ? 'Sovereign Country' : 'Continent / Global'}</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 text-[#6b6860]">Continent / Region</td>
                  <td className="py-3 px-4 font-medium text-[#1a1a18]">{mapItem.region}</td>
                </tr>
                {mapItem.capital && (
                  <tr>
                    <td className="py-3 px-4 text-[#6b6860]">Capital</td>
                    <td className="py-3 px-4 font-medium text-[#1a1a18]">{mapItem.capital}</td>
                  </tr>
                )}
                <tr>
                  <td className="py-3 px-4 text-[#6b6860]">Population</td>
                  <td className="py-3 px-4 font-medium text-[#1a1a18]">{mapItem.population}</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 text-[#6b6860]">Surface Area</td>
                  <td className="py-3 px-4 font-medium text-[#1a1a18]">{(mapItem.areaSqKm * 0.386102).toLocaleString('en-US', { maximumFractionDigits: 0 })} mi² ({mapItem.areaSqKm.toLocaleString('en-US')} km²)</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 text-[#6b6860]">Population Density</td>
                  <td className="py-3 px-4 font-medium text-[#1a1a18]">{densityFormatted}</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 text-[#6b6860]">{mapItem.slug === 'united-states' ? 'States + DC' : subType}</td>
                  <td className="py-3 px-4 font-medium text-[#1a1a18]">{mapItem.slug === 'united-states' ? '50 + DC' : mapItem.adminUnitsCount}</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 text-[#6b6860]">Recommended Projection</td>
                  <td className="py-3 px-4 font-medium text-[#1a1a18]">{mapItem.recommendedProjection}</td>
                </tr>
                {mapItem.facts.highestPoint && (
                  <tr>
                    <td className="py-3 px-4 text-[#6b6860]">Highest Elevation</td>
                    <td className="py-3 px-4 font-medium text-[#1a1a18]">{mapItem.facts.highestPoint}</td>
                  </tr>
                )}
                {mapItem.facts.lowestPoint && (
                  <tr>
                    <td className="py-3 px-4 text-[#6b6860]">Lowest Elevation</td>
                    <td className="py-3 px-4 font-medium text-[#1a1a18]">{mapItem.facts.lowestPoint}</td>
                  </tr>
                )}
                {mapItem.facts.primaryRiverOrWater && (
                  <tr>
                    <td className="py-3 px-4 text-[#6b6860]">Primary Waterway</td>
                    <td className="py-3 px-4 font-medium text-[#1a1a18]">{mapItem.facts.primaryRiverOrWater}</td>
                  </tr>
                )}
                {mapItem.facts.standardTimeZones && (
                  <tr>
                    <td className="py-3 px-4 text-[#6b6860]">Time Zones</td>
                    <td className="py-3 px-4 font-medium text-[#1a1a18]">{mapItem.facts.standardTimeZones}</td>
                  </tr>
                )}
                {mapItem.facts.isoCode && (
                  <tr>
                    <td className="py-3 px-4 text-[#6b6860]">ISO Code</td>
                    <td className="py-3 px-4 font-medium text-[#1a1a18] font-mono">{mapItem.facts.isoCode}</td>
                  </tr>
                )}
                {mapItem.facts.postalCode && (
                  <tr>
                    <td className="py-3 px-4 text-[#6b6860]">Postal Code</td>
                    <td className="py-3 px-4 font-medium text-[#1a1a18] font-mono">{mapItem.facts.postalCode}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* 3. The 4 Variants Explained */}
        <section id="variants" className="space-y-4 max-w-[760px]">
          <h2 className="font-serif text-2xl font-semibold text-[#1a1a18] tracking-tight">
            The 4 variants explained
          </h2>
          <p className="text-sm sm:text-base text-[#5c5a55] leading-relaxed">
            We generate four versions of every map from the same source geometry. Pick the one that fits your project — and remember, every variant is downloadable as SVG, PNG, or PDF.
          </p>

          <div className="space-y-4 pt-1">
            <div>
              <h3 className="font-serif text-lg font-semibold text-[#1a1a18] mb-1">
                1. Blank outline
              </h3>
              <p className="text-sm text-[#5c5a55] leading-relaxed">
                The basic outline. Every {subType.toLowerCase().replace(/s$/, '')} is shown as a separate vector path with no fill, just a thin border. This is the version you want for tests, fill-in-the-blank homework, or as a starting point for your own custom GIS overlay.
              </p>
            </div>

            <div>
              <h3 className="font-serif text-lg font-semibold text-[#1a1a18] mb-1">
                2. Labeled
              </h3>
              <p className="text-sm text-[#5c5a55] leading-relaxed">
                Same outline, but with the {subType.toLowerCase().replace(/s$/, '')} names placed cleanly at each geographic centroid. Use this version as the classroom answer key or for fast visual reference when you don&apos;t have time to add labels yourself.
              </p>
            </div>

            <div>
              <h3 className="font-serif text-lg font-semibold text-[#1a1a18] mb-1">
                3. Colored
              </h3>
              <p className="text-sm text-[#5c5a55] leading-relaxed">
                Each jurisdiction is filled from an ink-saving 12-color pastel palette so that adjacent territories contrast clearly. The colors are arbitrary and non-political — use this when you want an immediate, vibrant layout without manual coloring.
              </p>
            </div>

            <div>
              <h3 className="font-serif text-lg font-semibold text-[#1a1a18] mb-1">
                4. {mapItem.slug === 'united-states' ? 'With cities + counties' : 'With cities'}
              </h3>
              <p className="text-sm text-[#5c5a55] leading-relaxed">
                {mapItem.slug === 'united-states'
                  ? 'A denser map than the other three variants: 3,193 county-level outlines plus anchor dots and labels for 30 major cities. The blank, labeled, and colored variants above show only the 51 state + DC outlines — pick this one when you need counties, not just states.'
                  : 'The outline plus anchor dots and typographic labels for top major metropolitan centers and the capital. Ideal for travel projects, economic corridors, or wherever readers require urban navigational anchors.'}
              </p>
            </div>
          </div>
        </section>

        {/* 4. Common Uses */}
        <section id="uses" className="space-y-4 max-w-[760px]">
          <h2 className="font-serif text-2xl font-semibold text-[#1a1a18] tracking-tight">
            What people use blank maps of {withDefiniteArticle(mapItem.name)} for
          </h2>

          <div className="space-y-4 text-sm text-[#5c5a55] leading-relaxed">
            <div>
              <h3 className="font-serif text-base font-semibold text-[#1a1a18] mb-1">
                K-12 and university teaching
              </h3>
              <p>
                Geography, history, and social studies instructors use blank maps of {withDefiniteArticle(mapItem.name)} for quizzes (&ldquo;label the {subType.toLowerCase()}&rdquo;), homework worksheets, and unit-assessment answer keys. The blank/labeled pair ensures the questions and solutions line up identically.
              </p>
            </div>

            <div>
              <h3 className="font-serif text-base font-semibold text-[#1a1a18] mb-1">
                YouTube and content creation
              </h3>
              <p>
                Video essayists and documentarians use the colored or cities variant as vector base layers in After Effects, DaVinci Resolve, or Premiere. Because SVG is purely mathematical, you can scale into regional close-ups in 4K resolution with zero pixelation.
              </p>
            </div>

            <div>
              <h3 className="font-serif text-base font-semibold text-[#1a1a18] mb-1">
                Sales and marketing territory mapping
              </h3>
              <p>
                Businesses use blank maps to plan distributor territories, franchise coverage, or logistics routes. Open the SVG in Figma or Adobe Illustrator, drop colored fills onto target zones, and generate an executive-ready territory slide in minutes.
              </p>
            </div>

            <div>
              <h3 className="font-serif text-base font-semibold text-[#1a1a18] mb-1">
                Data visualization and choropleths
              </h3>
              <p>
                Data journalists and GIS analysts use our clean SVG geometry for choropleth maps. Each boundary path contains a stable ID, making it straightforward to shade by population, economic indicators, or climate data using D3.js, Observable, or Python.
              </p>
            </div>

            <div>
              <h3 className="font-serif text-base font-semibold text-[#1a1a18] mb-1">
                Travel scrapbooks and bucket lists
              </h3>
              <p>
                Travelers print a blank map of {withDefiniteArticle(mapItem.name)} and shade each region as they visit. By the end of a trip, you have a personalized physical keepsake without subscriptions.
              </p>
            </div>
          </div>
        </section>

        {/* 5. Classroom Ideas */}
        <section id="education" className="space-y-4 max-w-[760px]">
          <h2 className="font-serif text-2xl font-semibold text-[#1a1a18] tracking-tight">
            Classroom ideas for the {mapItem.name} blank map
          </h2>
          <p className="text-sm text-[#5c5a55]">
            A blank map is a Swiss-army knife for geography education. A few exercises that work across elementary through college curricula:
          </p>

          <ul className="list-disc pl-5 space-y-2 text-sm text-[#5c5a55] leading-relaxed">
            <li><strong>Label race:</strong> Print the blank version, give students 10 minutes to write down as many {subType.toLowerCase()} as they can recall, and grade against the labeled variant.</li>
            <li><strong>Color by region:</strong> Group {subType.toLowerCase()} by climate, economic output, or historical development and have students construct a legend.</li>
            <li><strong>Population dot map:</strong> Have students place dots proportional to regional population density to visualize demographic concentration.</li>
            <li><strong>Current events tracker:</strong> Have students place pins or stickers on regions highlighted in weekly news reports.</li>
            <li><strong>Expedition planner:</strong> Map historical exploration routes or modern interstate freight corridors across the terrain.</li>
          </ul>
        </section>

        {/* 6. How to Print */}
        <section id="print" className="space-y-4 max-w-[760px]">
          <h2 className="font-serif text-2xl font-semibold text-[#1a1a18] tracking-tight">
            How to print the {mapItem.name} map
          </h2>
          <p className="text-sm text-[#5c5a55] leading-relaxed">
            For most home and classroom users, the PDF option is easiest. Download the PDF, open it in your viewer, and hit print with &ldquo;Scale to fit&rdquo; enabled. The file is sized to fill US Letter and A4 pages with balanced margins.
          </p>

          <div className="space-y-3 text-sm text-[#5c5a55] leading-relaxed">
            <div>
              <h3 className="font-serif text-base font-semibold text-[#1a1a18] mb-1">
                For best print quality
              </h3>
              <p>
                Use the vector SVG or PDF files — both preserve continuous curves at any scale. If using PNG, choose the 2,400 px Print or 4,800 px Poster resolution to prevent pixel blurriness on paper.
              </p>
            </div>

            <div>
              <h3 className="font-serif text-base font-semibold text-[#1a1a18] mb-1">
                For poster and large-format printing
              </h3>
              <p>
                Take the vector SVG or PDF to any print shop. Because vectors have no resolution ceiling, a single file prints with identical razor sharpness at 8.5″ × 11″ or 36″ × 48″ wall-poster dimensions.
              </p>
            </div>
          </div>
        </section>

        {/* 7. Subdivisions Directory */}
        {mapItem.subdivisions && mapItem.subdivisions.length > 0 && (
          <section id="regions" className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#1a1a18] tracking-tight">
              {mapItem.name} {subType.toLowerCase()} list
            </h2>
            <div className="bg-white border border-[#e0ddd6] rounded-xl overflow-hidden shadow-2xs">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-[#f5f3ee] border-b border-[#e0ddd6]">
                      <th className="py-3 px-4 font-semibold text-[#1a1a18]">Subdivision</th>
                      <th className="py-3 px-4 font-semibold text-[#1a1a18]">Code</th>
                      <th className="py-3 px-4 font-semibold text-[#1a1a18]">Capital / Seat</th>
                      <th className="py-3 px-4 font-semibold text-[#1a1a18]">Classification</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f0eee8]">
                    {mapItem.subdivisions.map((sub, idx) => (
                      <tr key={idx} className="hover:bg-[#faf9f6] transition-colors">
                        <td className="py-3 px-4 font-medium text-[#1a1a18]">{sub.name}</td>
                        <td className="py-3 px-4 font-mono text-[#6b6860]">{sub.code || '—'}</td>
                        <td className="py-3 px-4 text-[#5c5a55]">{sub.capital || '—'}</td>
                        <td className="py-3 px-4 text-[#5c5a55]">{sub.population || sub.type || 'Administrative Unit'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* 8. License */}
        <section id="license" className="space-y-3 max-w-[760px] bg-[#f5f8f6] border border-[#cfe3d8] rounded-xl p-5 sm:p-6">
          <h2 className="font-serif text-xl font-semibold text-[#1a1a18]">
            Creative Commons CC0 1.0 Universal License
          </h2>
          <p className="text-sm text-[#2d5a3f] leading-relaxed">
            This map and its vector boundary coordinates are dedicated to the public domain worldwide under CC0. You can copy, modify, distribute, publish, and commercialize the work without asking permission and without any requirement for attribution.
          </p>
        </section>

        {/* 9. Cartographic Glossary */}
        <section id="glossary" className="space-y-4 max-w-[760px]">
          <h2 className="font-serif text-2xl font-semibold text-[#1a1a18] tracking-tight">
            Cartographic glossary
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div className="border border-[#e0ddd6] rounded-xl p-4 bg-white">
              <strong className="block font-semibold text-[#1a1a18] mb-1">Vector vs. Raster</strong>
              <p className="text-[#5c5a55]">
                Vector files (SVG/PDF) use geometric coordinates that never lose quality when scaled. Raster files (PNG/JPEG) store fixed grids of pixels that blur when enlarged.
              </p>
            </div>

            <div className="border border-[#e0ddd6] rounded-xl p-4 bg-white">
              <strong className="block font-semibold text-[#1a1a18] mb-1">Map Projection</strong>
              <p className="text-[#5c5a55]">
                A mathematical formula that translates Earth&apos;s curved 3D surface onto flat 2D paper while managing distortions in area, distance, and direction.
              </p>
            </div>

            <div className="border border-[#e0ddd6] rounded-xl p-4 bg-white">
              <strong className="block font-semibold text-[#1a1a18] mb-1">Centroid</strong>
              <p className="text-[#5c5a55]">
                The calculated geographic center of mass of a polygon, used by cartographers to place region labels with optimal visual balance.
              </p>
            </div>

            <div className="border border-[#e0ddd6] rounded-xl p-4 bg-white">
              <strong className="block font-semibold text-[#1a1a18] mb-1">DPI (Dots Per Inch)</strong>
              <p className="text-[#5c5a55]">
                Measure of print resolution. 150 DPI is standard for student handouts; 300 DPI delivers continuous photo-quality sharpness for publications.
              </p>
            </div>
          </div>
        </section>

        <AdSlot variant="native" />

        {/* 10. FAQ Accordion */}
        <MapFaqAccordion
          faqs={allFaqs}
          mapName={mapItem.name}
          title={`Frequently Asked Questions: ${mapItem.name} Blank Map`}
        />

        {/* 11. Related Maps */}
        {relatedMaps.length > 0 && (
          <section id="related" className="space-y-4 pt-4 border-t border-[#e0ddd6]">
            <h2 className="font-serif text-2xl font-semibold text-[#1a1a18] tracking-tight">
              Neighboring and related blank maps
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {relatedMaps.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/maps/blank/${rel.slug}/`}
                  className="p-3 bg-white border border-[#e0ddd6] hover:border-[#2a6e4e] rounded-xl transition-all flex flex-col justify-between shadow-2xs group"
                >
                  <div className="aspect-[1.6] bg-[#f0ede6] rounded-lg p-1.5 flex items-center justify-center overflow-hidden mb-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/maps/blank/${rel.slug}.svg`}
                      alt=""
                      className="w-full h-full object-contain block opacity-85 group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold text-[#6b6860] uppercase block">
                      {rel.category.replace('-', ' ')}
                    </span>
                    <span className="text-xs font-semibold text-[#1a1a18] group-hover:text-[#2a6e4e] transition-colors line-clamp-1">
                      Blank {rel.name} map
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Affiliate block on top blank-map pages only (US, world, Texas) */}
        {(mapItem.slug === 'united-states' || mapItem.slug === 'world' || mapItem.slug === 'texas') && (
          <AmazonRecommendations
            context={mapItem.slug === 'world' ? 'world' : 'us'}
            heading="Maps and geography gear"
          />
        )}

      </div>

      {/* Sticky download bar (hidden when printing) */}
      <div className="print-hidden fixed inset-x-0 bottom-0 z-40 border-t border-[#e0ddd6] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1120px] flex-wrap items-center gap-2 px-4 py-2.5 sm:px-6">
          <span className="mr-1 hidden text-sm font-semibold text-[#1a1a18] sm:inline">
            Blank {mapItem.name} map
          </span>
          <a href={`/maps/blank/${mapItem.slug}.svg`} download className="rounded-lg bg-[#2a6e4e] px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#235c41]">
            Download SVG
          </a>
          <a href={`/maps/blank/${mapItem.slug}-labeled.svg`} download className="rounded-lg border border-[#e0ddd6] bg-white px-3.5 py-2 text-sm font-semibold text-[#1a1a18] hover:border-[#2a6e4e] hover:text-[#2a6e4e]">
            Labeled
          </a>
          <a href={`/maps/blank/${mapItem.slug}-colored.svg`} download className="rounded-lg border border-[#e0ddd6] bg-white px-3.5 py-2 text-sm font-semibold text-[#1a1a18] hover:border-[#2a6e4e] hover:text-[#2a6e4e]">
            Colored
          </a>
          <a href={`/maps/blank/${mapItem.slug}-cities.svg`} download className="rounded-lg border border-[#e0ddd6] bg-white px-3.5 py-2 text-sm font-semibold text-[#1a1a18] hover:border-[#2a6e4e] hover:text-[#2a6e4e]">
            {mapItem.slug === 'united-states' ? 'With cities + counties' : 'With cities'}
          </a>
          <span className="ml-auto">
            <PrintButton label="Print" />
          </span>
        </div>
      </div>
    </div>
  );
}
