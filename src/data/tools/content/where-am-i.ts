import { ToolContent } from '@/types/content';

export const whereAmIContent: ToolContent = {
  slug: 'where-am-i',
  primaryKeyword: 'where am i',
  searchIntent: 'See city, state, county, ZIP code, country, time zone, elevation, and coordinates for my current location in one dashboard.',
  directAnswer:
    'Click “Find my location” and this dashboard shows your city, state or region, county, ZIP or postal code, country, time zone with local time, elevation, and coordinates together on one screen — instead of visiting separate city, state, and ZIP lookups. Your location is only requested when you click the button, never automatically when the page loads. If you prefer not to share it, enter latitude/longitude or search for a place and the same dashboard fills in.',
  howTo: [
    { title: 'Click “Find my location”', description: 'Your browser asks for permission only after this click. Nothing is requested when the page loads.' },
    { title: 'Or enter coordinates / search', description: 'Type latitude, longitude (for example 30.2672, -97.7431) or a place name to look up any point without sharing your location.' },
    { title: 'Read the dashboard', description: 'City, state/region, county, ZIP/postal code, country, time zone with local time, elevation, and coordinates appear together, with a map of the point.' },
  ],
  examples: [
    {
      title: 'Worked Example: Looking Up Austin, Texas by Coordinates',
      scenario: 'Entering 30.2672, -97.7431 (downtown Austin) without sharing device location.',
      inputs: [{ label: 'Coordinates', value: '30.2672, -97.7431' }],
      steps: [
        'Reverse geocoding (Photon / OpenStreetMap) identifies Austin, Travis County, Texas, United States, ZIP 78701.',
        'Open-Meteo returns the America/Chicago time zone and an elevation of roughly 500 feet.',
        'The dashboard shows all fields together; any field with no data for a point is labeled “Not available for this point.”',
      ],
      output: [
        { label: 'City / State', value: 'Austin, Texas' },
        { label: 'County / ZIP', value: 'Travis County / 78701' },
        { label: 'Time Zone', value: 'America/Chicago' },
      ],
      explanation: 'One lookup answers the city, county, ZIP, time zone, and elevation questions that otherwise need five separate tools.',
    },
  ],
  resultExplanation: [
    {
      heading: 'Why Some Fields Say “Not Available”',
      body: 'Reverse geocoding returns the nearest known place data for a point. Open ocean, remote land, and some rural areas have no city or ZIP/postal code, and county data is not present for every country. The dashboard labels those fields “Not available for this point” rather than guessing.',
    },
    {
      heading: 'Accuracy of the Location',
      body: 'Device geolocation accuracy varies: GPS-equipped phones are often accurate to a few meters outdoors, while desktop browsers may estimate from Wi-Fi or IP address and can be off by kilometers. The map shows the exact point that was looked up so you can judge it.',
    },
  ],
  methodology: {
    formulaTitle: 'Reverse Geocoding + Elevation/Time Zone Lookup',
    formulaDescription: 'Coordinates from the browser Geolocation API (only after a user click), manual entry, or place search are reverse-geocoded with Photon (OpenStreetMap data) for city, county, state, postal code, and country; Open-Meteo provides elevation and the IANA time zone. Local time is computed in the browser with Intl APIs.',
    mathFormula: 'No formula — lookup against OpenStreetMap and Open-Meteo datasets',
    datum: 'WGS84 (EPSG:4326) coordinates',
    precision: 'Depends on the device location source (GPS vs Wi-Fi vs IP) and on OpenStreetMap coverage at the point.',
    limitations: [
      'ZIP/postal code is the code for the looked-up point, which can differ near boundaries.',
      'Elevation is a modeled terrain value, not a survey measurement.',
      'County/district naming follows OpenStreetMap administrative data and varies by country.',
    ],
    sources: [
      { name: 'OpenStreetMap contributors', url: 'https://www.openstreetmap.org' },
      { name: 'Photon geocoder (Komoot)', url: 'https://photon.komoot.io' },
      { name: 'Open-Meteo', url: 'https://open-meteo.com' },
    ],
  },
  limitations: [
    'Location is requested only on button click; denying permission means using manual coordinates or search instead.',
    'Coordinates are sent to Photon and Open-Meteo to fill the dashboard; the tool does not save them.',
    'Fields without source data are shown as unavailable, never estimated.',
  ],
  useCases: [
    { title: 'Travel and Arrival Checks', description: 'Confirm which city, county, time zone, and ZIP code you have arrived in, in one screen.', audience: 'Travelers' },
    { title: 'Forms That Ask for County and ZIP', description: 'Get county, ZIP code, and coordinates together for applications, deliveries, and registrations.', audience: 'Residents, Remote Workers' },
    { title: 'Checking a Point Without Sharing Location', description: 'Enter coordinates from a photo, listing, or map pin to see what city, county, and time zone they fall in.', audience: 'Researchers, Photographers' },
  ],
  troubleshooting: [
    { question: 'I clicked the button but the location is wrong. Why?', answer: 'Desktop browsers often estimate location from IP address or Wi-Fi and can be kilometers off. Check the map point, or enter coordinates/search for the place instead. On a phone, enabling precise/GPS location improves accuracy.' },
    { question: 'Why is the ZIP code field empty?', answer: 'The looked-up point may be outside a postal-code area (for example open water or remote land), or OpenStreetMap may not carry a postcode for that spot. Try a point closer to a street address.' },
  ],
  faqs: [
    { question: 'Does this page track my location automatically?', answer: 'No. Your browser’s geolocation is requested only when you click “Find my location” — never on page load. If you deny permission or never click, nothing is looked up, and you can use manual coordinates or place search instead.' },
    { question: 'What information does the dashboard show?', answer: 'City/locality, state or region, county or district, ZIP or postal code, country, IANA time zone with the current local time there, elevation in feet and meters, and the coordinates — plus a map of the point.' },
    { question: 'Who receives my coordinates?', answer: 'To fill the dashboard, coordinates are sent to Photon (Komoot’s OpenStreetMap geocoder) for place names and to Open-Meteo for elevation and time zone. This tool does not save your location.' },
    { question: 'How is this different from “What City Am I In?”', answer: 'The single-field tools answer one question each (city, state, ZIP, or country). This dashboard answers all of them at once and adds county, time zone with local time, and elevation — and it waits for your click instead of locating automatically.' },
    { question: 'Can I look up a place I am not currently in?', answer: 'Yes. Enter any latitude/longitude or search for a place name; the same dashboard fills in for that point without any location permission.' },
  ],
  sources: [
    { name: 'OpenStreetMap contributors', url: 'https://www.openstreetmap.org' },
    { name: 'Open-Meteo', url: 'https://open-meteo.com' },
  ],
  reviewer: { name: 'GeoMap Suite Team', role: 'Editorial review', profileUrl: '/editorial-policy/' },
  reviewedAt: '2026-12-13',
  contentHash: 'where-am-i-v1-20261213',
};
