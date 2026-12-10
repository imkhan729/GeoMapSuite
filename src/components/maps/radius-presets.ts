export interface RadiusPreset {
  slug: string;
  /** Radius the tool opens with. */
  radius: number;
  unit: 'miles' | 'kilometers';
  unitLabel: string;
  title: string;
  h1: string;
  description: string;
  intro: string[];
  useCases: Array<{ heading: string; body: string }>;
  faqs: Array<{ q: string; a: string }>;
  /** Extra table rows (radius values in the page unit) around the preset. */
  tableRadii: number[];
}

export const RADIUS_PRESETS: RadiusPreset[] = [
  {
    slug: '5-mile-radius-map',
    radius: 5,
    unit: 'miles',
    unitLabel: 'miles',
    title: '5 Mile Radius Map: Draw a 5-Mile Circle Around Any Address',
    h1: '5 Mile Radius Map',
    description:
      'Draw a 5-mile radius circle around any address or point on the map. See the 10-mile diameter, 78.5 sq mi area, and what falls inside your local catchment.',
    intro: [
      'A 5-mile radius is the classic neighborhood catchment: the area most people treat as "local" for schools, clinics, gyms, grocery stores, and same-day delivery. This page opens the radius tool already set to 5 miles — search an address, use your current location, or click anywhere on the map to move the center.',
      'The circle is drawn as a true geodesic on the WGS84 ellipsoid, so the edge is 5 miles from the center in every direction, not a flat-map approximation. Everything inside the ring is within 5 straight-line miles; road distance will usually be longer.',
    ],
    useCases: [
      {
        heading: 'Local business catchments',
        body: 'Coffee shops, clinics, and tradespeople commonly quote a 5-mile service area. Plot your premises at the center to see which neighborhoods, suburbs, and postcode areas fall inside before you promise coverage.',
      },
      {
        heading: 'School and activity zones',
        body: 'Parents and school districts use a 5-mile ring to judge bus eligibility, walk-to-school feasibility, and after-school activity reach. At a typical 3 mph walking pace, the edge of the circle is roughly a 1 hour 40 minute walk; by car it is usually 10–15 minutes in town.',
      },
      {
        heading: 'Delivery and collection areas',
        body: 'A 5-mile radius covers about 78.5 square miles — large enough for a busy local delivery round, small enough that a driver can cross the full 10-mile diameter and return within the hour in normal traffic.',
      },
    ],
    faqs: [
      {
        q: 'How big is a 5-mile radius in square miles?',
        a: 'A circle with a 5-mile radius encloses π × 5² ≈ 78.5 square miles (about 203 km² or 50,265 acres). Its diameter is 10 miles and its circumference is about 31.4 miles.',
      },
      {
        q: 'How long does it take to travel 5 miles?',
        a: 'Walking at 3 mph takes about 1 hour 40 minutes. Cycling at 12 mph takes about 25 minutes. Driving 5 straight-line miles typically takes 10–20 minutes depending on roads and traffic — the map shows straight-line distance, not a route.',
      },
      {
        q: 'What is 5 miles in kilometers?',
        a: '5 miles is 8.05 kilometers. If you work in metric, the kilometer radius map opens with metric units and a conversion table.',
      },
      {
        q: 'Can I change the radius or move the center?',
        a: 'Yes. Drag the center marker, click the map, search a new address, or adjust the radius slider. For multiple rings and export options, use the full map radius tool linked below.',
      },
    ],
    tableRadii: [1, 2, 3, 5, 7, 10],
  },
  {
    slug: '10-mile-radius-map',
    radius: 10,
    unit: 'miles',
    unitLabel: 'miles',
    title: '10 Mile Radius Map: Draw a 10-Mile Circle Around Any Address',
    h1: '10 Mile Radius Map',
    description:
      'Draw a 10-mile radius circle around any address or point. See the 20-mile diameter, 314 sq mi area, and plan commuting, delivery, and service coverage.',
    intro: [
      'Ten miles is the most common "within easy reach" distance in property listings, job adverts, and service-area pages. This page opens the radius tool preset to 10 miles — search an address, use your location, or click the map to place the center.',
      'The ring is a geodesic circle on the WGS84 ellipsoid: every point on the edge is exactly 10 straight-line miles from the center. The enclosed area is about 314 square miles, four times a 5-mile circle, because area grows with the square of the radius.',
    ],
    useCases: [
      {
        heading: 'Commuting and house hunting',
        body: 'A 10-mile ring around a workplace, station, or school shows every neighborhood within a short drive. Estate agents use it to answer "what is within 10 miles of here?" without guessing from a road map.',
      },
      {
        heading: 'Service and franchise territories',
        body: 'Home-service businesses, mobile mechanics, and franchise territories are often defined as a 10-mile radius. Plotting the circle first prevents overlaps with neighboring territories and shows which towns are genuinely inside.',
      },
      {
        heading: 'Events and venue reach',
        body: 'Organizers use a 10-mile catchment to estimate the audience that can reach a venue in roughly 20–30 minutes by car — the edge of the circle is a 20-mile round trip from the center.',
      },
    ],
    faqs: [
      {
        q: 'How big is a 10-mile radius in square miles?',
        a: 'A 10-mile radius encloses π × 10² ≈ 314.2 square miles (about 814 km² or 201,062 acres). The diameter is 20 miles and the circumference is about 62.8 miles.',
      },
      {
        q: 'How long does it take to travel 10 miles?',
        a: 'About 3 hours 20 minutes on foot at 3 mph, roughly 50 minutes cycling at 12 mph, and typically 20–35 minutes by car depending on roads. The circle measures straight-line distance, so road trips are usually longer.',
      },
      {
        q: 'What is 10 miles in kilometers?',
        a: '10 miles is 16.09 kilometers. The kilometer radius map page covers metric presets and conversions.',
      },
      {
        q: 'Why is the area four times a 5-mile radius, not double?',
        a: 'Circle area is πr². Doubling the radius from 5 to 10 miles multiplies the area by 2² = 4, from about 78.5 to about 314.2 square miles.',
      },
    ],
    tableRadii: [5, 8, 10, 12, 15, 20],
  },
  {
    slug: '25-mile-radius-map',
    radius: 25,
    unit: 'miles',
    unitLabel: 'miles',
    title: '25 Mile Radius Map: Draw a 25-Mile Circle Around Any Address',
    h1: '25 Mile Radius Map',
    description:
      'Draw a 25-mile radius circle around any address or city. See the 50-mile diameter and 1,964 sq mi area for regional coverage, sales territories, and day trips.',
    intro: [
      'A 25-mile radius moves beyond the neighborhood into regional planning: sales territories, hospital catchments, radio and advertising reach, and "within an hour of the city" searches. This page opens the tool preset to 25 miles.',
      'The circle spans 50 miles across and encloses roughly 1,964 square miles. It is drawn geodesically, so at this scale the ring already differs visibly from a flat circle pasted onto a web map — the edge stays 25 true miles from the center in every direction.',
    ],
    useCases: [
      {
        heading: 'Sales and distribution territories',
        body: 'Regional reps and distributors often own everything within 25 miles of a depot or city center. The map shows exactly which towns and counties the territory touches before contracts are signed.',
      },
      {
        heading: 'Healthcare and public-service catchments',
        body: 'Hospitals, colleges, and government services model demand with 25-mile catchments. The enclosed population, not just the land area, usually decides whether a new facility is viable.',
      },
      {
        heading: 'Day-trip and relocation planning',
        body: 'Everything inside the ring is a plausible day trip or long commute — roughly 35–60 minutes by car to the edge on good roads. Relocating families use it to shortlist towns around a new workplace.',
      },
    ],
    faqs: [
      {
        q: 'How big is a 25-mile radius in square miles?',
        a: 'A 25-mile radius encloses π × 25² ≈ 1,963.5 square miles (about 5,085 km² or 1.26 million acres). The diameter is 50 miles and the circumference is about 157.1 miles.',
      },
      {
        q: 'How long does it take to drive 25 miles?',
        a: 'On highways at 60 mph, 25 miles takes 25 minutes; on mixed rural and urban roads, plan on 40–60 minutes. The circle is straight-line distance, so actual road mileage from the center to the edge is typically 10–30% longer.',
      },
      {
        q: 'What is 25 miles in kilometers?',
        a: '25 miles is 40.23 kilometers. See the kilometer radius map for metric presets.',
      },
      {
        q: 'Can I see which cities fall inside the 25-mile circle?',
        a: 'Yes — zoom the map after placing your center, or use the linked cities-in-radius tool from the full map radius tool for a list view.',
      },
    ],
    tableRadii: [10, 15, 20, 25, 30, 50],
  },
  {
    slug: '50-mile-radius-map',
    radius: 50,
    unit: 'miles',
    unitLabel: 'miles',
    title: '50 Mile Radius Map: Draw a 50-Mile Circle Around Any City',
    h1: '50 Mile Radius Map',
    description:
      'Draw a 50-mile radius circle around any city or address. See the 100-mile diameter and 7,854 sq mi area for metro regions, logistics, and market coverage.',
    intro: [
      'Fifty miles is metropolitan scale: a whole city region, a logistics hub’s same-day delivery zone, or the area a regional airport serves. This page opens the radius tool preset to 50 miles — search a city or click the map to set the center.',
      'The ring is 100 miles across and encloses about 7,854 square miles. Because it is computed geodesically on the WGS84 ellipsoid, the boundary remains a true 50 miles from the center even where map projection would stretch a drawn circle.',
    ],
    useCases: [
      {
        heading: 'Metro and market coverage',
        body: 'Advertisers, broadcasters, and retail chains define markets as a 50-mile radius around a city center. The map makes overlaps between neighboring markets obvious before budgets are committed.',
      },
      {
        heading: 'Logistics and same-day delivery',
        body: 'A 50-mile ring is a common same-day or next-day delivery promise from a warehouse. Drivers can reach the edge and return — a 100-mile round trip — within a single shift.',
      },
      {
        heading: 'Emergency and utility planning',
        body: 'Utilities, mutual-aid agreements, and disaster-response staging areas are frequently planned in 50-mile increments, matching how far crews can realistically deploy and return in a day.',
      },
    ],
    faqs: [
      {
        q: 'How big is a 50-mile radius in square miles?',
        a: 'A 50-mile radius encloses π × 50² ≈ 7,854 square miles (about 20,343 km²). The diameter is 100 miles and the circumference is about 314.2 miles.',
      },
      {
        q: 'How long does it take to drive 50 miles?',
        a: 'About 50 minutes at a steady 60 mph on a highway, and typically 1 to 1.5 hours on mixed roads. Remember the circle is straight-line distance; the road distance to the edge is usually longer.',
      },
      {
        q: 'What is 50 miles in kilometers?',
        a: '50 miles is 80.47 kilometers. The kilometer radius map page has metric presets and a conversion table.',
      },
      {
        q: 'Which states or counties does a 50-mile circle cross?',
        a: 'That depends on the center — place it on the map and zoom out. Near state borders a 50-mile ring commonly spans two or three states, which matters for licensing, tax, and service rules.',
      },
    ],
    tableRadii: [25, 40, 50, 60, 75, 100],
  },
  {
    slug: '100-mile-radius-map',
    radius: 100,
    unit: 'miles',
    unitLabel: 'miles',
    title: '100 Mile Radius Map: Draw a 100-Mile Circle Around Any City',
    h1: '100 Mile Radius Map',
    description:
      'Draw a 100-mile radius circle around any city or point. See the 200-mile diameter and 31,416 sq mi area for regional planning, travel range, and coverage analysis.',
    intro: [
      'A 100-mile radius is a region in its own right — roughly the size of a small US state. It is the scale used for EV range planning, weekend-trip searches, regional distribution, and "everything within 100 miles" guides. This page opens the tool preset to 100 miles.',
      'The circle is 200 miles across and encloses about 31,416 square miles. At this scale a geodesic calculation matters: the ring is computed on the WGS84 ellipsoid so the edge is a true 100 miles from the center in every direction, unlike a circle drawn on a flat projection.',
    ],
    useCases: [
      {
        heading: 'Weekend trips and EV range',
        body: 'Everything inside the ring is a plausible weekend destination or a single-charge EV trip from the center. The 200-mile diameter is a useful reality check: crossing the whole circle is a half-day drive.',
      },
      {
        heading: 'Regional distribution and field service',
        body: 'Distributors and field-service teams covering a 100-mile radius can usually reach any customer and return the same day, which is why the distance appears in so many coverage contracts.',
      },
      {
        heading: 'Weather, news, and event reach',
        body: 'Regional media markets, storm-impact zones, and major-event draw areas are often described as a 100-mile radius around a city. Plotting it shows which neighboring metros are inside the line.',
      },
    ],
    faqs: [
      {
        q: 'How big is a 100-mile radius in square miles?',
        a: 'A 100-mile radius encloses π × 100² ≈ 31,416 square miles (about 81,371 km²) — comparable to a small US state. The diameter is 200 miles and the circumference is about 628.3 miles.',
      },
      {
        q: 'How long does it take to drive 100 miles?',
        a: 'About 1 hour 40 minutes at 60 mph on highways, and commonly 2 to 2.5 hours door to door. The map circle is straight-line distance, so road mileage to the edge will be longer.',
      },
      {
        q: 'What is 100 miles in kilometers?',
        a: '100 miles is 160.93 kilometers. See the kilometer radius map for metric presets.',
      },
      {
        q: 'Can I export the 100-mile circle?',
        a: 'The full map radius tool linked below exports the circle as GeoJSON/KML for GIS software, spreadsheets, and presentations.',
      },
    ],
    tableRadii: [50, 75, 100, 125, 150, 200],
  },
  {
    slug: 'km-radius-map',
    radius: 10,
    unit: 'kilometers',
    unitLabel: 'km',
    title: 'Kilometer Radius Map: Draw a km Circle Around Any Address',
    h1: 'Kilometer Radius Map',
    description:
      'Draw a radius circle in kilometers around any address — 1, 5, 10, 25, 50, or 100 km presets with diameter, area, and mile conversions.',
    intro: [
      'Most of the world measures catchments in kilometers: delivery zones, school districts, cycling range, and lockdown or evacuation perimeters. This page opens the radius tool in metric units, preset to 10 km, and the table below covers the common 1–100 km presets.',
      'The circle is geodesic — computed on the WGS84 ellipsoid — so the edge is the stated number of kilometers from the center in every direction. Search an address, use your location, or click the map to move the center, then adjust the radius as needed.',
    ],
    useCases: [
      {
        heading: 'Delivery and service zones',
        body: 'Food delivery, couriers, and home services outside the US typically quote 3 km, 5 km, or 10 km zones. Plotting the ring shows which neighborhoods are genuinely inside before you publish the zone.',
      },
      {
        heading: 'Cycling, running, and walking range',
        body: 'A 5 km radius is about an hour’s walk to the edge; 10 km is a comfortable bike ride; 25 km is a solid training loop’s reach. The area column helps compare how much ground each step up really adds.',
      },
      {
        heading: 'Planning and safety perimeters',
        body: 'Evacuation zones, noise contours, and planning buffers are usually specified in kilometers. A true geodesic ring avoids the distortion a circle drawn on a flat web map introduces at larger radii.',
      },
    ],
    faqs: [
      {
        q: 'How many miles is a 10 km radius?',
        a: '10 km is 6.21 miles. The enclosed area is about 314.2 km² (121.3 sq mi), the diameter is 20 km, and the circumference is about 62.8 km.',
      },
      {
        q: 'What area does a 5 km radius cover?',
        a: 'A 5 km radius encloses π × 5² ≈ 78.5 km² (about 30.3 sq mi), with a 10 km diameter. Doubling to 10 km quadruples the area to about 314.2 km².',
      },
      {
        q: 'How do I draw a 100 km radius?',
        a: 'Set the radius field to 100 on this page, or open the full map radius tool for export options. A 100 km circle is 200 km across and encloses about 31,416 km².',
      },
      {
        q: 'Can I switch back to miles?',
        a: 'Yes — use the mile preset pages (5, 10, 25, 50, and 100 miles) linked below, or change the unit in the full map radius tool.',
      },
    ],
    tableRadii: [1, 5, 10, 25, 50, 100],
  },
];

export function getRadiusPreset(slug: string): RadiusPreset {
  const preset = RADIUS_PRESETS.find((p) => p.slug === slug);
  if (!preset) throw new Error(`Unknown radius preset: ${slug}`);
  return preset;
}
