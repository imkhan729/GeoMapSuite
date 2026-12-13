/**
 * Reference data for /maps/caribbean/ and /maps/mediterranean-sea/.
 * Well-known geographic facts only: country/territory names, capitals,
 * and approximate capital-city coordinates (rounded to 2 decimals) used
 * to plot the schematic locator map. No population/area statistics are
 * asserted here. Capitals follow common reference usage; disputed or
 * de facto cases carry an explicit note.
 */

export interface RegionPlace {
  name: string;
  capital: string;
  /** Approximate capital coordinates, decimal degrees. */
  lat: number;
  lng: number;
  group: string;
  note?: string;
}

export interface RegionReference {
  slug: 'caribbean' | 'mediterranean-sea';
  name: string;
  /** Map extent for the schematic locator (decimal degrees). */
  bounds: { minLat: number; maxLat: number; minLng: number; maxLng: number };
  places: RegionPlace[];
}

export const CARIBBEAN: RegionReference = {
  slug: 'caribbean',
  name: 'Caribbean',
  bounds: { minLat: 3, maxLat: 28, minLng: -101, maxLng: -58 },
  places: [
    // Sovereign island nations (13)
    { name: 'Antigua and Barbuda', capital: "Saint John's", lat: 17.13, lng: -61.85, group: 'Island nations' },
    { name: 'Bahamas', capital: 'Nassau', lat: 25.04, lng: -77.35, group: 'Island nations', note: 'Atlantic archipelago, grouped with the Caribbean region' },
    { name: 'Barbados', capital: 'Bridgetown', lat: 13.1, lng: -59.6, group: 'Island nations' },
    { name: 'Cuba', capital: 'Havana', lat: 23.11, lng: -82.37, group: 'Island nations', note: 'Largest Caribbean island' },
    { name: 'Dominica', capital: 'Roseau', lat: 15.3, lng: -61.39, group: 'Island nations' },
    { name: 'Dominican Republic', capital: 'Santo Domingo', lat: 18.49, lng: -69.93, group: 'Island nations', note: 'Shares Hispaniola with Haiti' },
    { name: 'Grenada', capital: "St. George's", lat: 12.06, lng: -61.75, group: 'Island nations' },
    { name: 'Haiti', capital: 'Port-au-Prince', lat: 18.54, lng: -72.34, group: 'Island nations', note: 'Shares Hispaniola with the Dominican Republic' },
    { name: 'Jamaica', capital: 'Kingston', lat: 17.99, lng: -76.79, group: 'Island nations' },
    { name: 'Saint Kitts and Nevis', capital: 'Basseterre', lat: 17.3, lng: -62.72, group: 'Island nations' },
    { name: 'Saint Lucia', capital: 'Castries', lat: 14.01, lng: -60.99, group: 'Island nations' },
    { name: 'Saint Vincent and the Grenadines', capital: 'Kingstown', lat: 13.16, lng: -61.22, group: 'Island nations' },
    { name: 'Trinidad and Tobago', capital: 'Port of Spain', lat: 10.65, lng: -61.52, group: 'Island nations' },
    // Mainland countries with a Caribbean coast
    { name: 'Belize', capital: 'Belmopan', lat: 17.25, lng: -88.77, group: 'Mainland Caribbean coast' },
    { name: 'Colombia', capital: 'Bogotá', lat: 4.71, lng: -74.07, group: 'Mainland Caribbean coast', note: 'Capital is inland; Caribbean coast in the north' },
    { name: 'Costa Rica', capital: 'San José', lat: 9.93, lng: -84.09, group: 'Mainland Caribbean coast' },
    { name: 'Guatemala', capital: 'Guatemala City', lat: 14.63, lng: -90.55, group: 'Mainland Caribbean coast', note: 'Short Caribbean coastline' },
    { name: 'Honduras', capital: 'Tegucigalpa', lat: 14.08, lng: -87.21, group: 'Mainland Caribbean coast' },
    { name: 'Mexico', capital: 'Mexico City', lat: 19.43, lng: -99.13, group: 'Mainland Caribbean coast', note: 'Caribbean coast on the Yucatán Peninsula' },
    { name: 'Nicaragua', capital: 'Managua', lat: 12.11, lng: -86.24, group: 'Mainland Caribbean coast' },
    { name: 'Panama', capital: 'Panama City', lat: 8.98, lng: -79.52, group: 'Mainland Caribbean coast' },
    { name: 'Venezuela', capital: 'Caracas', lat: 10.48, lng: -66.9, group: 'Mainland Caribbean coast' },
    // Territories and dependencies
    { name: 'Anguilla (UK)', capital: 'The Valley', lat: 18.21, lng: -63.06, group: 'Territories' },
    { name: 'Aruba (Netherlands)', capital: 'Oranjestad', lat: 12.52, lng: -70.03, group: 'Territories' },
    { name: 'Bonaire (Netherlands)', capital: 'Kralendijk', lat: 12.14, lng: -68.27, group: 'Territories' },
    { name: 'British Virgin Islands (UK)', capital: 'Road Town', lat: 18.43, lng: -64.62, group: 'Territories' },
    { name: 'Cayman Islands (UK)', capital: 'George Town', lat: 19.3, lng: -81.38, group: 'Territories' },
    { name: 'Curaçao (Netherlands)', capital: 'Willemstad', lat: 12.17, lng: -68.93, group: 'Territories' },
    { name: 'Guadeloupe (France)', capital: 'Basse-Terre', lat: 15.99, lng: -61.73, group: 'Territories' },
    { name: 'Martinique (France)', capital: 'Fort-de-France', lat: 14.6, lng: -61.07, group: 'Territories' },
    { name: 'Montserrat (UK)', capital: 'Brades', lat: 16.79, lng: -62.21, group: 'Territories', note: 'Seat of government; official capital Plymouth was abandoned after volcanic eruptions' },
    { name: 'Puerto Rico (US)', capital: 'San Juan', lat: 18.47, lng: -66.11, group: 'Territories' },
    { name: 'Saint Barthélemy (France)', capital: 'Gustavia', lat: 17.9, lng: -62.85, group: 'Territories' },
    { name: 'Saint Martin (France)', capital: 'Marigot', lat: 18.07, lng: -63.08, group: 'Territories', note: 'Shares the island with Sint Maarten' },
    { name: 'Sint Maarten (Netherlands)', capital: 'Philipsburg', lat: 18.02, lng: -63.04, group: 'Territories', note: 'Shares the island with Saint Martin' },
    { name: 'Turks and Caicos Islands (UK)', capital: 'Cockburn Town', lat: 21.47, lng: -71.14, group: 'Territories' },
    { name: 'US Virgin Islands (US)', capital: 'Charlotte Amalie', lat: 18.34, lng: -64.93, group: 'Territories' },
  ],
};

export const MEDITERRANEAN: RegionReference = {
  slug: 'mediterranean-sea',
  name: 'Mediterranean Sea',
  bounds: { minLat: 28, maxLat: 50, minLng: -7, maxLng: 37 },
  places: [
    // Northern shore (Europe)
    { name: 'Spain', capital: 'Madrid', lat: 40.42, lng: -3.7, group: 'Northern shore (Europe)' },
    { name: 'France', capital: 'Paris', lat: 48.86, lng: 2.35, group: 'Northern shore (Europe)', note: 'Capital is inland; Mediterranean coast in the south' },
    { name: 'Monaco', capital: 'Monaco', lat: 43.74, lng: 7.42, group: 'Northern shore (Europe)', note: 'City-state; capital is Monaco itself' },
    { name: 'Italy', capital: 'Rome', lat: 41.9, lng: 12.5, group: 'Northern shore (Europe)' },
    { name: 'Slovenia', capital: 'Ljubljana', lat: 46.05, lng: 14.51, group: 'Northern shore (Europe)', note: 'Short Adriatic coastline' },
    { name: 'Croatia', capital: 'Zagreb', lat: 45.81, lng: 15.98, group: 'Northern shore (Europe)', note: 'Long Adriatic coastline and islands' },
    { name: 'Bosnia and Herzegovina', capital: 'Sarajevo', lat: 43.86, lng: 18.41, group: 'Northern shore (Europe)', note: 'About 20 km of Adriatic coast at Neum' },
    { name: 'Montenegro', capital: 'Podgorica', lat: 42.43, lng: 19.26, group: 'Northern shore (Europe)' },
    { name: 'Albania', capital: 'Tirana', lat: 41.33, lng: 19.82, group: 'Northern shore (Europe)' },
    { name: 'Greece', capital: 'Athens', lat: 37.98, lng: 23.73, group: 'Northern shore (Europe)' },
    // Eastern shore (Asia)
    { name: 'Turkey', capital: 'Ankara', lat: 39.93, lng: 32.86, group: 'Eastern shore (Asia)', note: 'Capital is inland; Mediterranean coast in the south' },
    { name: 'Syria', capital: 'Damascus', lat: 33.51, lng: 36.29, group: 'Eastern shore (Asia)' },
    { name: 'Lebanon', capital: 'Beirut', lat: 33.89, lng: 35.5, group: 'Eastern shore (Asia)' },
    { name: 'Israel', capital: 'Jerusalem', lat: 31.77, lng: 35.21, group: 'Eastern shore (Asia)', note: 'Capital status is internationally disputed; many embassies are in Tel Aviv' },
    { name: 'Palestine', capital: 'Ramallah', lat: 31.9, lng: 35.2, group: 'Eastern shore (Asia)', note: 'De facto administrative center; Gaza has a Mediterranean coast' },
    // Southern shore (Africa)
    { name: 'Egypt', capital: 'Cairo', lat: 30.04, lng: 31.24, group: 'Southern shore (Africa)' },
    { name: 'Libya', capital: 'Tripoli', lat: 32.9, lng: 13.19, group: 'Southern shore (Africa)' },
    { name: 'Tunisia', capital: 'Tunis', lat: 36.8, lng: 10.18, group: 'Southern shore (Africa)' },
    { name: 'Algeria', capital: 'Algiers', lat: 36.75, lng: 3.06, group: 'Southern shore (Africa)' },
    { name: 'Morocco', capital: 'Rabat', lat: 34.02, lng: -6.84, group: 'Southern shore (Africa)', note: 'Coasts on both the Mediterranean and the Atlantic' },
    // Island nations
    { name: 'Cyprus', capital: 'Nicosia', lat: 35.19, lng: 33.38, group: 'Island nations' },
    { name: 'Malta', capital: 'Valletta', lat: 35.9, lng: 14.51, group: 'Island nations' },
    // Territory
    { name: 'Gibraltar (UK)', capital: 'Gibraltar', lat: 36.14, lng: -5.35, group: 'Territories', note: 'At the Strait of Gibraltar, the sea’s Atlantic entrance' },
  ],
};

export interface EuropeWorksheetCountry {
  name: string;
  capital: string;
  region: 'Northern Europe' | 'Western Europe' | 'Southern Europe' | 'Eastern Europe';
  note?: string;
}

/**
 * Numbered list for /worksheets/europe-map/. Matches the 49 labels on
 * the existing labeled Europe artwork (public/maps/blank/europe-labeled.svg)
 * so the printed answer key and the list agree exactly. That artwork
 * includes transcontinental/edge states (Turkey, Cyprus, Georgia,
 * Armenia, Azerbaijan) and Kosovo, and does not separately label
 * North Macedonia — the worksheet page states this plainly.
 */
export const EUROPE_WORKSHEET_COUNTRIES: EuropeWorksheetCountry[] = [
  // Northern Europe
  { name: 'Denmark', capital: 'Copenhagen', region: 'Northern Europe' },
  { name: 'Estonia', capital: 'Tallinn', region: 'Northern Europe' },
  { name: 'Finland', capital: 'Helsinki', region: 'Northern Europe' },
  { name: 'Iceland', capital: 'Reykjavik', region: 'Northern Europe' },
  { name: 'Ireland', capital: 'Dublin', region: 'Northern Europe' },
  { name: 'Latvia', capital: 'Riga', region: 'Northern Europe' },
  { name: 'Lithuania', capital: 'Vilnius', region: 'Northern Europe' },
  { name: 'Norway', capital: 'Oslo', region: 'Northern Europe' },
  { name: 'Sweden', capital: 'Stockholm', region: 'Northern Europe' },
  { name: 'United Kingdom', capital: 'London', region: 'Northern Europe' },
  // Western Europe
  { name: 'Austria', capital: 'Vienna', region: 'Western Europe' },
  { name: 'Belgium', capital: 'Brussels', region: 'Western Europe' },
  { name: 'France', capital: 'Paris', region: 'Western Europe' },
  { name: 'Germany', capital: 'Berlin', region: 'Western Europe' },
  { name: 'Liechtenstein', capital: 'Vaduz', region: 'Western Europe' },
  { name: 'Luxembourg', capital: 'Luxembourg City', region: 'Western Europe' },
  { name: 'Monaco', capital: 'Monaco', region: 'Western Europe' },
  { name: 'Netherlands', capital: 'Amsterdam', region: 'Western Europe', note: 'Constitutional capital; seat of government is The Hague' },
  { name: 'Switzerland', capital: 'Bern', region: 'Western Europe', note: 'De facto capital' },
  // Southern Europe
  { name: 'Albania', capital: 'Tirana', region: 'Southern Europe' },
  { name: 'Andorra', capital: 'Andorra la Vella', region: 'Southern Europe' },
  { name: 'Bosnia and Herzegovina', capital: 'Sarajevo', region: 'Southern Europe' },
  { name: 'Croatia', capital: 'Zagreb', region: 'Southern Europe' },
  { name: 'Cyprus', capital: 'Nicosia', region: 'Southern Europe', note: 'Island in the eastern Mediterranean; often grouped with Western Asia' },
  { name: 'Greece', capital: 'Athens', region: 'Southern Europe' },
  { name: 'Italy', capital: 'Rome', region: 'Southern Europe' },
  { name: 'Kosovo', capital: 'Pristina', region: 'Southern Europe', note: 'Partially recognized state' },
  { name: 'Malta', capital: 'Valletta', region: 'Southern Europe' },
  { name: 'Montenegro', capital: 'Podgorica', region: 'Southern Europe' },
  { name: 'Portugal', capital: 'Lisbon', region: 'Southern Europe' },
  { name: 'San Marino', capital: 'San Marino', region: 'Southern Europe' },
  { name: 'Serbia', capital: 'Belgrade', region: 'Southern Europe' },
  { name: 'Slovenia', capital: 'Ljubljana', region: 'Southern Europe' },
  { name: 'Spain', capital: 'Madrid', region: 'Southern Europe' },
  { name: 'Vatican City', capital: 'Vatican City', region: 'Southern Europe', note: 'City-state inside Rome' },
  // Eastern Europe (incl. transcontinental/edge states shown on the artwork)
  { name: 'Armenia', capital: 'Yerevan', region: 'Eastern Europe', note: 'Caucasus; shown at the map’s eastern edge' },
  { name: 'Azerbaijan', capital: 'Baku', region: 'Eastern Europe', note: 'Transcontinental; shown at the map’s eastern edge' },
  { name: 'Belarus', capital: 'Minsk', region: 'Eastern Europe' },
  { name: 'Bulgaria', capital: 'Sofia', region: 'Eastern Europe' },
  { name: 'Czechia', capital: 'Prague', region: 'Eastern Europe' },
  { name: 'Georgia', capital: 'Tbilisi', region: 'Eastern Europe', note: 'Caucasus; shown at the map’s eastern edge' },
  { name: 'Hungary', capital: 'Budapest', region: 'Eastern Europe' },
  { name: 'Moldova', capital: 'Chișinău', region: 'Eastern Europe' },
  { name: 'Poland', capital: 'Warsaw', region: 'Eastern Europe' },
  { name: 'Romania', capital: 'Bucharest', region: 'Eastern Europe' },
  { name: 'Russia', capital: 'Moscow', region: 'Eastern Europe', note: 'Transcontinental; European part shown' },
  { name: 'Slovakia', capital: 'Bratislava', region: 'Eastern Europe' },
  { name: 'Turkey', capital: 'Ankara', region: 'Eastern Europe', note: 'Transcontinental; small European part (Thrace)' },
  { name: 'Ukraine', capital: 'Kyiv', region: 'Eastern Europe' },
];
