import { Metadata } from 'next';
import { ToolRegistryItem } from '../tools/registry';

export const SITE_CONFIG = {
  name: process.env.NEXT_PUBLIC_SITE_NAME || 'GeoMap Suite',
  domain: (process.env.NEXT_PUBLIC_SITE_URL || 'https://geomapsuite.com').replace(/\/$/, ''),
  description: 'Free online map tools for radius circles, land area, distance, GPS coordinates, elevation, GIS files, and printable blank maps. No account required.',
  author: 'GeoMap Suite Team',
  twitterHandle: '@geomapsuite',
};

/**
 * Builds a strict canonical URL with trailing slash.
 */
export function buildCanonicalUrl(path: string): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const normalized = cleanPath.endsWith('/') ? cleanPath : `${cleanPath}/`;
  return `${SITE_CONFIG.domain}${normalized}`;
}

/** Keep search titles concise while preserving the page topic and site brand. */
export function buildSeoTitle(topic: string, maxLength = 65): string {
  const brand = ` | ${SITE_CONFIG.name}`;
  const cleanTopic = topic.replace(/\s+/g, ' ').trim();
  const maxTopicLength = maxLength - brand.length;
  if (cleanTopic.length <= maxTopicLength) return `${cleanTopic}${brand}`;

  const clipped = cleanTopic.slice(0, maxTopicLength - 1);
  const wordBoundary = clipped.lastIndexOf(' ');
  const shortTopic = (wordBoundary > 20 ? clipped.slice(0, wordBoundary) : clipped).trim();
  return `${shortTopic}…${brand}`;
}

/** Provide a concise, human-readable snippet; search engines may generate their own. */
export function buildSeoDescription(description: string, maxLength = 160): string {
  const cleanDescription = description.replace(/\s+/g, ' ').trim();
  if (cleanDescription.length <= maxLength) return cleanDescription;

  const firstSentenceEnd = cleanDescription.search(/[.!?](?:\s|$)/);
  if (firstSentenceEnd >= 90 && firstSentenceEnd <= maxLength) {
    return cleanDescription.slice(0, firstSentenceEnd + 1);
  }

  const clipped = cleanDescription.slice(0, maxLength - 1);
  const wordBoundary = clipped.lastIndexOf(' ');
  return `${(wordBoundary > 110 ? clipped.slice(0, wordBoundary) : clipped).trim()}…`;
}

const FLAGSHIP_TITLES: Record<string, string> = {
  'map-radius': 'Map Radius Tool: Draw a Radius Circle Around Any Address',
  'what-county-am-i-in': 'What County Am I In? Find Your County by GPS or Address',
  'distance-between-places': 'Distance Between Places — Straight Line & Geodesic Distance',
  'map-area-calculator': 'Map Area Calculator: Measure Land Area in Acres & Hectares',
  'drive-time-map': 'Drive Time Map: Approximate Travel Rings by Average Speed',
  'elevation-finder': 'Elevation Finder — What Is My Elevation Above Sea Level?',
  'what-is-my-elevation': 'What Is My Elevation? — Check Elevation at My Location',
  'latitude-longitude-finder': 'Latitude & Longitude Finder: GPS Coordinates, DMS & UTM',
  'address-to-coordinates': 'Address to Coordinates — Get GPS Lat Long from Address',
  'coordinates-to-address': 'Coordinates to Address — Reverse Geocoding Lookup',
  'gps-coordinate-converter': 'GPS Coordinate Converter — DD, DMS, DDM, UTM & MGRS',
  'kml-viewer': 'Free KML Viewer Online — Open & View Google Earth Files',
  'kml-to-csv': 'KML to CSV Converter — Export Placemark Data Online',
  'kml-to-gpx': 'KML to GPX Converter — Export Routes for GPS Devices',
  'kml-editor': 'KML Editor Online — Edit Placemark Names & Styles',
  'kml-validator': 'KML Validator — Check KML XML & Coordinates Online',
  'kml-to-kmz': 'KML to KMZ Converter — Create Google Earth KMZ Files',
  'kmz-to-kml': 'KMZ to KML Converter — Extract Google Earth KML Files',
  'kml-tools': 'KML Tools Online — View, Convert, Edit & Validate KML',
  'gpx-viewer': 'Free GPX Viewer Online — View GPS Trails & Elevation Profile',
  'geojson-viewer': 'Free GeoJSON Viewer Online — Visualize & Inspect GeoJSON',
  'shapefile-viewer': 'Free Shapefile Viewer Online — View SHP Files in Browser',
  'csv-to-map': 'CSV to Map — Plot Spreadsheet Locations on Interactive Map',
  'map-drawer': 'Map Drawer — Draw Custom Lines, Polygons & Pins on Map',
  'equator': 'Equator Map — Interactive Map at 0° Latitude',
  'tropic-of-cancer': 'Tropic of Cancer Map — Latitude & Countries',
  'tropic-of-capricorn': 'Tropic of Capricorn Map — Latitude & Countries',
  'arctic-circle': 'Arctic Circle Map — Latitude & Countries',
  'antarctic-circle': 'Antarctic Circle Map — Latitude & Facts',
  'prime-meridian': 'Prime Meridian Map — 0° Longitude & Countries',
  'international-date-line': 'International Date Line Map — 180° & Date Changes',
  'google-maps-embed-code-generator': 'Google Maps Embed Code Generator — Free Iframe',
  'map-with-legend-maker': 'Map Legend Maker — Create a Custom Map Legend',
  'color-a-map': 'Color a Map: Fill Countries & States, Export SVG/PNG',
  'us-time-zone-map': 'US Time Zone Map — Eastern to Pacific Clocks',
  'world-time-zone-map': 'World Time Zone Map — UTC Offsets & Date Line',
};

/**
 * Curated meta descriptions for flagship tools. Drive-time wording must
 * stay honest: approximate average-speed rings, not road routing.
 */
const FLAGSHIP_DESCRIPTIONS: Record<string, string> = {
  'map-radius':
    'Draw a radius circle around any address or point in miles or kilometers. See area and circumference, and export the boundary as GeoJSON or KML. Free, no sign-up.',
  'what-county-am-i-in':
    'Find what county you are in by GPS or street address, with the county name, FIPS code, and county seat for all 50 states and DC. Free, no sign-up.',
  'drive-time-map':
    'Create approximate 15–60 minute drive-time rings from average travel speeds for early planning. Rings do not follow roads or live traffic. Free, no sign-up.',
  'latitude-longitude-finder':
    'Find latitude and longitude for any address or map click, in decimal degrees, DMS, DMM, UTM, and Plus Codes. Free GPS coordinate finder, no sign-up.',
  'map-area-calculator':
    'Measure land and property area on a map by drawing a polygon. Get acres, hectares, square feet, and perimeter instantly. Free, no sign-up.',
  'color-a-map':
    'Color countries, US states, and regions on a blank map, group them by color, and export a high-resolution SVG or PNG. Free, no sign-up.',
};

/**
 * Generates Next.js Metadata object for tool landing pages with high-CTR titles and strong keywords.
 */
export function generateToolMetadata(tool: ToolRegistryItem): Metadata {
  const canonical = buildCanonicalUrl(`/tools/${tool.slug}`);
  const flagshipTitle = FLAGSHIP_TITLES[tool.slug];
  // Curated flagship titles are used verbatim (keyword-first, may run
  // past the generic 65-char clip); other tools are clipped to fit.
  const title = flagshipTitle
    ? `${flagshipTitle} | ${SITE_CONFIG.name}`
    : buildSeoTitle(tool.name);
  const description = buildSeoDescription(
    FLAGSHIP_DESCRIPTIONS[tool.slug] ?? tool.description
  );

  const keywords = Array.from(
    new Set([
      tool.primaryKeyword,
      ...(tool.secondaryKeywords || []),
      `${tool.shortName.toLowerCase()} online`,
      `free ${tool.shortName.toLowerCase()}`,
      'interactive map tool',
    ])
  );

  return {
    title,
    description,
    keywords,
    authors: [{ name: SITE_CONFIG.author, url: `${SITE_CONFIG.domain}/editorial-policy/` }],
    creator: SITE_CONFIG.author,
    publisher: SITE_CONFIG.name,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: SITE_CONFIG.name,
      type: 'website',
      locale: 'en_US',
      images: [{ url: `${SITE_CONFIG.domain}/og-image.png`, width: 1200, height: 630, alt: 'GeoMap Suite — Free Map Tools & Printable Blank Maps' }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`${SITE_CONFIG.domain}/og-image.png`],
      creator: SITE_CONFIG.twitterHandle,
    },
    robots: {
      index: tool.indexable,
      follow: true,
      googleBot: {
        index: tool.indexable,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}
