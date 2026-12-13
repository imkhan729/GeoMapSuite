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

const TRAILING_CONNECTORS =
  /\s+(?:and|or|with|for|to|of|in|on|by|the|a|an|around|along|through|into|from|at|as|than|per|via|&|—|–|-)$/i;

/** Trim text to maxLength at a word boundary; never appends an ellipsis. */
function clipAtWordBoundary(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  const clipped = text.slice(0, maxLength);
  const wordBoundary = clipped.lastIndexOf(' ');
  let result = (wordBoundary > 3 ? clipped.slice(0, wordBoundary) : clipped).trim();
  // Drop dangling separators/connectors left by the clip.
  result = result.replace(/[\s,;:—–-]+$/, '');
  while (TRAILING_CONNECTORS.test(result)) {
    result = result.replace(TRAILING_CONNECTORS, '').replace(/[\s,;:—–-]+$/, '');
  }
  return result;
}

/**
 * Keep search titles concise while preserving the page topic.
 * Never emits a literal "…": if the brand suffix would push the title
 * past maxLength it is dropped first, and only then is the topic
 * clipped at a clause/word boundary.
 */
export function buildSeoTitle(topic: string, maxLength = 65): string {
  const brand = ` | ${SITE_CONFIG.name}`;
  const cleanTopic = topic.replace(/\s+/g, ' ').replace(/…/g, '').trim();
  if (cleanTopic.length + brand.length <= maxLength) return `${cleanTopic}${brand}`;
  if (cleanTopic.length <= maxLength) return cleanTopic;

  // Prefer keeping a complete leading clause ("Topic: benefit" / "Topic — benefit").
  for (const separator of [' — ', ': ', ' - ']) {
    const clause = cleanTopic.split(separator)[0].trim();
    if (clause.length >= 25 && clause.length <= maxLength) return clause;
  }
  return clipAtWordBoundary(cleanTopic, maxLength);
}

/**
 * Provide a concise, human-readable snippet of complete sentence(s).
 * Never ends in a literal "…": over-long text is cut at a sentence
 * boundary when possible, otherwise at a clause boundary and closed
 * with a period.
 */
export function buildSeoDescription(description: string, maxLength = 160): string {
  const cleanDescription = description
    .replace(/\s+/g, ' ')
    .replace(/…/g, '')
    .trim();
  if (cleanDescription.length <= maxLength) return cleanDescription;

  // Keep as many complete sentences as fit.
  const sentences = cleanDescription.match(/[^.!?]+[.!?]+/g) ?? [];
  let result = '';
  for (const sentence of sentences) {
    const candidate = result ? `${result} ${sentence.trim()}` : sentence.trim();
    if (candidate.length > maxLength) break;
    result = candidate;
  }
  if (result.length >= 90) return result;

  // No usable sentence boundary: cut at the last clause boundary that
  // fits, then close the sentence cleanly.
  const window = cleanDescription.slice(0, maxLength - 1);
  const clauseEnd = Math.max(
    window.lastIndexOf(', '),
    window.lastIndexOf('; '),
    window.lastIndexOf(' — '),
    window.lastIndexOf(' and '),
    window.lastIndexOf(' with ')
  );
  const clipped =
    clauseEnd > 80 ? window.slice(0, clauseEnd) : clipAtWordBoundary(window, maxLength - 1);
  return `${clipped.replace(/[\s,;:—–-]+$/, '')}.`;
}

/** "the United States" / "the World" grammar for generated copy. */
const DEFINITE_ARTICLE_NAMES = new Set([
  'United States',
  'World',
  'United Kingdom',
  'United Arab Emirates',
  'Czech Republic',
  'Netherlands',
  'Philippines',
  'District of Columbia',
  'Bahamas',
  'Gambia',
  'Maldives',
  'Seychelles',
  'Comoros',
  'Dominican Republic',
  'Central African Republic',
  'Republic of the Congo',
  'Democratic Republic of the Congo',
]);

export function withDefiniteArticle(name: string): string {
  return DEFINITE_ARTICLE_NAMES.has(name) ? `the ${name}` : name;
}

export const FLAGSHIP_TITLES: Record<string, string> = {
  'map-radius': 'Map Radius Tool: Draw a Radius Circle Around Any Address',
  'what-county-am-i-in': 'What County Am I In? Find Your County by GPS or Address',
  'what-state-am-i-in': 'What State Am I In? Find Your State by GPS or Address',
  'what-country-am-i-in': 'What Country Am I In? Find Your Country by GPS or Address',
  'what-city-am-i-in': 'What City Am I In? Find Your City by GPS or Address',
  'what-zip-code-am-i-in': 'What ZIP Code Am I In? My ZIP Code by GPS or Address',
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
  // Dated-data tools carry the year; evergreen tools deliberately do not.
  'us-time-zone-map': 'US Time Zone Map (2026) — Eastern to Pacific Clocks',
  'world-time-zone-map': 'World Time Zone Map (2026) — UTC Offsets & Date Line',
  'population-within-radius': 'Population Within Radius (2026): Estimate People Nearby',
  'moon-phase-calendar': 'Moon Phase Calendar (2026) — Full & New Moon Dates',
  'zip-code-map': 'ZIP Code Map: Find City, State & County by ZIP Code',
  'how-far-did-i-run': 'How Far Did I Run? Measure Your Route in Miles',
  'mileage-calculator': 'Mileage Calculator: Measure Route Miles on a Map',
  'radius-circle': 'Radius Circle Calculator — Area & Circumference',
  'us-map-maker': 'US Map Maker: Color States, Download PNG & SVG',
  'visited-states-map': 'Visited States Map: Mark & Share States Visited',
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
  'what-state-am-i-in':
    'Find what state you are in by GPS or address, with the state capital, FIPS code, county breakdown, and boundary map for all 50 states and DC. Free, no sign-up.',
  'what-country-am-i-in':
    'Find what country you are in by GPS or address, with ISO country codes, capital city, continent, and a boundary map. Free online, no sign-up.',
  'what-city-am-i-in':
    'Find what city you are in by GPS or address, including your municipality or township, county, state, and ZIP code area. Free online, no sign-up.',
  'what-zip-code-am-i-in':
    'Find what ZIP code you are in by GPS or address, with your 5-digit ZIP Code, postal locality, and Census ZCTA boundary on a map. Free, no sign-up.',
  'drive-time-map':
    'Create approximate 15–60 minute drive-time rings from average travel speeds for early planning. Rings do not follow roads or live traffic. Free, no sign-up.',
  'latitude-longitude-finder':
    'Find latitude and longitude for any address or map click, in decimal degrees, DMS, DMM, UTM, and Plus Codes. Free GPS coordinate finder, no sign-up.',
  'map-area-calculator':
    'Measure land and property area on a map by drawing a polygon. Get acres, hectares, square feet, and perimeter instantly. Free, no sign-up.',
  'color-a-map':
    'Color countries, US states, and regions on a blank map, group them by color, and export a high-resolution SVG or PNG. Free, no sign-up.',
  'zip-code-map': 'Enter any US ZIP code to see it on a map with city, state, county, and coordinates, plus nearest ZIP codes. Free ZIP lookup, no sign-up.',
  'how-far-did-i-run': 'Click points along your running route to measure distance in miles and kilometers, with splits, laps, and pace. Free, no sign-up.',
  'mileage-calculator': 'Measure route mileage on a map point by point: total miles and kilometers, laps, and average pace or speed. Free, no sign-up.',
  'radius-circle': 'Draw a radius circle around any point and get area in square miles and acres, circumference, and diameter. Export GeoJSON/KML free.',
  'us-map-maker': 'Color US states by category with a custom legend and title, then download your map as PNG or SVG or share by URL. Free, no sign-up.',
  'visited-states-map': 'Mark states you have visited and want to visit, see your count out of 50, and download or share your map. Free, no sign-up.',
};

/** Short category benefit used when no sensible clause can be derived. */
const CATEGORY_BENEFITS: Record<ToolRegistryItem['category'], string> = {
  measurement: 'Map Measurements',
  coordinates: 'GPS Coordinates',
  location: 'GPS or Address',
  cartography: 'Export Map Files',
  data: 'Map Data Search',
  reference: 'Sun, Moon & Time',
  'geographic-lines': 'Interactive Map',
};

/** Hand-tuned benefits where generic derivation reads poorly. */
const BENEFIT_OVERRIDES: Record<string, string> = {
  'coordinate-distance-calculator': 'Great-Circle',
  'destination-point-calculator': 'End Lat/Long',
  'bounding-box-calculator': 'BBOX in GeoJSON',
  'geographic-center-finder': 'Center of Mass',
  'sunrise-sunset-calculator': 'Day Length & Times',
  'sun-position-calculator': 'Solar Azimuth & Altitude',
  'day-night-map': 'Live Solar Terminator',
  'distance-between-zip-codes': 'Miles Between ZIPs',
  'distance-between-cities': 'Miles Between Cities',
  'distance-between-two-places': 'As the Crow Flies',
  'distance-matrix-calculator': 'Pairwise Distances',
  'horizon-distance-calculator': 'Horizon Distance',
  'halfway-between-two-places': 'Meet in the Middle',
  'crow-flies-distance': 'Straight-Line vs Driving',
  'multi-stop-route-distance': 'Route Mileage & Order',
  'geojson-to-kml': 'To Google Earth KML',
  'kml-to-geojson': 'To Web GeoJSON',
  'gpx-to-kml': 'To Google Earth KML',
  'utm-converter': 'UTM to Lat/Long',
  'utm-to-lat-long': 'UTM to Lat/Long',
  'area-unit-converter': 'Acres & Hectares',
  'distance-unit-converter': 'Miles, Km & More',
  'speed-distance-time-calculator': 'Travel Time',
  'map-radius-tool': 'Radius Circle & Area',
  'pin-drop-map': 'Markers, Notes & Export',
  'embed-map': 'Iframe Code',
  'map-with-legend': 'Labels & Color Legend',
  'country-size-comparison': 'True-Scale Comparison',
  'map-with-counties': 'US County Boundaries',
  'map-with-zip-codes': 'ZIP Code Boundaries',
  'us-county-map-interactive': '3,143 US Counties',
  'county-map-with-cities': 'Counties & Major Cities',
  'find-zip-codes-in-radius': 'ZIPs by Radius',
  'find-cities-in-radius': 'Cities Within Any Radius',
  'address-to-county-lookup': 'County, FIPS & Seat',
  'find-nearest-national-park': 'Parks Near You',
  'time-zone-finder': 'Time Zone by Address',
  'time-difference-calculator': 'Meeting Overlap',
  'elevation-profile': 'Terrain Cross-Section',
  'coordinates-to-city': 'Lat/Long to City Name',
  'coordinates-to-country': 'Lat/Long to Country',
  'coordinates-to-state': 'Lat/Long to State Name',
  'latitude-longitude-map': 'Plot Coordinates',
  'random-location-generator': 'Random Map Points',
  'antipode-finder': 'Opposite Side of Earth',
  'earth-tunnel-map': 'Where You Emerge',
  'map-tunnel': 'Where You Emerge',
  'moon-position-map': 'Azimuth & Altitude',
  'coordinate-parser': 'Text to Coordinates',
};

const LEADING_VERB =
  /^(?:convert|calculate|create|find|generate|extract|encode|decode|track|explore|determine|look up|view|edit|check|package|plot|draw|measure|estimate|simulate|browse|click|overlay|drop|search|get|see|use|show|build|make)\s+/i;

/** Derive a short benefit clause from the tool description's first sentence. */
function deriveBenefit(tool: ToolRegistryItem, budget: number): string {
  const override = BENEFIT_OVERRIDES[tool.slug];
  if (override) return clipAtWordBoundary(override, budget);

  const sentences = tool.description.split(/(?<=[.!?])\s+/);
  let clause = (sentences.find((s) => !s.trim().endsWith('?')) ?? sentences[0] ?? '')
    .replace(/[.!?]+$/, '')
    .trim();
  clause = clause
    .replace(LEADING_VERB, '')
    .replace(/^(?:geographic\s+)?coordinates\s+(?:to|into|from)\s+/i, '')
    .replace(/^between\s+/i, '')
    .replace(/^(?:and|the|a|an|your)\s+/i, '');
  // Prefer the first comma clause when it stands on its own.
  const commaClause = clause.split(',')[0].trim();
  if (commaClause.split(/\s+/).length >= 4) clause = commaClause;

  let benefit = clipAtWordBoundary(clause, budget);
  if (benefit.includes('(') && !benefit.includes(')')) {
    benefit = benefit.slice(0, benefit.indexOf('(')).trim();
  }
  const capitalized = benefit.charAt(0).toUpperCase() + benefit.slice(1);

  // Fall back to the category benefit when the derived clause is too
  // short to mean anything or mostly repeats the tool name.
  const nameTokens = new Set(
    tool.name.replace(/\s*\([^)]*\)\s*$/, '').toLowerCase().replace(/[^a-z0-9 ]/g, '').split(/\s+/)
  );
  const benefitTokens = capitalized
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, '')
    .split(/\s+/)
    .filter((t) => t.length > 2);
  const overlap =
    benefitTokens.length > 0
      ? benefitTokens.filter((t) => nameTokens.has(t)).length / benefitTokens.length
      : 1;
  if (capitalized.split(/\s+/).length < 3 || overlap > 0.6) {
    const fallback = CATEGORY_BENEFITS[tool.category];
    if (fallback.length <= budget) return fallback;
  }
  return capitalized;
}

/**
 * Tool page title. Flagship titles are keyword-first and used verbatim
 * (brand suffix appended only when the total stays within 65 chars).
 * Other tools use "Free <Name> Online — <benefit>" within ~60 chars.
 */
export function buildToolSeoTitle(tool: ToolRegistryItem): string {
  const flagshipTitle = FLAGSHIP_TITLES[tool.slug];
  if (flagshipTitle) {
    const withBrand = `${flagshipTitle} | ${SITE_CONFIG.name}`;
    return withBrand.length <= 65 ? withBrand : flagshipTitle;
  }

  let baseName = tool.name.replace(/\s*\([^)]*\)\s*$/, '').trim();
  // Very long names ("Geohash Converter & Bounding Box Finder") leave no
  // room for a benefit; fall back to the leading part / short name.
  if (baseName.length > 34) {
    const leadingPart = baseName.split(/\s+&\s+/)[0].trim();
    baseName = leadingPart.length >= 12 ? leadingPart : tool.shortName;
  } else if (baseName.length > 26 && baseName.includes(' & ')) {
    const leadingPart = baseName.split(/\s+&\s+/)[0].trim();
    if (leadingPart.length >= 12 && !leadingPart.includes(',')) baseName = leadingPart;
  }
  const freePrefix = /^free\b/i.test(baseName) ? '' : 'Free ';
  const onlineSuffix = /\bonline\b/i.test(baseName) ? '' : ' Online';
  const base = `${freePrefix}${baseName}${onlineSuffix}`;
  const budget = 60 - base.length - 3; // " — "
  if (budget < 12) return clipAtWordBoundary(base, 65);
  const benefit = deriveBenefit(tool, budget);
  if (!benefit) return base;
  return `${base} — ${benefit}`;
}

/**
 * Tool meta description: flagship copy verbatim; otherwise the registry
 * description, padded with an honest benefit tail when under 120 chars
 * and clipped to complete sentences within 160 chars.
 */
export function buildToolSeoDescription(tool: ToolRegistryItem): string {
  const flagship = FLAGSHIP_DESCRIPTIONS[tool.slug];
  if (flagship) return buildSeoDescription(flagship);

  let description = tool.description.replace(/\s+/g, ' ').trim();
  if (description.length < 120) {
    const hasFree = /\bfree\b/i.test(description);
    const hasNoSignUp = /no sign-?up|no account|no registration/i.test(description);
    const tails =
      hasFree && hasNoSignUp
        ? []
        : hasFree
          ? [' No sign-up required.', ' No sign-up or account required.']
          : hasNoSignUp
            ? [' Free online.', ' Free online tool, no account required.']
            : [
                ' Free online, no sign-up.',
                ' Free online, no sign-up or account required.',
                ' Free online, no sign-up, account, or download required.',
              ];
    const stem = description.replace(/[.!?]*$/, '.');
    const tail =
      tails.find((t) => stem.length + t.length >= 120 && stem.length + t.length <= 158) ??
      tails.find((t) => stem.length + t.length <= 158) ??
      '';
    if (tail) description = `${stem}${tail}`;
  }
  const result = buildSeoDescription(description);
  if (result.length >= 120) return result;
  // Truncation to complete sentences can leave a short snippet
  // (e.g. a 93-char first sentence); pad with the benefit tail.
  const tails = [
    ' Free online, no sign-up.',
    ' Free online, no sign-up or account required.',
  ];
  const tail = tails.find(
    (t) => result.length + t.length >= 120 && result.length + t.length <= 160
  );
  return tail ? `${result}${tail}` : result;
}

export interface BlankMapSeoInput {
  slug: string;
  name: string;
  category: string;
  adminUnitsName: string;
  adminUnitsCount: number;
}

/**
 * Blank-map title within 60 chars, no brand suffix (it pushed the
 * format hook into SERP truncation). Keyword-first, formats kept.
 */
export function buildBlankMapSeoTitle(map: BlankMapSeoInput): string {
  const candidates: string[] = [];
  if (map.slug === 'united-states') {
    candidates.push('Blank US Map — Printable 50 States (PDF/SVG/PNG)');
  } else if (map.slug === 'world') {
    candidates.push('Blank World Map: 195 Countries, Printable (PDF/SVG/PNG)');
  } else if (map.category === 'us-state' && map.adminUnitsCount > 1) {
    candidates.push(`Blank ${map.name} Map — Printable Counties (PDF/SVG/PNG)`);
  }
  candidates.push(
    `Blank ${map.name} Map — Printable Outline (PDF/SVG/PNG)`,
    `Blank ${map.name} Map — Printable (PDF/SVG/PNG)`,
    `Blank ${map.name} Map (PDF/SVG/PNG)`,
    `Blank ${map.name} Map`
  );
  return candidates.find((c) => c.length <= 60) ?? clipAtWordBoundary(candidates[0], 60);
}

/** Short subdivision phrase for meta copy, with fact-checked special cases. */
export function blankMapUnitsPhrase(map: BlankMapSeoInput): string {
  if (map.slug === 'united-states') return '50 states and Washington, DC';
  if (map.slug === 'world') return '195 countries';
  if (map.slug === 'district-of-columbia') return 'Washington, DC';
  return `${map.adminUnitsCount} ${map.adminUnitsName}`;
}

/** Blank-map meta description: complete sentences within 155 chars. */
export function buildBlankMapSeoDescription(map: BlankMapSeoInput): string {
  const place = withDefiniteArticle(map.name);
  const units = blankMapUnitsPhrase(map);
  const candidates = [
    `Download a free printable blank map of ${place} with ${units}. Blank, labeled, colored, and city versions in PDF, SVG, and PNG. No sign-up.`,
    `Free printable blank map of ${place} with ${units}. Blank, labeled, colored, and city versions in PDF, SVG, and PNG.`,
    `Free printable blank map of ${place} (${units}) in PDF, SVG, and PNG. Blank, labeled, colored, and city versions, no sign-up.`,
    `Free printable blank map of ${place} in PDF, SVG, and PNG. Blank, labeled, colored, and city versions, no sign-up.`,
  ];
  return (
    candidates.find((c) => c.length <= 155) ?? buildSeoDescription(candidates[0], 155)
  );
}

/** State overview title with the county-count CTR hook (<=65 chars). */
export function buildStateSeoTitle(name: string, countyCount: number): string {
  if (countyCount <= 1) {
    return buildSeoTitle(`${name} Map: Facts, Capital & FIPS Code`);
  }
  const candidates = [
    `${name} Map: Counties, Cities & Facts (${countyCount} Counties)`,
    `${name} Map: Counties & Facts (${countyCount} Counties)`,
    `${name} Map (${countyCount} Counties)`,
  ];
  const topic = candidates.find((c) => c.length <= 60) ?? candidates[candidates.length - 1];
  return buildSeoTitle(topic);
}

/**
 * Counties-directory title, differentiated from the state overview.
 * "All N" is claimed only when the published list is actually complete.
 */
export function buildCountiesSeoTitle(
  name: string,
  countyCount: number,
  isComplete: boolean
): string {
  if (countyCount <= 1) {
    return buildSeoTitle(`${name}: County-Equivalent, Map & FIPS Code`);
  }
  const candidates = isComplete
    ? [
        `All ${countyCount} ${name} Counties: List, Map, Seats & FIPS Codes`,
        `All ${countyCount} ${name} Counties: List, Map, Seats & FIPS`,
        `All ${countyCount} ${name} Counties: List & Map`,
      ]
    : [
        `${name} Counties: List, Map, Seats & FIPS Codes`,
        `${name} Counties: List, Map & FIPS`,
      ];
  const topic = candidates.find((c) => c.length <= 60) ?? candidates[candidates.length - 1];
  return buildSeoTitle(topic);
}

/**
 * Generates Next.js Metadata object for tool landing pages with high-CTR titles and strong keywords.
 */
export function generateToolMetadata(tool: ToolRegistryItem): Metadata {
  const canonical = buildCanonicalUrl(`/tools/${tool.slug}`);
  const title = buildToolSeoTitle(tool);
  const description = buildToolSeoDescription(tool);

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
