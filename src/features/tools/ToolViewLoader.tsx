'use client';

/**
 * Loads only the interactive view for the current tool page.
 *
 * Each view is its own lazily imported chunk, so a tool page ships the
 * JavaScript for that one tool instead of all ~98. Views are still
 * prerendered into the static HTML (SSR), so the tool UI stays crawlable.
 * (A Server Component cannot code-split Client Components itself; see
 * node_modules/next/dist/docs/01-app/02-guides/lazy-loading.md.)
 */

import dynamic from 'next/dynamic';
import { useSyncExternalStore, type ComponentType } from 'react';
import type { ToolViewKey } from './tool-view-resolver';

function ToolLoading() {
  return (
    <div className="flex min-h-[420px] items-center justify-center rounded-2xl bg-[#f7f6f2] text-sm text-[#737067]" role="status">
      <span className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-[#c7ded2] border-t-[#2a6e4e]" aria-hidden="true" />
      Loading tool…
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const VIEWS: Record<ToolViewKey, ComponentType<any>> = {
  GeographyMapView: dynamic(() => import('@/features/tools/geography/GeographyMapView').then((m) => m.GeographyMapView), { loading: ToolLoading }),
  EquatorMapView: dynamic(() => import('@/features/tools/geography/EquatorMapView').then((m) => m.EquatorMapView), { loading: ToolLoading }),
  TropicOfCancerMapView: dynamic(() => import('@/features/tools/geography/TropicOfCancerMapView').then((m) => m.TropicOfCancerMapView), { loading: ToolLoading }),
  TropicOfCapricornMapView: dynamic(() => import('@/features/tools/geography/TropicOfCapricornMapView').then((m) => m.TropicOfCapricornMapView), { loading: ToolLoading }),
  ArcticCircleMapView: dynamic(() => import('@/features/tools/geography/ArcticCircleMapView').then((m) => m.ArcticCircleMapView), { loading: ToolLoading }),
  AntarcticCircleMapView: dynamic(() => import('@/features/tools/geography/AntarcticCircleMapView').then((m) => m.AntarcticCircleMapView), { loading: ToolLoading }),
  PrimeMeridianMapView: dynamic(() => import('@/features/tools/geography/PrimeMeridianMapView').then((m) => m.PrimeMeridianMapView), { loading: ToolLoading }),
  InternationalDateLineMapView: dynamic(() => import('@/features/tools/geography/InternationalDateLineMapView').then((m) => m.InternationalDateLineMapView), { loading: ToolLoading }),
  GoogleMapsEmbedGeneratorView: dynamic(() => import('@/features/tools/cartography/GoogleMapsEmbedGeneratorView').then((m) => m.GoogleMapsEmbedGeneratorView), { loading: ToolLoading }),
  MapWithLegendMakerView: dynamic(() => import('@/features/tools/cartography/MapWithLegendMakerView').then((m) => m.MapWithLegendMakerView), { loading: ToolLoading }),
  UsTimeZoneMapView: dynamic(() => import('@/features/tools/reference/UsTimeZoneMapView').then((m) => m.UsTimeZoneMapView), { loading: ToolLoading }),
  WorldTimeZoneMapView: dynamic(() => import('@/features/tools/reference/WorldTimeZoneMapView').then((m) => m.WorldTimeZoneMapView), { loading: ToolLoading }),
  MapRadiusView: dynamic(() => import('@/features/tools/radius/MapRadiusView').then((m) => m.MapRadiusView), { loading: ToolLoading }),
  RadiusCircleView: dynamic(() => import('@/features/tools/radius/RadiusCircleView').then((m) => m.RadiusCircleView), { loading: ToolLoading }),
  ZipCodeMapView: dynamic(() => import('@/features/tools/cartography/ZipCodeMapView').then((m) => m.ZipCodeMapView), { loading: ToolLoading }),
  UsMapMakerView: dynamic(() => import('@/features/tools/cartography/UsMapMakerView').then((m) => m.UsMapMakerView), { loading: ToolLoading }),
  VisitedStatesMapView: dynamic(() => import('@/features/tools/cartography/VisitedStatesMapView').then((m) => m.VisitedStatesMapView), { loading: ToolLoading }),
  HowFarDidIRunView: dynamic(() => import('@/features/tools/distance/HowFarDidIRunView').then((m) => m.HowFarDidIRunView), { loading: ToolLoading }),
  MilesToMinutesView: dynamic(() => import('@/features/tools/units/MilesToMinutesView').then((m) => m.MilesToMinutesView), { loading: ToolLoading }),
  WhereAmIView: dynamic(() => import('@/features/tools/location/WhereAmIView').then((m) => m.WhereAmIView), { loading: ToolLoading }),
  UsStatesMapQuizView: dynamic(() => import('@/features/tools/quiz/UsStatesMapQuizView').then((m) => m.UsStatesMapQuizView), { loading: ToolLoading }),
  UsStateCapitalsQuizView: dynamic(() => import('@/features/tools/quiz/UsStateCapitalsQuizView').then((m) => m.UsStateCapitalsQuizView), { loading: ToolLoading }),
  MapAreaView: dynamic(() => import('@/features/tools/area/MapAreaView').then((m) => m.MapAreaView), { loading: ToolLoading }),
  DistanceBetweenPlacesView: dynamic(() => import('@/features/tools/distance/DistanceBetweenPlacesView').then((m) => m.DistanceBetweenPlacesView), { loading: ToolLoading }),
  DistanceBetweenZipCodesView: dynamic(() => import('@/features/tools/distance/DistanceBetweenZipCodesView').then((m) => m.DistanceBetweenZipCodesView), { loading: ToolLoading }),
  DistanceBetweenCitiesView: dynamic(() => import('@/features/tools/distance/DistanceBetweenCitiesView').then((m) => m.DistanceBetweenCitiesView), { loading: ToolLoading }),
  MultiStopRouteDistanceView: dynamic(() => import('@/features/tools/distance/MultiStopRouteDistanceView').then((m) => m.MultiStopRouteDistanceView), { loading: ToolLoading }),
  DistanceMatrixView: dynamic(() => import('@/features/tools/distance/DistanceMatrixView').then((m) => m.DistanceMatrixView), { loading: ToolLoading }),
  HorizonDistanceView: dynamic(() => import('@/features/tools/distance/HorizonDistanceView').then((m) => m.HorizonDistanceView), { loading: ToolLoading }),
  LatLongFinderView: dynamic(() => import('@/features/tools/coordinates/LatLongFinderView').then((m) => m.LatLongFinderView), { loading: ToolLoading }),
  AddressToCoordinatesView: dynamic(() => import('@/features/tools/coordinates/AddressToCoordinatesView').then((m) => m.AddressToCoordinatesView), { loading: ToolLoading }),
  CoordinatesToAddressView: dynamic(() => import('@/features/tools/coordinates/CoordinatesToAddressView').then((m) => m.CoordinatesToAddressView), { loading: ToolLoading }),
  CoordinatesToCityView: dynamic(() => import('@/features/tools/coordinates/CoordinatesToCityView').then((m) => m.CoordinatesToCityView), { loading: ToolLoading }),
  CoordinatesToCountryView: dynamic(() => import('@/features/tools/coordinates/CoordinatesToCountryView').then((m) => m.CoordinatesToCountryView), { loading: ToolLoading }),
  CoordinatesToStateView: dynamic(() => import('@/features/tools/coordinates/CoordinatesToStateView').then((m) => m.CoordinatesToStateView), { loading: ToolLoading }),
  CoordinateConverterView: dynamic(() => import('@/features/tools/coordinates/CoordinateConverterView').then((m) => m.CoordinateConverterView), { loading: ToolLoading }),
  ElevationFinderView: dynamic(() => import('@/features/tools/elevation/ElevationFinderView').then((m) => m.ElevationFinderView), { loading: ToolLoading }),
  DriveTimeMapView: dynamic(() => import('@/features/tools/isochrone/DriveTimeMapView').then((m) => m.DriveTimeMapView), { loading: ToolLoading }),
  PinDropMapView: dynamic(() => import('@/features/tools/cartography/PinDropMapView').then((m) => m.PinDropMapView), { loading: ToolLoading }),
  CsvToMapView: dynamic(() => import('@/features/tools/data/CsvToMapView').then((m) => m.CsvToMapView), { loading: ToolLoading }),
  FindZipCodesInRadiusView: dynamic(() => import('@/features/tools/data/FindZipCodesInRadiusView').then((m) => m.FindZipCodesInRadiusView), { loading: ToolLoading }),
  FindCitiesInRadiusView: dynamic(() => import('@/features/tools/data/FindCitiesInRadiusView').then((m) => m.FindCitiesInRadiusView), { loading: ToolLoading }),
  PopulationWithinRadiusView: dynamic(() => import('@/features/tools/data/PopulationWithinRadiusView').then((m) => m.PopulationWithinRadiusView), { loading: ToolLoading }),
  CountyMapWithCitiesView: dynamic(() => import('@/features/tools/data/CountyMapWithCitiesView').then((m) => m.CountyMapWithCitiesView), { loading: ToolLoading }),
  FindNearestNationalParkView: dynamic(() => import('@/features/tools/data/FindNearestNationalParkView').then((m) => m.FindNearestNationalParkView), { loading: ToolLoading }),
  MapDrawerView: dynamic(() => import('@/features/tools/cartography/MapDrawerView').then((m) => m.MapDrawerView), { loading: ToolLoading }),
  ColorAMapView: dynamic(() => import('@/features/tools/cartography/ColorAMapView').then((m) => m.ColorAMapView), { loading: ToolLoading }),
  CountrySizeComparisonView: dynamic(() => import('@/features/tools/cartography/CountrySizeComparisonView').then((m) => m.CountrySizeComparisonView), { loading: ToolLoading }),
  MapWithCountiesView: dynamic(() => import('@/features/tools/cartography/MapWithCountiesView').then((m) => m.MapWithCountiesView), { loading: ToolLoading }),
  MapWithZipCodesView: dynamic(() => import('@/features/tools/cartography/MapWithZipCodesView').then((m) => m.MapWithZipCodesView), { loading: ToolLoading }),
  UsCountyMapInteractiveView: dynamic(() => import('@/features/tools/cartography/UsCountyMapInteractiveView').then((m) => m.UsCountyMapInteractiveView), { loading: ToolLoading }),
  KmlViewerView: dynamic(() => import('@/features/tools/gis/KmlViewerView').then((m) => m.KmlViewerView), { loading: ToolLoading }),
  KmlEditorView: dynamic(() => import('@/features/tools/gis/KmlEditorView').then((m) => m.KmlEditorView), { loading: ToolLoading }),
  KmlValidatorView: dynamic(() => import('@/features/tools/gis/KmlValidatorView').then((m) => m.KmlValidatorView), { loading: ToolLoading }),
  KmlToKmzView: dynamic(() => import('@/features/tools/gis/KmlToKmzView').then((m) => m.KmlToKmzView), { loading: ToolLoading }),
  KmzToKmlView: dynamic(() => import('@/features/tools/gis/KmzToKmlView').then((m) => m.KmzToKmlView), { loading: ToolLoading }),
  GpxViewerView: dynamic(() => import('@/features/tools/gis/GpxViewerView').then((m) => m.GpxViewerView), { loading: ToolLoading }),
  GeoJsonViewerView: dynamic(() => import('@/features/tools/gis/GeoJsonViewerView').then((m) => m.GeoJsonViewerView), { loading: ToolLoading }),
  BearingCalculatorView: dynamic(() => import('@/features/tools/geodesic/BearingCalculatorView').then((m) => m.BearingCalculatorView), { loading: ToolLoading }),
  MidpointCalculatorView: dynamic(() => import('@/features/tools/geodesic/MidpointCalculatorView').then((m) => m.MidpointCalculatorView), { loading: ToolLoading }),
  DestinationPointView: dynamic(() => import('@/features/tools/geodesic/DestinationPointView').then((m) => m.DestinationPointView), { loading: ToolLoading }),
  BoundingBoxView: dynamic(() => import('@/features/tools/geodesic/BoundingBoxView').then((m) => m.BoundingBoxView), { loading: ToolLoading }),
  AstronomyView: dynamic(() => import('@/features/tools/reference/AstronomyView').then((m) => m.AstronomyView), { loading: ToolLoading }),
  LocationIdentityView: dynamic(() => import('@/features/tools/location/LocationIdentityView').then((m) => m.LocationIdentityView), { loading: ToolLoading }),
  GeofenceGeneratorView: dynamic(() => import('@/features/tools/geofence/GeofenceGeneratorView').then((m) => m.GeofenceGeneratorView), { loading: ToolLoading }),
  BufferMapView: dynamic(() => import('@/features/tools/buffer/BufferMapView').then((m) => m.BufferMapView), { loading: ToolLoading }),
  CoordinateDistanceCalculatorView: dynamic(() => import('@/features/tools/coordinates/CoordinateDistanceCalculatorView').then((m) => m.CoordinateDistanceCalculatorView), { loading: ToolLoading }),
  UtmConverterView: dynamic(() => import('@/features/tools/converters/UtmConverterView').then((m) => m.UtmConverterView), { loading: ToolLoading }),
  MgrsConverterView: dynamic(() => import('@/features/tools/converters/MgrsConverterView').then((m) => m.MgrsConverterView), { loading: ToolLoading }),
  GeohashConverterView: dynamic(() => import('@/features/tools/converters/GeohashConverterView').then((m) => m.GeohashConverterView), { loading: ToolLoading }),
  PlusCodeConverterView: dynamic(() => import('@/features/tools/converters/PlusCodeConverterView').then((m) => m.PlusCodeConverterView), { loading: ToolLoading }),
  FormatConverterView: dynamic(() => import('@/features/tools/gis/FormatConverterView').then((m) => m.FormatConverterView), { loading: ToolLoading }),
  ShapefileViewerView: dynamic(() => import('@/features/tools/gis/ShapefileViewerView').then((m) => m.ShapefileViewerView), { loading: ToolLoading }),
  GeoJsonValidatorView: dynamic(() => import('@/features/tools/gis/GeoJsonValidatorView').then((m) => m.GeoJsonValidatorView), { loading: ToolLoading }),
  CoordinateParserView: dynamic(() => import('@/features/tools/coordinates/CoordinateParserView').then((m) => m.CoordinateParserView), { loading: ToolLoading }),
  AreaUnitConverterView: dynamic(() => import('@/features/tools/units/AreaUnitConverterView').then((m) => m.AreaUnitConverterView), { loading: ToolLoading }),
  DistanceUnitConverterView: dynamic(() => import('@/features/tools/units/DistanceUnitConverterView').then((m) => m.DistanceUnitConverterView), { loading: ToolLoading }),
  SpeedDistanceTimeView: dynamic(() => import('@/features/tools/units/SpeedDistanceTimeView').then((m) => m.SpeedDistanceTimeView), { loading: ToolLoading }),
  SunPositionView: dynamic(() => import('@/features/tools/reference/SunPositionView').then((m) => m.SunPositionView), { loading: ToolLoading }),
  DayNightMapView: dynamic(() => import('@/features/tools/reference/DayNightMapView').then((m) => m.DayNightMapView), { loading: ToolLoading }),
  MoonPhaseView: dynamic(() => import('@/features/tools/reference/MoonPhaseView').then((m) => m.MoonPhaseView), { loading: ToolLoading }),
  AntipodeFinderView: dynamic(() => import('@/features/tools/coordinates/AntipodeFinderView').then((m) => m.AntipodeFinderView), { loading: ToolLoading }),
  RandomLocationView: dynamic(() => import('@/features/tools/coordinates/RandomLocationView').then((m) => m.RandomLocationView), { loading: ToolLoading }),
  GeographicCenterView: dynamic(() => import('@/features/tools/coordinates/GeographicCenterView').then((m) => m.GeographicCenterView), { loading: ToolLoading }),
  TimeZoneFinderView: dynamic(() => import('@/features/tools/reference/TimeZoneFinderView').then((m) => m.TimeZoneFinderView), { loading: ToolLoading }),
  TimeDifferenceCalculatorView: dynamic(() => import('@/features/tools/reference/TimeDifferenceCalculatorView').then((m) => m.TimeDifferenceCalculatorView), { loading: ToolLoading }),
  MoonPositionMapView: dynamic(() => import('@/features/tools/reference/MoonPositionMapView').then((m) => m.MoonPositionMapView), { loading: ToolLoading }),
};

/**
 * Views whose first render depends on the current time or randomness.
 * Prerendering them would bake the build time into the HTML and cause a
 * hydration mismatch, so they render only in the browser. The page's
 * crawlable text (title, answer, how-to, FAQ) is server-rendered around them.
 */
const CLIENT_ONLY_VIEWS = new Set<ToolViewKey>([
  'AstronomyView',
  'DayNightMapView',
  'MoonPositionMapView',
  'PopulationWithinRadiusView',
  'RandomLocationView',
  'SunPositionView',
  'UsTimeZoneMapView',
  'WorldTimeZoneMapView',
]);

const subscribeNoop = () => () => {};

/** false during prerender and hydration, true once running in the browser. */
function useHydrated(): boolean {
  return useSyncExternalStore(subscribeNoop, () => true, () => false);
}

export function ToolViewLoader({
  view,
  props,
}: {
  view: ToolViewKey;
  props?: Record<string, unknown>;
}) {
  const hydrated = useHydrated();
  const View = VIEWS[view];
  if (CLIENT_ONLY_VIEWS.has(view) && !hydrated) return <ToolLoading />;
  return <View {...(props ?? {})} />;
}
