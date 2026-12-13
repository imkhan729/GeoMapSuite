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
  'miles-to-minutes': 'Miles to Minutes Calculator — Running, Walking, Driving',
  'where-am-i': 'Where Am I? My City, State, County, ZIP & Time Zone',
  'us-states-map-quiz': 'US States Map Quiz — Name All 50 States on the Map',
  'us-state-capitals-quiz': 'US State Capitals Quiz — Name All 50 State Capitals',
  'map-radius': 'Map Radius Tool: Draw a Radius Around an Address',
  'what-county-am-i-in': 'What County Am I In? Find My County by GPS or Address',
  'what-state-am-i-in': 'What State Am I In? Find My State by GPS or Address',
  'what-country-am-i-in': 'What Country Am I In? Find My Country by GPS',
  'what-city-am-i-in': 'What City Am I In? Find My City by GPS or Address',
  'what-zip-code-am-i-in': 'What Is My ZIP Code? Find Your ZIP Code Now',
  'distance-between-places': 'Distance Between Places — Straight Line & Geodesic Distance',
  'map-area-calculator': 'Map Area Calculator: Acres, Sq Ft & Perimeter',
  'drive-time-map': 'Drive Time Map: Approximate Travel Rings by Speed',
  'elevation-finder': 'Elevation Finder: Elevation of Any Address or Point',
  'what-is-my-elevation': 'What Is My Elevation? My Altitude Above Sea Level',
  'latitude-longitude-finder': 'Latitude & Longitude Finder: Coordinates of a Place',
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
  'equator': 'Equator Map: 0° Latitude, Countries It Crosses',
  'tropic-of-cancer': 'Tropic of Cancer Map — Latitude & Countries',
  'tropic-of-capricorn': 'Tropic of Capricorn Map — Latitude & Countries',
  'arctic-circle': 'Arctic Circle Map — Latitude & Countries',
  'antarctic-circle': 'Antarctic Circle Map — Latitude & Facts',
  'prime-meridian': 'Prime Meridian Map — 0° Longitude & Countries',
  'international-date-line': 'International Date Line Map — 180° & Date Changes',
  'google-maps-embed-code-generator': 'Google Maps Embed Code Generator — Free Iframe',
  'map-with-legend-maker': 'Map Legend Maker — Create a Custom Map Legend',
  'color-a-map': 'Color a Map: Fill US States & Countries, SVG/PNG',
  // Dated-data tools carry the year; evergreen tools deliberately do not.
  'us-time-zone-map': 'US Time Zone Map (2026): Current Times by Zone',
  'world-time-zone-map': 'World Time Zone Map (2026): UTC Offsets & Times',
  'population-within-radius': 'Population Within Radius (2026): Estimate People Nearby',
  'moon-phase-calendar': 'Moon Phase Calendar (2026) — Full & New Moon Dates',
  'zip-code-map': 'ZIP Code Map: Find City, State & County by ZIP Code',
  'how-far-did-i-run': 'How Far Did I Run? Route Distance, Pace & Laps',
  'mileage-calculator': 'Mileage Calculator: Measure Miles Between Points',
  'radius-circle': 'Radius Circle Calculator: Area, Acres & Diameter',
  'us-map-maker': 'US Map Maker: Color States, Download PNG & SVG',
  'visited-states-map': 'Visited States Map: Mark & Share States Visited',
  'time-zone-finder': 'Time Zone Finder: IANA Zone, UTC Offset & DST',
  'multi-stop-route-distance': 'Multi-Stop Route Planner: Mileage for 25 Stops',
  'find-cities-in-radius': 'Cities Within a Radius: Find Cities Near a Point',
  'find-zip-codes-in-radius': 'ZIP Codes Within a Radius: Find ZIPs Near You',
  'random-location-generator': 'Random Location Generator: Random Point on Earth',
  'midpoint-calculator': 'Midpoint Calculator: Halfway Point to Meet Halfway',
};


/** Keyword-first H1s where the registry name alone is not the search intent. */
export const TOOL_H1_OVERRIDES: Record<string, string> = {
  'what-zip-code-am-i-in': 'What Is My ZIP Code?',
  'what-county-am-i-in': 'What County Am I In?',
  'what-city-am-i-in': 'What City Am I In?',
  'what-state-am-i-in': 'What State Am I In?',
  'what-country-am-i-in': 'What Country Am I In?',
  'elevation-finder': 'Elevation Finder — Check Any Address or Point',
  'what-is-my-elevation': 'What Is My Elevation Above Sea Level?',
  'time-zone-finder': 'Time Zone Finder by Address or Coordinates',
  'mileage-calculator': 'Mileage Calculator — Measure Route Miles on a Map',
  'multi-stop-route-distance': 'Multi-Stop Route Distance — Up to 25 Stops',
  'map-radius': 'Map Radius Tool — Draw a Circle Around an Address',
  'radius-circle': 'Radius Circle Calculator — Area & Circumference',
  'find-cities-in-radius': 'Find Cities Within a Radius',
  'find-zip-codes-in-radius': 'Find ZIP Codes Within a Radius',
  'random-location-generator': 'Random Location Generator — Random Point on Earth',
  'midpoint-calculator': 'Midpoint Calculator — Find the Halfway Point to Meet Halfway',
  'latitude-longitude-finder': 'Latitude and Longitude Finder',
  'map-area-calculator': 'Map Area Calculator — Measure Acres on a Map',
};

/**
 * Curated meta descriptions for flagship tools. Drive-time wording must
 * stay honest: approximate average-speed rings, not road routing.
 */
const FLAGSHIP_DESCRIPTIONS: Record<string, string> = {
  'miles-to-minutes': 'Convert miles to minutes for running, walking, cycling, or driving. 10 miles at a 9:00 pace = 90 minutes; reference table for 1, 5, 10, and 26.2 miles. Free.',
  'where-am-i': 'Where am I? See your city, state, county, ZIP code, country, time zone, elevation, and coordinates in one dashboard. Location only on click. Free, no sign-up.',
  'us-states-map-quiz': 'Click each named state on a blank US map: all 50 states in random order with first-try scoring and a review list. Free states map quiz, no sign-up.',
  'us-state-capitals-quiz': 'Name the capital of all 50 US states: multiple-choice quiz in random order with first-try scoring and a missed-capitals review list. Free, no sign-up.',
  'map-radius':
    'Draw a radius circle around any address in miles or kilometers, including a 150-mile radius. Export GeoJSON or KML. Free, no sign-up.',
  'what-county-am-i-in':
    'What county am I in? Find your county, parish, or borough by GPS or address, with its state, city, and ZIP code. Free, no sign-up.',
  'what-state-am-i-in':
    'What state am I in? Find your US state by GPS (only when you click) or address, with its county, city, and ZIP code. Free, no sign-up.',
  'what-country-am-i-in':
    'What country am I in? Find your country by GPS or address, with its state or province, city, and postal code. Free, no sign-up.',
  'what-city-am-i-in':
    'What city am I in? Find your incorporated city, town, or township by GPS or address, plus county and state. Free, no sign-up.',
  'what-zip-code-am-i-in':
    'What is my ZIP code? Find your 5-digit ZIP Code by GPS or address, see the postal locality and county, and copy the result. Free, no sign-up.',
  'drive-time-map':
    'Approximate 15, 30, 45, and 60 minute drive-time rings from average speeds for early planning. Rings do not follow roads or live traffic.',
  'latitude-longitude-finder':
    'Find the latitude and longitude of any address or map click in decimal degrees, DMS, UTM, MGRS, and Plus Codes. Free, no sign-up.',
  'map-area-calculator':
    'Measure land area on a map in acres, square feet, and hectares, with perimeter. See how big 1 acre is. Free, no sign-up.',
  'color-a-map':
    'Color countries, US states, and regions on a blank map, group them by color, and export a high-resolution SVG or PNG. Free, no sign-up.',
  'zip-code-map': 'Enter any US ZIP code to see it on a map with city, state, county, and coordinates, plus nearest ZIP codes. Free ZIP lookup, no sign-up.',
  'how-far-did-i-run': 'How far did I run? Click your route on the map to measure miles and kilometers, add laps, and get pace per mile. Free, no sign-up.',
  'mileage-calculator': 'Measure mileage between points you click along a road, trail, or route, in miles and kilometers with segment totals. Free, no sign-up.',
  'radius-circle': 'Draw a radius circle and calculate its area in square miles and acres, plus circumference and diameter. Export GeoJSON or KML free.',
  'us-map-maker': 'Color US states by category with a custom legend and title, then download your map as PNG or SVG or share by URL. Free, no sign-up.',
  'visited-states-map': 'Mark states you have visited and want to visit, see your count out of 50, and download or share your map. Free, no sign-up.',
  'elevation-finder': 'Find the elevation above sea level of any address, peak, or point you click, in feet and meters from a terrain model. Free, no sign-up.',
  'what-is-my-elevation': 'What is my elevation right now? Check your current altitude above sea level in feet and meters using GPS. Free, no sign-up.',
  'time-zone-finder': 'Find the IANA time zone, UTC offset, DST status, and current local time for any address or coordinates. Free, no sign-up.',
  'multi-stop-route-distance': 'Total the mileage of a route with up to 25 stops in order, with per-leg distances. Free multi-stop route planner, no sign-up.',
  'find-cities-in-radius': 'Find cities and towns within a straight-line radius of any point, sorted by distance with populations. Free, no sign-up.',
  'find-zip-codes-in-radius': 'Find ZIP codes within a straight-line radius of an address or ZIP, sorted by distance for targeting lists. Free, no sign-up.',
  'random-location-generator': 'Generate a uniformly random point on Earth, sampled correctly over the sphere, with coordinates and a map pin. Free, no sign-up.',
  'midpoint-calculator': 'Find the halfway point between two places to meet halfway, with coordinates and the straight-line distance to each side. Free.',
  'equator': 'Explore the Equator at 0 degrees latitude on an interactive map and see which countries it crosses on land. Free, no sign-up.',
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
    candidates.push('Blank World Map — Printable Countries (PDF/SVG/PNG)');
  } else if (map.slug === 'germany') {
    // Outline only: the source file has no Bundesland boundaries yet,
    // so the title must not advertise 16 states.
    candidates.push('Blank Germany Map — Printable Outline (PDF/SVG/PNG)');
  } else if (map.slug === 'india') {
    // Outline intent: single national outline, no state boundaries.
    candidates.push('Blank India Map Outline — Printable (PDF/SVG/PNG)');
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
  if (map.slug === 'germany') return 'the national outline of Germany';
  if (map.slug === 'india') return 'the national outline of India';
  if (map.slug === 'district-of-columbia') return 'Washington, DC';
  return `${map.adminUnitsCount} ${map.adminUnitsName}`;
}

/** Blank-map meta description: complete sentences within 155 chars. */
export function buildBlankMapSeoDescription(map: BlankMapSeoInput): string {
  const place = withDefiniteArticle(map.name);
  const units = blankMapUnitsPhrase(map);
  if (map.slug === 'germany' || map.slug === 'india') {
    return `Download a free printable blank outline map of ${place} in PDF, SVG, and PNG. Blank, labeled, colored, and city versions. No sign-up.`;
  }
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
  if (name === 'Pennsylvania' && countyCount === 67) {
    return 'Pennsylvania County Map – All 67 Counties & Seats';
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
