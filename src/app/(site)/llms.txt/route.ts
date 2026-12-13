import { NextResponse } from 'next/server';
import { SITE_CONFIG } from '@/lib/seo/metadata';
import { getAllTools } from '@/lib/tools/registry';
import { getAllBlankMaps } from '@/data/maps/blank-maps-registry';
import { getAllStates } from '@/data/states/states-registry';
import { getAllBlogPosts } from '@/data/blog/posts';
import { getAllGuides } from '@/data/guides/guides-registry';
import { getAllGlossaryTerms } from '@/data/glossary/glossary-registry';

export const dynamic = 'force-static';

/**
 * llms.txt inventory. Every section is generated from the same registries
 * that drive the pages and sitemap, so a tool/map/state/article added to a
 * registry appears here automatically — do not hardcode item lists.
 * The one exception is LEARN_PILLARS: the PILLARS record lives unexported
 * inside src/app/learn/[slug]/page.tsx (mirrored the same way in
 * src/app/sitemap.ts), so keep this list in sync when a pillar is added.
 */
const LEARN_PILLARS: { slug: string; title: string }[] = [
  { slug: 'map-measurement', title: 'Map Measurement & Geodetic Calculation' },
  { slug: 'coordinates-and-geodesy', title: 'Coordinate Reference Systems & Geodesy' },
  { slug: 'gis-file-formats', title: 'GIS File Formats & Spatial Interoperability' },
  { slug: 'kml-vs-kmz', title: 'KML vs KMZ: File Differences, Uses, and Conversion Workflows' },
  { slug: 'how-to-open-kml-file', title: 'How to Open a KML File Online, on Windows, Mac, and Mobile' },
  { slug: 'kml-to-google-earth', title: 'How to Import KML and KMZ Files into Google Earth' },
  { slug: 'kml-coordinate-order', title: 'KML Coordinate Order: Longitude, Latitude, and Altitude Explained' },
  { slug: 'kml-vs-geojson', title: 'KML vs GeoJSON: Which GIS Format Should You Use?' },
  { slug: 'kml-to-csv-guide', title: 'KML to CSV: Export Placemark Data and Coordinates Safely' },
  { slug: 'kml-to-gpx-guide', title: 'KML to GPX: Convert Google Earth Routes for GPS Devices' },
  { slug: 'kml-to-shapefile-guide', title: 'KML to Shapefile: Files, Workflows, and Conversion Limits' },
  { slug: 'location-and-boundaries', title: 'Location & Administrative Boundaries' },
  { slug: 'elevation-time-and-astronomy', title: 'Elevation, Solar Astronomy & Time' },
];

/** Worksheet routes are standalone pages, not registry entries. */
const WORKSHEETS: { path: string; title: string; description: string }[] = [
  {
    path: '/maps/blank/united-states/worksheet/',
    title: 'US States Map Worksheet',
    description: 'Printable worksheet to label all 50 US states plus Washington, DC, with an answer key.',
  },
  {
    path: '/maps/blank/world/worksheet/',
    title: 'World Map Worksheet',
    description: 'Printable worksheet to label 195 countries on a blank world outline, with an answer key.',
  },
  {
    path: '/worksheets/europe-map/',
    title: 'Europe Map Worksheet',
    description: 'Printable Europe map worksheet with numbered countries and an answer key (US Letter and A4).',
  },
  {
    path: '/maps/caribbean/',
    title: 'Caribbean Map',
    description: 'Caribbean reference map with island nations, territories, and capitals.',
  },
  {
    path: '/maps/mediterranean-sea/',
    title: 'Mediterranean Sea Map',
    description: 'Mediterranean Sea reference map with bordering countries and capitals by shore.',
  },
];

function clean(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

/** First sentence of a definition, for compact glossary lines. */
function firstSentence(text: string): string {
  const flat = clean(text);
  const match = flat.match(/^.*?[.!?](?=\s|$)/);
  return match ? match[0] : flat;
}

export async function GET() {
  const base = SITE_CONFIG.domain;
  const tools = getAllTools();
  const blankMaps = [...getAllBlankMaps()].sort(
    (a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name),
  );
  const states = [...getAllStates()].sort((a, b) => a.name.localeCompare(b.name));
  const posts = getAllBlogPosts();
  const guides = getAllGuides();
  const terms = getAllGlossaryTerms();

  const toolLines = tools
    .map((t) => `- [${t.name}](${base}/tools/${t.slug}/): ${clean(t.description)}`)
    .join('\n');

  const blankMapLines = blankMaps
    .map(
      (m) =>
        `- [Blank ${m.name} Map](${base}/maps/blank/${m.slug}/): Printable ${m.name} outline map (${m.category}) in PDF, SVG, and PNG.`,
    )
    .join('\n');

  const worksheetLines = WORKSHEETS.map(
    (w) => `- [${w.title}](${base}${w.path}): ${w.description}`,
  ).join('\n');

  const stateLines = states
    .map(
      (s) =>
        `- [${s.name} Map & Counties](${base}/states/${s.slug}/): ${s.name} (${s.postalCode}) facts — capital ${s.capital}, ${s.countyCount} counties, FIPS ${s.fipsCode}.`,
    )
    .join('\n');

  const countyLines = states
    .map(
      (s) =>
        `- [${s.name} Counties List & FIPS](${base}/states/${s.slug}/counties/): ${s.countyCount} ${s.name} counties with county seats and FIPS codes.`,
    )
    .join('\n');

  const blogLines = posts
    .map((p) => `- [${clean(p.title)}](${base}/blog/${p.slug}/): ${clean(p.summary)}`)
    .join('\n');

  const guideLines = guides
    .map((g) => `- [${clean(g.title)}](${base}/guides/${g.slug}/): ${clean(g.description)}`)
    .join('\n');

  const learnLines = LEARN_PILLARS.map(
    (p) => `- [${p.title}](${base}/learn/${p.slug}/)`,
  ).join('\n');

  const glossaryLines = terms
    .map((t) => `- [${t.term}](${base}/glossary/${t.slug}/): ${firstSentence(t.directAnswer)}`)
    .join('\n');

  const content = `# ${SITE_CONFIG.name}

> Fast, privacy-conscious geographic tools for measuring, converting, mapping, exploring, and exporting location data — with transparent methods and open data sources. All tools are free with no sign-up; calculations run in the browser.

## Core Hubs
- [All Tools](${base}/tools/): Catalog of ${tools.length} free spatial calculators and converters.
- [Printable Blank Maps](${base}/maps/blank/): ${blankMaps.length} vector and PDF outlines of the world, continents, countries, and US states.
- [US State & County Hub](${base}/states/): County lists, FIPS codes, capitals, and facts for all 50 states plus DC.
- [Blog](${base}/blog/): ${posts.length} map tutorials and geospatial studies.
- [Guides](${base}/guides/): ${guides.length} step-by-step cartography and GIS guides.
- [Learn](${base}/learn/): ${LEARN_PILLARS.length} learning pillars on measurement, coordinates, GIS formats, and KML.
- [Glossary](${base}/glossary/): ${terms.length} GIS, KML, and geodesy definitions.
- [Methodology & Geodesy](${base}/methodology/): Karney WGS84 geodesic algorithms and spherical approximations.
- [Data Sources & Provenance](${base}/data-sources/): OpenStreetMap, Natural Earth, US Census, NOAA, and Open-Meteo licenses.

## Interactive Tools (${tools.length})
${toolLines}

## Printable Blank Maps (${blankMaps.length})
${blankMapLines}

## Map Worksheets (${WORKSHEETS.length})
${worksheetLines}

## US States (${states.length})
${stateLines}

## US Counties by State (${states.length})
${countyLines}

## Blog Articles (${posts.length})
${blogLines}

## Guides (${guides.length})
${guideLines}

## Learn Pillars (${LEARN_PILLARS.length})
${learnLines}

## Glossary (${terms.length})
${glossaryLines}
`;

  return new NextResponse(content, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  });
}
