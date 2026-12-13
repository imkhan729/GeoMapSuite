import type { GuideItem } from './guides-registry';

/**
 * Methodology guides added in the blueprint wave (Part 3).
 *
 * Kept in their own file so the coordinator can integrate them with a
 * one-line spread into GUIDES_REGISTRY (see guides-registry.ts). Each guide
 * follows the existing GuideItem pattern: the guide page renders the
 * TechArticle + FAQ schema and the related-tool callout automatically.
 *
 * Already covered by existing guides, so NOT duplicated here:
 *  - elevation vs GPS altitude  -> 'how-gps-elevation-works'
 *  - driving vs straight-line   -> 'geodesic-vs-driving-distance'
 *  - radius drawing / isochrones -> 'how-to-draw-radius-on-map' and
 *    'isochrones-and-travel-time-analysis' (the new radius-vs-drive-time
 *    guide is the direct comparison those two do not make).
 */
export const METHODOLOGY_GUIDES: Record<string, GuideItem> = {
  'zip-code-vs-zcta-explained': {
    slug: 'zip-code-vs-zcta-explained',
    title: 'ZIP Code vs ZCTA: Why ZIP Codes Are Not Polygons',
    description:
      'USPS ZIP Codes are mail delivery routes, not areas. Census ZCTAs are the polygon approximation — here is how they differ and which one to use.',
    category: 'Location',
    readTime: '6 min read',
    publishDate: '2026-12-13',
    relatedToolSlug: 'zip-code-map',
    relatedToolName: 'ZIP Code Map',
    sections: [
      {
        title: '1. A ZIP Code Is a Mail Route, Not a Boundary',
        content:
          'The US Postal Service created ZIP Codes in 1963 to sort and deliver mail. A ZIP Code identifies a delivery route or a group of addresses served by a post office — it was never designed as a geographic area with a surveyed boundary. Some ZIP Codes cover a neighborhood, some cover a single building, a PO Box lobby, a university, or a large mailer ("unique" ZIP Codes), and military APO/FPO ZIP Codes do not correspond to US land at all. Because of this, there is no official USPS polygon file for ZIP Codes: anyone showing you a "ZIP Code boundary map" is showing an approximation built by someone else.',
      },
      {
        title: '2. What a ZCTA Actually Is',
        content:
          'The US Census Bureau needs stable areas for statistics, so it builds ZIP Code Tabulation Areas (ZCTAs). A ZCTA is assembled from Census blocks — the smallest Census geography — where each block is assigned the ZIP Code that covers most of its addresses. The result is a real polygon you can draw, measure, and join data to. There are roughly 33,000 five-digit ZCTAs, noticeably fewer than the 40,000+ ZIP Codes in use, because PO-Box-only, unique, and other non-residential ZIP Codes generally have no ZCTA at all.',
      },
      {
        title: '3. Where the Two Disagree',
        content:
          'Because a ZCTA is a majority vote of Census blocks, its edge can cut through streets where mail is actually delivered under the neighboring ZIP Code, and a rural route that crosses a county line will still be split by block boundaries. ZCTAs are also rebuilt each Census, so a ZCTA boundary from 2010 and one from 2020 for the "same" ZIP Code may differ, and USPS can change a ZIP Code assignment at any time without the Census Bureau redrawing anything until the next cycle. If you geocode an address and test which ZCTA polygon contains the point, the answer is usually the mailing ZIP Code — but "usually" is doing real work in that sentence.',
      },
      {
        title: '4. Which One Should You Use?',
        content:
          'Use the mailing ZIP Code for anything postal: shipping, address validation, and telling someone where to send a letter. Use ZCTAs for anything analytical: mapping demographics, drawing a service area, or joining Census data, because only ZCTAs have consistent polygons and published statistics. When a tool on this site draws a ZIP Code area (for example the ZIP Code Map, Map with ZIP Codes, or Find ZIP Codes in Radius), it is drawing the ZCTA-style approximation — good for planning and visualization, not a legal or postal determination of which ZIP Code an address belongs to. For that, the address itself and USPS records are the source of truth.',
      },
      {
        title: '5. Practical Rules of Thumb',
        content:
          'Never treat a ZIP Code as a number you can average or do arithmetic on — leading zeros in the Northeast are meaningful. Expect some valid ZIP Codes to be missing from polygon datasets and plan a fallback (nearest ZCTA or city-level match) instead of silently dropping those records. And when you publish a ZIP-level map, label it as approximate: your readers in a split street will know the difference even if your data vendor does not mention it.',
      },
    ],
  },
  'halfway-point-explained': {
    slug: 'halfway-point-explained',
    title: 'The Halfway Point Explained: Geodesic Midpoint vs Equal Drive Time',
    description:
      'There are three different "halfway" points between two places — straight-line midpoint, road-distance midpoint, and equal-time meeting point. Here is how each is calculated.',
    category: 'Geodesy',
    readTime: '5 min read',
    publishDate: '2026-12-13',
    relatedToolSlug: 'midpoint-calculator',
    relatedToolName: 'Midpoint Calculator (Geodesic Halfway Point)',
    sections: [
      {
        title: '1. The Geodesic Midpoint (As the Crow Flies)',
        content:
          'The geographic midpoint is the point halfway along the shortest path over the curved surface of the Earth — the great-circle (more precisely, WGS84 geodesic) line between the two places. It is found by converting both coordinates to 3D unit vectors, averaging them, and projecting the result back onto the ellipsoid. That vector method matters: simply averaging the two latitudes and longitudes gives the wrong answer whenever the pair crosses the antimeridian (longitude +179 and -179 average to 0, the opposite side of the planet, instead of 180) and drifts increasingly as the two points get farther apart or closer to the poles.',
      },
      {
        title: '2. Halfway by Road Is a Different Place',
        content:
          'If both people are driving, the fair meeting point is halfway along the road route, not halfway across the map. Roads detour around rivers, mountains, and missing bridges, so the road-distance midpoint can sit many miles from the geodesic midpoint — occasionally in a different town entirely. Finding it requires routing: compute the full driving route, then walk along its geometry until you have covered half the total route distance.',
      },
      {
        title: '3. Halfway by Time Is Different Again',
        content:
          'Even road-distance halfway is not time halfway. One side may be interstate at 70 mph while the other is two-lane highway at 45 mph, so equal distance means unequal driving time. The equal-time point — where both drivers arrive simultaneously if they leave together — is found by comparing travel time from each end along the route, and it shifts toward the slower side. For meeting a friend, this is usually the point you actually want; for splitting a delivery territory or a survey line, distance is the honest criterion.',
      },
      {
        title: '4. Which Halfway Does This Site Calculate?',
        content:
          'The Halfway Between Two Places and Midpoint Calculator tools compute the geodesic midpoint: the exact halfway point along the shortest surface path, with the straight-line distance to each end shown so you can sanity-check it. That is the right answer for "where is the middle of these two coordinates" and a good starting point for choosing a meetup town — then check the driving time from each side, because the town nearest the geodesic midpoint is not always the town that is fairest to drive to.',
      },
    ],
  },
  'miles-to-minutes-explained': {
    slug: 'miles-to-minutes-explained',
    title: 'Miles to Minutes: Converting Distance to Travel Time by Speed',
    description:
      'Minutes = miles ÷ mph × 60. Worked table for walking, running, city, and highway speeds — and why average speed, not top speed, decides your arrival.',
    category: 'Measurement',
    readTime: '5 min read',
    publishDate: '2026-12-13',
    relatedToolSlug: 'speed-distance-time-calculator',
    relatedToolName: 'Speed, Distance & Time Calculator',
    sections: [
      {
        title: '1. The One Formula',
        content:
          'Travel time is distance divided by speed: minutes = (miles ÷ miles-per-hour) × 60. The inverse conversions use the same relationship — miles = mph × (minutes ÷ 60), and mph = miles ÷ (minutes ÷ 60). Everything else in this guide is choosing an honest speed to put into that formula. The Speed, Distance & Time Calculator and Mileage Calculator tools apply it directly; this guide explains how to pick the input.',
      },
      {
        title: '2. Minutes per Mile at Common Speeds',
        content:
          'At a 20-minute walking pace (3 mph) one mile takes 20 minutes. An easy run at 6 mph takes 10 minutes per mile; a brisk 7.5 mph run takes 8. Cycling at 15 mph takes 4 minutes per mile. In a car: 25 mph city driving is 2.4 minutes per mile, 35 mph is about 1.7, 45 mph is about 1.3, 55 mph is about 1.1, and 65 mph highway cruising is about 0.92 minutes — just under a minute per mile. Multiply by your distance: 10 miles at 35 mph is roughly 17 minutes of moving time.',
      },
      {
        title: '3. Average Speed Beats Top Speed',
        content:
          'The speed that belongs in the formula is your average over the whole trip, including stops — not the number on the speed-limit sign. A 30-mile trip that is half 65 mph highway and half 25 mph city streets does not average 45 mph: the highway half takes about 14 minutes and the city half takes 36, for 50 minutes total and a true average of 36 mph. Slow segments dominate because you spend so much more time in them. Traffic lights, fuel stops, and congestion all pull the average down further, which is why navigation apps quote times that look pessimistic next to the speed limit.',
      },
      {
        title: '4. Pace: The Runner\'s Version of the Same Math',
        content:
          'Runners and walkers usually flip the formula and think in pace — minutes per mile. Pace and speed are reciprocals: speed in mph = 60 ÷ pace in minutes per mile. A 9-minute mile is 6.67 mph; a 12-minute mile is 5 mph. Pace is the better planning unit on foot because it adds linearly: 6 miles at a 10-minute pace is 60 minutes, no division required. If you measured your route with the How Far Did I Run tool, dividing your elapsed minutes by its distance gives your true average pace including every stop.',
      },
      {
        title: '5. Straight-Line Miles Understate Driving Minutes',
        content:
          'One final trap: the miles in the formula must be road miles. A destination 10 straight-line miles away is typically 12–14 road miles (the detour factor covered in our geodesic vs driving distance guide), so converting a crow-flies distance at highway speed understates the trip twice — once on distance and once on average speed. Convert road distance at realistic average speed and the estimate lands within a few minutes of reality.',
      },
    ],
  },
  'radius-vs-drive-time': {
    slug: 'radius-vs-drive-time',
    title: 'Radius vs Drive Time: Which Service Area Should You Draw?',
    description:
      'A radius circle assumes travel is equal in every direction; a drive-time area follows the road network. When each one misleads, and how to choose.',
    category: 'Measurement',
    readTime: '5 min read',
    publishDate: '2026-12-13',
    relatedToolSlug: 'radius-circle',
    relatedToolName: 'Radius Circle',
    sections: [
      {
        title: '1. What a Radius Circle Assumes',
        content:
          'A radius draws every point within a fixed straight-line distance of a center — 5 miles in all 360 directions. It assumes the world is uniform: no river without a bridge, no mountain, no missing road, no traffic. That assumption is exactly right for some questions (radio coverage, noise buffers, "within 10 miles" legal or franchise rules, wildlife habitat) and quietly wrong for anything involving a customer in a car.',
      },
      {
        title: '2. What a Drive-Time Area Assumes',
        content:
          'A drive-time polygon (isochrone) draws every point reachable within a time budget over the road network. It stretches along highways and shrinks across rivers, rail lines, and congested grids, producing the familiar spiky blob instead of a circle. It assumes a travel mode, a departure time, and speed data — change any of them and the boundary moves. A 15-minute area at 8 a.m. on a weekday is a different shape from the same 15 minutes at noon on Sunday.',
      },
      {
        title: '3. How Big the Difference Gets',
        content:
          'In a flat grid city the two roughly agree, with the drive-time area somewhat smaller because road distance exceeds straight-line distance by a detour factor of about 1.2–1.3. Near a river with one bridge, a bay, or a mountain pass, they diverge dramatically: a home 3 straight-line miles away across the water may be a 25-minute drive, while a home 9 miles away up the interstate is 10 minutes. A radius-based delivery promise in that terrain simultaneously over-promises across the barrier and under-serves along the highway.',
      },
      {
        title: '4. Choosing Between Them',
        content:
          'Use a radius when the rule itself is written in distance ("within 25 miles"), when you need a fast first-pass screen, or when travel is genuinely direction-independent. Use drive time when the promise is written in minutes, when you are siting a store or clinic people must reach, or when barriers and highways dominate the local geography. A sound workflow is both: screen candidate sites with the Radius Circle or Map Radius tool, then validate the finalists with drive-time analysis. Note that GeoMap Suite\'s Drive Time Map draws approximate average-speed planning rings for that screening step — it does not perform road-network routing, so treat its rings as estimates to verify, not as routed isochrones.',
      },
    ],
  },
  'one-acre-visualized': {
    slug: 'one-acre-visualized',
    title: 'How Big Is One Acre? Visualizing 43,560 Square Feet',
    description:
      'One acre is 43,560 sq ft — a square about 209 feet per side, roughly three-quarters of a football field. Comparisons, conversions, and how to measure a parcel.',
    category: 'Measurement',
    readTime: '5 min read',
    publishDate: '2026-12-13',
    relatedToolSlug: 'map-area-calculator',
    relatedToolName: 'Map Area Calculator',
    sections: [
      {
        title: '1. The Definition and the Square',
        content:
          'One acre is exactly 43,560 square feet (4,046.86 square meters, 0.4047 hectares). It is also 1/640 of a square mile — a section of land in the US Public Land Survey System is one square mile and contains 640 acres, which is why rural parcels so often come in 40-, 80-, and 160-acre quarter-quarter sections. If an acre were a perfect square, each side would be the square root of 43,560, about 208.7 feet (63.6 meters). Walking its perimeter at a normal pace takes roughly three minutes.',
      },
      {
        title: '2. Everyday Comparisons',
        content:
          'An American football field including both end zones is 57,600 square feet, so one acre is about 76% of a football field — picture the field with one end zone and a slice of the other removed. A doubles tennis court is 2,808 square feet, so an acre holds about 15½ courts. A typical suburban house lot of a quarter acre is about 10,890 square feet, meaning four such lots (before roads and setbacks) make an acre. A standard parking space is roughly 9 × 18 feet; an acre could stripe around 130–150 spaces once driving aisles are included.',
      },
      {
        title: '3. Shape Changes Everything Except Area',
        content:
          'An acre does not have to be square. The historical acre was a long strip — one chain (66 feet) by one furlong (660 feet), the area a team of oxen could plow in a day — and 66 × 660 is still exactly 43,560. A 100-foot-wide lot must be 435.6 feet deep to make an acre; a 50-foot-wide lot, 871 feet deep. This is why acreage alone tells you little about usability: a square acre fits a house, barn, and garden easily, while a narrow acre along a road may be mostly frontage.',
      },
      {
        title: '4. Measuring Acres on a Map',
        content:
          'To measure a real parcel, trace its boundary on the Map Area Calculator and read the result in acres, square feet, or hectares; the Land Area Unit Converter handles conversions between them. Two cautions: map measurements inherit the accuracy of the imagery and your clicking, so treat the second decimal place as decoration, and a fence line or tree line is not a legal boundary. For a purchase, a survey — not a web map — establishes acreage. For comparing listings, screening land, or planning a garden, map measurement is more than accurate enough.',
      },
    ],
  },
  'time-zones-and-dst-explained': {
    slug: 'time-zones-and-dst-explained',
    title: 'Time Zones and Daylight Saving Time Explained',
    description:
      'Why time zones are political, not solar; how UTC offsets and IANA zone names work; and when DST starts and ends in the US.',
    category: 'Location',
    readTime: '6 min read',
    publishDate: '2026-12-13',
    relatedToolSlug: 'time-zone-finder',
    relatedToolName: 'Time Zone Finder',
    sections: [
      {
        title: '1. Solar Time vs Legal Time',
        content:
          'The sun crosses the sky at a rate of 15 degrees of longitude per hour, so in principle every town could keep its own solar time — and until railroads forced standardization in the 19th century, many did. Modern time zones are a compromise: a whole region agrees to share one clock, roughly aligned to a central meridian, so schedules are predictable. The boundaries are political, drawn by legislatures, which is why they zigzag around county and state lines instead of following meridians, and why some zones are offset by half hours (India, UTC+5:30) or even 45 minutes (Nepal, UTC+5:45).',
      },
      {
        title: '2. UTC Offsets and IANA Names',
        content:
          'Every zone is defined by its offset from Coordinated Universal Time (UTC): New York is UTC−5 in winter, London UTC+0, Tokyo UTC+9. But an offset alone is ambiguous because it changes with daylight saving and with legislation. That is why software uses IANA time zone names like America/New_York or Europe/London — identifiers for a place whose full history of offset rules is maintained in a public database. If you store or exchange times, store the instant in UTC plus the IANA name of the place it refers to; "EST" as a label cannot tell you whether daylight time was in effect.',
      },
      {
        title: '3. How Daylight Saving Time Works in the US',
        content:
          'Under current US federal law, daylight saving time begins on the second Sunday in March, when clocks spring forward one hour at 2:00 a.m. local time (2:00 becomes 3:00, and that day has 23 hours), and ends on the first Sunday in November, when clocks fall back (2:00 becomes 1:00, that day has 25 hours, and 1:30 a.m. happens twice). In 2026 those dates are March 8 and November 1. Most of Arizona and Hawaii do not observe DST at all — the Navajo Nation within Arizona does — so their offset relative to neighboring states changes twice a year.',
      },
      {
        title: '4. Finding the Zone for a Place',
        content:
          'Because boundaries are legal rather than geometric, you cannot compute a time zone from longitude alone; you look the coordinate up in a boundary dataset. That is what the Time Zone Finder does, and the US Time Zone Map and World Time Zone Map show the resulting regions. The Time Difference Calculator then applies the correct offsets — including whether DST is in effect on the specific date you ask about, which is the detail that breaks naive "add three hours" arithmetic for cross-country scheduling.',
      },
      {
        title: '5. The Two Classic Scheduling Bugs',
        content:
          'First, the spring-forward gap: a 2:30 a.m. meeting on the March transition day does not exist, and software will silently move it. Second, the fall-back repeat: 1:30 a.m. on the November transition day happens twice, an hour apart, and only an offset or UTC timestamp disambiguates it. Naming the zone (America/Chicago) rather than the abbreviation (CST/CDT) and letting a maintained tz database do the conversion avoids both.',
      },
    ],
  },
  'measure-a-running-route': {
    slug: 'measure-a-running-route',
    title: 'How to Measure a Running Route Accurately on a Map',
    description:
      'Click-point route measuring vs GPS: why straight segments understate curves, how many points to drop, and how to calibrate against a known distance.',
    category: 'Measurement',
    readTime: '5 min read',
    publishDate: '2026-12-13',
    relatedToolSlug: 'how-far-did-i-run',
    relatedToolName: 'How Far Did I Run?',
    sections: [
      {
        title: '1. Two Ways to Measure: Trace It or Record It',
        content:
          'You can measure a route before you run it by clicking points along the path on a map, or during the run with a GPS watch or phone. Tracing is free, works for planning and for reconstructing a route you forgot to record, and is what the How Far Did I Run tool does. GPS recording captures where you actually went, including detours, but adds its own errors. Neither is perfect; understanding each error tells you how much to trust the number.',
      },
      {
        title: '2. Why Clicked Routes Read Short',
        content:
          'A traced route is a chain of straight segments, and straight segments cut corners. On a curving path, each segment is a chord that is shorter than the arc you actually run, so sparse clicking systematically understates distance — by a few percent on a winding trail if you only click at obvious turns. The fix is density where the path bends: drop points every few seconds of running on curves, and click the side of the road or trail you actually use, since the inside and outside of a long bend differ measurably. On straight stretches, extra points add nothing.',
      },
      {
        title: '3. Why GPS Routes Read Long (and Sometimes Short)',
        content:
          'GPS positions jitter by several meters, and summing the distance between jittery points inflates the total — the classic reason a track workout "measures" longer than 400 meters per lap. Tree cover, tall buildings, and tunnels worsen the jitter or cause dropouts that cut corners instead. Watches smooth the track to compensate, each brand differently, which is why two runners side by side finish with different distances. Treat a single GPS reading as accurate to roughly 1–2% on open roads, worse on trails.',
      },
      {
        title: '4. Calibrating Against a Known Distance',
        content:
          'A standard running track is 400 meters per lap in lane 1; a measured road race course is certified along the shortest possible route. Run or trace one of those and compare: if your tracing method reads 3.02 miles on a certified 5K (3.107 miles), your clicking is about 3% short and you can correct future traces by that factor — or simply click more points on curves. Out-and-back routes are the easiest to verify because the turnaround point must sit at exactly half the total.',
      },
      {
        title: '5. Putting Distance to Work',
        content:
          'Once distance is trustworthy, pace is elapsed minutes divided by miles, and the Mileage Calculator applies the same tracing method to driving and cycling routes. For training, consistency beats absolute accuracy: measuring every route the same way makes week-to-week comparisons meaningful even if the true distance is off by a percent.',
      },
    ],
  },
  'how-to-print-blank-maps': {
    slug: 'how-to-print-blank-maps',
    title: 'How to Print Blank Maps for School, Work, and Planning',
    description:
      'Choosing region, orientation, and paper size; fit-to-page vs true scale; and getting crisp lines for labeling practice, classrooms, and planning.',
    category: 'GIS Data',
    readTime: '5 min read',
    publishDate: '2026-12-13',
    relatedToolSlug: 'us-map-maker',
    relatedToolName: 'US Map Maker',
    sections: [
      {
        title: '1. Start With the Job the Map Has to Do',
        content:
          'A blank (outline) map is a worksheet: students label states and capitals, a sales team shades territories, a planner sketches service areas. The job decides the region and detail — a US states outline for labeling, a counties outline for local planning, a world outline for continents and oceans. GeoMap Suite\'s blank maps library (under Maps → Blank Maps) covers countries, US states, and counties, and the US Map Maker and Color a Map tools let you shade regions before printing instead of after.',
      },
      {
        title: '2. Orientation and Paper Size',
        content:
          'Match orientation to the shape: the United States and world maps print best landscape; individual states and most countries print best portrait. US Letter (8.5 × 11 in) is the classroom default, while Legal or Tabloid (11 × 17 in) gives labeling room for detailed county maps. If the map will be photocopied, print one master at the largest size available and copy down — lines survive reduction far better than enlargement.',
      },
      {
        title: '3. Fit-to-Page vs True Scale',
        content:
          'Printer dialogs offer "fit to page" (shrink or stretch to fill the sheet) and "actual size / 100%". For a labeling worksheet, fit-to-page is what you want: the biggest map the paper allows. For anything where distance matters — measuring with a ruler against a scale bar — you must print at 100% and then verify the scale bar with a ruler, because a "fit" print silently changes every distance on the page. When in doubt, measure the printed scale bar before trusting it.',
      },
      {
        title: '4. Getting Crisp Lines',
        content:
          'Vector formats (SVG, PDF) print sharp at any size; raster formats (PNG, JPG) are sharp only up to their pixel dimensions, so export PNGs at the largest size offered if you plan a full-page print. In the print dialog, choose the highest quality setting, disable "draft" or ink-saver modes that gray out thin borders, and check the preview for clipped edges — most printers cannot print to the paper edge, so a small margin setting prevents coastal outlines from being cut off. Grayscale printing is fine for outlines; reserve color for maps you shaded deliberately.',
      },
      {
        title: '5. Classroom and Planning Tips',
        content:
          'For labeling practice, print a second copy with names as an answer key rather than labeling by hand. For territory or trip planning, print on card stock or slip the sheet into a clear sleeve so dry-erase markers make it reusable. And if students will color regions, heavier paper prevents marker bleed-through — the cheapest quality upgrade available.',
      },
    ],
  },
};
