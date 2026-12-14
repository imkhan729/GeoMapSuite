/**
 * Maps a tool slug to the interactive view that renders it.
 * Pure data (no component imports) so the server page can decide which
 * view to show and ToolViewLoader can lazily load just that one.
 */

import { GEOGRAPHY_LINES } from '@/data/tools/geography-lines';
import { ALIAS_MAP } from '@/data/tools/content-registry';

export const TOOL_VIEW_KEYS = [
  'GeographyMapView',
  'EquatorMapView',
  'TropicOfCancerMapView',
  'TropicOfCapricornMapView',
  'ArcticCircleMapView',
  'AntarcticCircleMapView',
  'PrimeMeridianMapView',
  'InternationalDateLineMapView',
  'GoogleMapsEmbedGeneratorView',
  'MapWithLegendMakerView',
  'UsTimeZoneMapView',
  'WorldTimeZoneMapView',
  'MapRadiusView',
  'RadiusCircleView',
  'ZipCodeMapView',
  'UsMapMakerView',
  'VisitedStatesMapView',
  'HowFarDidIRunView',
  'MilesToMinutesView',
  'WhereAmIView',
  'UsStatesMapQuizView',
  'UsStateCapitalsQuizView',
  'MapAreaView',
  'DistanceBetweenPlacesView',
  'DistanceBetweenZipCodesView',
  'DistanceBetweenCitiesView',
  'MultiStopRouteDistanceView',
  'DistanceMatrixView',
  'HorizonDistanceView',
  'LatLongFinderView',
  'AddressToCoordinatesView',
  'CoordinatesToAddressView',
  'CoordinatesToCityView',
  'CoordinatesToCountryView',
  'CoordinatesToStateView',
  'CoordinateConverterView',
  'ElevationFinderView',
  'DriveTimeMapView',
  'PinDropMapView',
  'CsvToMapView',
  'FindZipCodesInRadiusView',
  'FindCitiesInRadiusView',
  'PopulationWithinRadiusView',
  'CountyMapWithCitiesView',
  'FindNearestNationalParkView',
  'MapDrawerView',
  'ColorAMapView',
  'CountrySizeComparisonView',
  'MapWithCountiesView',
  'MapWithZipCodesView',
  'UsCountyMapInteractiveView',
  'KmlViewerView',
  'KmlEditorView',
  'KmlValidatorView',
  'KmlToKmzView',
  'KmzToKmlView',
  'GpxViewerView',
  'GeoJsonViewerView',
  'BearingCalculatorView',
  'MidpointCalculatorView',
  'DestinationPointView',
  'BoundingBoxView',
  'AstronomyView',
  'LocationIdentityView',
  'GeofenceGeneratorView',
  'BufferMapView',
  'CoordinateDistanceCalculatorView',
  'UtmConverterView',
  'MgrsConverterView',
  'GeohashConverterView',
  'PlusCodeConverterView',
  'FormatConverterView',
  'ShapefileViewerView',
  'GeoJsonValidatorView',
  'CoordinateParserView',
  'AreaUnitConverterView',
  'DistanceUnitConverterView',
  'SpeedDistanceTimeView',
  'SunPositionView',
  'DayNightMapView',
  'MoonPhaseView',
  'AntipodeFinderView',
  'RandomLocationView',
  'GeographicCenterView',
  'TimeZoneFinderView',
  'TimeDifferenceCalculatorView',
  'MoonPositionMapView',
] as const;

export type ToolViewKey = (typeof TOOL_VIEW_KEYS)[number];

export type ResolvedToolView =
  | { view: ToolViewKey; props?: Record<string, unknown> }
  /** Rendered directly by the server page (no client JS). */
  | { view: 'server:KmlToolsHubView'; props?: undefined };

export function resolveToolView(slug: string): ResolvedToolView {
  if (slug === 'equator') return { view: 'EquatorMapView' };
  if (slug === 'tropic-of-cancer') return { view: 'TropicOfCancerMapView' };
  if (slug === 'tropic-of-capricorn') return { view: 'TropicOfCapricornMapView' };
  if (slug === 'arctic-circle') return { view: 'ArcticCircleMapView' };
  if (slug === 'antarctic-circle') return { view: 'AntarcticCircleMapView' };
  if (slug === 'prime-meridian') return { view: 'PrimeMeridianMapView' };
  if (slug === 'international-date-line') return { view: 'InternationalDateLineMapView' };
  if (slug === 'google-maps-embed-code-generator') return { view: 'GoogleMapsEmbedGeneratorView' };
  if (slug === 'map-with-legend-maker') return { view: 'MapWithLegendMakerView' };
  if (slug === 'us-time-zone-map') return { view: 'UsTimeZoneMapView' };
  if (slug === 'world-time-zone-map') return { view: 'WorldTimeZoneMapView' };

  // Check geographic lines first
  if (GEOGRAPHY_LINES[slug]) {
    return { view: 'GeographyMapView', props: { lineCoordinates: GEOGRAPHY_LINES[slug].lineCoordinates, slug } };
  }

  const normalizedSlug = ALIAS_MAP[slug] || slug;

  switch (normalizedSlug) {
    // Core Measurement & Buffer
    case 'map-radius':
    case 'map-radius-tool':
      return { view: 'MapRadiusView' };
    case 'map-area-calculator':
      return { view: 'MapAreaView' };
    case 'distance-between-places':
    case 'distance-between-two-places':
    case 'crow-flies-distance':
      return { view: 'DistanceBetweenPlacesView' };
    case 'distance-between-zip-codes':
      return { view: 'DistanceBetweenZipCodesView' };
    case 'distance-between-cities':
      return { view: 'DistanceBetweenCitiesView' };
    case 'multi-stop-route-distance':
      return { view: 'MultiStopRouteDistanceView' };
    case 'distance-matrix-calculator':
      return { view: 'DistanceMatrixView' };
    case 'horizon-distance-calculator':
      return { view: 'HorizonDistanceView' };
    case 'coordinate-distance-calculator':
      return { view: 'CoordinateDistanceCalculatorView' };
    case 'drive-time-map':
      return { view: 'DriveTimeMapView' };
    case 'geofence-generator':
      return { view: 'GeofenceGeneratorView' };
    case 'buffer-map':
      return { view: 'BufferMapView' };

    // Coordinate Inspection & Converters
    case 'latitude-longitude-finder':
    case 'latitude-longitude-map':
      return { view: 'LatLongFinderView' };
    case 'address-to-coordinates':
      return { view: 'AddressToCoordinatesView' };
    case 'coordinates-to-address':
      return { view: 'CoordinatesToAddressView' };
    case 'coordinates-to-city':
      return { view: 'CoordinatesToCityView' };
    case 'coordinates-to-country':
      return { view: 'CoordinatesToCountryView' };
    case 'coordinates-to-state':
      return { view: 'CoordinatesToStateView' };
    case 'gps-coordinate-converter':
      return { view: 'CoordinateConverterView' };
    case 'utm-converter':
    case 'utm-to-lat-long':
      return { view: 'UtmConverterView' };
    case 'mgrs-converter':
      return { view: 'MgrsConverterView' };
    case 'geohash-converter':
      return { view: 'GeohashConverterView' };
    case 'plus-code-converter':
      return { view: 'PlusCodeConverterView' };
    case 'coordinate-parser':
      return { view: 'CoordinateParserView' };

    // Geodesic Mathematics
    case 'bearing-calculator':
      return { view: 'BearingCalculatorView' };
    case 'midpoint-calculator':
    case 'halfway-between-two-places':
      return { view: 'MidpointCalculatorView' };
    case 'destination-point-calculator':
      return { view: 'DestinationPointView' };
    case 'bounding-box-calculator':
      return { view: 'BoundingBoxView' };
    case 'geographic-center-finder':
      return { view: 'GeographicCenterView' };

    // GIS File Tools & Converters
    case 'kml-viewer':
      return { view: 'KmlViewerView' };
    case 'gpx-viewer':
      return { view: 'GpxViewerView' };
    case 'geojson-viewer':
      return { view: 'GeoJsonViewerView' };
    case 'shapefile-viewer':
      return { view: 'ShapefileViewerView' };
    case 'geojson-validator':
      return { view: 'GeoJsonValidatorView' };
    case 'geojson-to-kml':
      return { view: 'FormatConverterView', props: { initialMode: 'geojson_to_kml' } };
    case 'kml-to-geojson':
      return { view: 'FormatConverterView', props: { initialMode: 'kml_to_geojson' } };
    case 'gpx-to-kml':
      return { view: 'FormatConverterView', props: { initialMode: 'gpx_to_kml' } };
    case 'kml-to-csv':
      return { view: 'FormatConverterView', props: { initialMode: 'kml_to_csv' } };
    case 'kml-to-gpx':
      return { view: 'FormatConverterView', props: { initialMode: 'kml_to_gpx' } };
    case 'kml-editor':
      return { view: 'KmlEditorView' };
    case 'kml-validator':
      return { view: 'KmlValidatorView' };
    case 'kml-to-kmz':
      return { view: 'KmlToKmzView' };
    case 'kmz-to-kml':
      return { view: 'KmzToKmlView' };
    case 'kml-tools':
      return { view: 'server:KmlToolsHubView' };
    case 'csv-to-map':
      return { view: 'CsvToMapView' };
    case 'map-drawer':
    case 'embed-map':
    case 'map-with-legend':
      return { view: 'MapDrawerView' };
    case 'color-a-map':
      return { view: 'ColorAMapView' };
    case 'country-size-comparison':
      return { view: 'CountrySizeComparisonView' };
    case 'map-with-counties':
      return { view: 'MapWithCountiesView' };
    case 'map-with-zip-codes':
      return { view: 'MapWithZipCodesView' };
    case 'us-county-map-interactive':
      return { view: 'UsCountyMapInteractiveView' };
    case 'pin-drop-map':
      return { view: 'PinDropMapView' };

    // Unit Converters & Speed/Time
    case 'area-unit-converter':
      return { view: 'AreaUnitConverterView' };
    case 'distance-unit-converter':
      return { view: 'DistanceUnitConverterView' };
    case 'speed-distance-time-calculator':
      return { view: 'SpeedDistanceTimeView' };
    case 'time-difference-calculator':
      return { view: 'TimeDifferenceCalculatorView' };

    // Location Identity Lookups
    case 'what-county-am-i-in':
    case 'address-to-county-lookup':
      return { view: 'LocationIdentityView', props: { type: 'county' } };
    case 'county-map-with-cities':
      return { view: 'CountyMapWithCitiesView' };
    case 'what-state-am-i-in':
      return { view: 'LocationIdentityView', props: { type: 'state' } };
    case 'what-city-am-i-in':
      return { view: 'LocationIdentityView', props: { type: 'city' } };
    case 'what-zip-code-am-i-in':
      return { view: 'LocationIdentityView', props: { type: 'zip' } };
    case 'what-country-am-i-in':
      return { view: 'LocationIdentityView', props: { type: 'country' } };
    case 'find-zip-codes-in-radius':
      return { view: 'FindZipCodesInRadiusView' };
    case 'find-cities-in-radius':
      return { view: 'FindCitiesInRadiusView' };
    case 'population-within-radius':
      return { view: 'PopulationWithinRadiusView' };
    case 'find-nearest-national-park':
      return { view: 'FindNearestNationalParkView' };

    // Elevation, Astronomy & Curiosities
    case 'elevation-finder':
    case 'elevation-profile':
      return { view: 'ElevationFinderView' };
    case 'what-is-my-elevation':
    case 'my-elevation':
      return { view: 'ElevationFinderView', props: { autoLocate: true } };
    case 'sunrise-sunset-calculator':
    case 'us-time-zone-map':
    case 'world-time-zone-map':
      return { view: 'AstronomyView' };
    case 'time-zone-finder':
      return { view: 'TimeZoneFinderView' };
    case 'sun-position-calculator':
      return { view: 'SunPositionView' };
    case 'day-night-map':
      return { view: 'DayNightMapView' };
    case 'moon-phase-calendar':
      return { view: 'MoonPhaseView' };
    case 'moon-position-map':
      return { view: 'MoonPositionMapView' };
    case 'antipode-finder':
    case 'earth-tunnel-map':
    case 'map-tunnel':
      return { view: 'AntipodeFinderView' };
    case 'random-location-generator':
      return { view: 'RandomLocationView' };

    case 'zip-code-map':
      return { view: 'ZipCodeMapView' };
    case 'how-far-did-i-run':
      return { view: 'HowFarDidIRunView', props: { variant: 'run' } };
    case 'miles-to-minutes':
      return { view: 'MilesToMinutesView' };
    case 'where-am-i':
      return { view: 'WhereAmIView' };
    case 'us-states-map-quiz':
      return { view: 'UsStatesMapQuizView' };
    case 'us-state-capitals-quiz':
      return { view: 'UsStateCapitalsQuizView' };
    case 'mileage-calculator':
      return { view: 'HowFarDidIRunView', props: { variant: 'mileage' } };
    case 'radius-circle':
      return { view: 'RadiusCircleView' };
    case 'us-map-maker':
      return { view: 'UsMapMakerView' };
    case 'visited-states-map':
      return { view: 'VisitedStatesMapView' };
    default:
      return { view: 'MapRadiusView' };
  }
}
