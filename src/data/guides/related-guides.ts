import { GUIDES_REGISTRY, type GuideItem } from './guides-registry';

/**
 * Central tool-slug -> related guide-slugs mapping.
 *
 * This is the ONLY place tool pages declare related guides; tool content
 * files are not edited for this. Keys are tool slugs. A key for a tool that
 * does not exist yet (e.g. 'miles-to-minutes') is harmless: it simply never
 * renders until that tool page ships. Guide slugs, however, must exist —
 * validation below runs at module load, so a broken guide ID fails the
 * static build instead of shipping a dead link.
 */
export const RELATED_GUIDES_BY_TOOL: Record<string, readonly string[]> = {
  // ZIP tools
  'zip-code-map': ['zip-code-vs-zcta-explained', 'fips-codes-and-us-census-geography'],
  'distance-between-zip-codes': ['zip-code-vs-zcta-explained', 'geodesic-vs-driving-distance'],
  'find-zip-codes-in-radius': ['zip-code-vs-zcta-explained', 'how-to-draw-radius-on-map'],
  'map-with-zip-codes': ['zip-code-vs-zcta-explained'],
  'what-zip-code-am-i-in': ['zip-code-vs-zcta-explained'],
  // Elevation
  'elevation-finder': ['how-gps-elevation-works'],
  'elevation-profile': ['how-gps-elevation-works'],
  'what-is-my-elevation': ['how-gps-elevation-works'],
  // Radius / drive time
  'radius-circle': ['how-to-draw-radius-on-map', 'radius-vs-drive-time'],
  'map-radius': ['how-to-draw-radius-on-map', 'radius-vs-drive-time'],
  'find-cities-in-radius': ['how-to-draw-radius-on-map', 'radius-vs-drive-time'],
  'population-within-radius': ['how-to-draw-radius-on-map', 'radius-vs-drive-time'],
  'drive-time-map': ['radius-vs-drive-time', 'isochrones-and-travel-time-analysis'],
  'buffer-map': ['how-to-draw-radius-on-map'],
  'geofence-generator': ['how-to-draw-radius-on-map'],
  // Distance / mileage / halfway
  'mileage-calculator': ['geodesic-vs-driving-distance', 'miles-to-minutes-explained'],
  'distance-between-places': ['geodesic-vs-driving-distance'],
  'distance-between-cities': ['geodesic-vs-driving-distance'],
  'multi-stop-route-distance': ['geodesic-vs-driving-distance', 'miles-to-minutes-explained'],
  'halfway-between-two-places': ['halfway-point-explained', 'geodesic-vs-driving-distance'],
  'midpoint-calculator': ['halfway-point-explained'],
  'coordinate-distance-calculator': ['haversine-vs-vincenty-vs-karney'],
  'bearing-calculator': ['great-circle-vs-rhumb-line'],
  'bounding-box-calculator': ['antimeridian-crossing-in-gis'],
  // Speed / time conversion (miles-to-minutes tool may not exist yet — harmless)
  'miles-to-minutes': ['miles-to-minutes-explained', 'geodesic-vs-driving-distance'],
  'speed-distance-time-calculator': ['miles-to-minutes-explained'],
  'how-far-did-i-run': ['measure-a-running-route', 'miles-to-minutes-explained'],
  // Time zones
  'time-zone-finder': ['time-zones-and-dst-explained'],
  'us-time-zone-map': ['time-zones-and-dst-explained'],
  'world-time-zone-map': ['time-zones-and-dst-explained'],
  'time-difference-calculator': ['time-zones-and-dst-explained'],
  // Area / acre
  'map-area-calculator': ['one-acre-visualized', 'calculating-polygon-area-on-sphere'],
  'area-unit-converter': ['one-acre-visualized'],
  // Blank maps / print
  'us-map-maker': ['how-to-print-blank-maps'],
  'color-a-map': ['how-to-print-blank-maps'],
  'visited-states-map': ['how-to-print-blank-maps'],
  // Coordinates & GIS formats (existing guides)
  'gps-coordinate-converter': ['guide-to-geographic-coordinates'],
  'latitude-longitude-finder': ['guide-to-geographic-coordinates'],
  'utm-converter': ['utm-coordinate-system-explained'],
  'mgrs-converter': ['what-is-mgrs-grid'],
  'geohash-converter': ['understanding-geohash'],
  'plus-code-converter': ['plus-codes-open-location-code'],
  'geojson-viewer': ['geojson-vs-kml-vs-gpx'],
  'kml-viewer': ['geojson-vs-kml-vs-gpx'],
  'gpx-viewer': ['geojson-vs-kml-vs-gpx'],
  'what-county-am-i-in': ['fips-codes-and-us-census-geography'],
};

/**
 * Return a list of validation errors (empty = valid). Checks that every
 * referenced guide slug exists in the registry and that no tool lists the
 * same guide twice. Tool keys are intentionally NOT checked against the
 * tool registry so mappings can be added ahead of a tool launch.
 */
export function validateRelatedGuides(
  mapping: Record<string, readonly string[]> = RELATED_GUIDES_BY_TOOL,
  guides: Record<string, GuideItem> = GUIDES_REGISTRY,
): string[] {
  const errors: string[] = [];
  for (const [toolSlug, guideSlugs] of Object.entries(mapping)) {
    const seen = new Set<string>();
    for (const guideSlug of guideSlugs) {
      if (!guides[guideSlug]) {
        errors.push(
          `related-guides: tool "${toolSlug}" references unknown guide "${guideSlug}"`,
        );
      }
      if (seen.has(guideSlug)) {
        errors.push(
          `related-guides: tool "${toolSlug}" lists guide "${guideSlug}" more than once`,
        );
      }
      seen.add(guideSlug);
    }
  }
  return errors;
}

/** Throw on any broken mapping. Called at module load = build-time check. */
export function assertRelatedGuidesValid(
  mapping: Record<string, readonly string[]> = RELATED_GUIDES_BY_TOOL,
  guides: Record<string, GuideItem> = GUIDES_REGISTRY,
): void {
  const errors = validateRelatedGuides(mapping, guides);
  if (errors.length > 0) {
    throw new Error(`Invalid related-guides mapping:\n${errors.join('\n')}`);
  }
}

assertRelatedGuidesValid();

/** Resolve the related guides for a tool slug (empty array if unmapped). */
export function getRelatedGuides(toolSlug: string): GuideItem[] {
  const guideSlugs = RELATED_GUIDES_BY_TOOL[toolSlug] ?? [];
  return guideSlugs
    .map((slug) => GUIDES_REGISTRY[slug])
    .filter((guide): guide is GuideItem => Boolean(guide));
}
