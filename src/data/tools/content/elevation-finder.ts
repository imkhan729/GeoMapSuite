import { ToolContent } from '@/types/content';

export const elevationFinderContent: ToolContent = {
  slug: 'elevation-finder',
  primaryKeyword: 'elevation finder',
  searchIntent: 'Find ground elevation above sea level for any address, mountain peak, or coordinate point on an interactive map.',
  directAnswer: 'Find the elevation above sea level of any address, peak, or point you click on the map, in feet and meters. This is the any-place lookup; for your current GPS location use /tools/what-is-my-elevation. Values are a model-based estimate from a digital elevation model, not a survey.',
  howTo: [
    { title: 'Search or click location', description: 'Enter an address, mountain peak, or city name in the search box, or click anywhere on the interactive terrain map.' },
    { title: 'Inspect elevation readout', description: 'Read the exact ground elevation above sea level in Feet (ft) and Meters (m).' },
    { title: 'Toggle measurement units', description: 'Switch between Imperial (Feet) and Metric (Meters) units.' },
    { title: 'Note the data source', description: 'Elevation comes from the Open-Meteo elevation API, which samples digital elevation model grids derived from SRTM and Copernicus terrain data.' }
  ],
  examples: [
    {
      title: 'Worked Example 1: Mount Whitney Summit, California',
      scenario: 'A hiker verifies the summit elevation of Mount Whitney (36.5785° N, 118.2923° W).',
      inputs: [
        { label: 'Coordinates', value: '36.5785° N, 118.2923° W' },
        { label: 'DEM Source', value: 'Open-Meteo elevation API (DEM grid sample)' }
      ],
      steps: [
        'Sample the digital elevation model grid at the summit coordinates through the Open-Meteo elevation API.',
        'Read the modeled ground height above sea level: about 4,421 meters (a grid sample near a sharp summit can read lower than the surveyed peak).',
        'Convert to feet: 4,421 m * 3.28084 ft/m = 14,505 feet.'
      ],
      output: [
        { label: 'Elevation (Feet)', value: '14,505 ft' },
        { label: 'Elevation (Meters)', value: '4,421 m' },
        { label: 'Reference', value: 'Mean sea level (model estimate)' }
      ],
      explanation: 'Mount Whitney is the highest point in the contiguous United States at 14,505 feet above sea level.'
    }
  ],
  resultExplanation: [
    {
      heading: 'Elevation vs. Altitude vs. Height Above Ellipsoid',
      body: 'Elevation (orthometric height) is measured vertically above the Earth geoid (mean sea level). Altitude often refers to aircraft height above ground. Ellipsoidal height (reported by raw GPS receivers) measures distance above the mathematical WGS84 ellipsoid and can differ from mean sea level elevation by up to 100 meters depending on local gravity geoid undulations.'
    },
    {
      heading: 'Elevation Finder vs. What Is My Elevation',
      body: 'Use this page for any place other than where you are standing: a trailhead, a building site, a summit, or a point you click. Use /tools/what-is-my-elevation when the question is your own altitude right now. Both pages sample the same Open-Meteo elevation service, so identical coordinates return identical numbers.'
    },
    {
      heading: 'How Accurate Is a DEM Elevation?',
      body: 'The Open-Meteo elevation API samples digital elevation model grids derived from SRTM and Copernicus terrain data. On gentle ground the estimate is usually within a few meters; on sharp ridges, cliffs, and summits a grid cell averages the slope and can read noticeably lower than the true peak. It reports ground elevation, not roof or floor height, and it is not a substitute for a licensed survey or a flood elevation certificate.'
    }
  ],
  methodology: {
    formulaTitle: 'Open-Meteo Elevation API (DEM Grid Sampling)',
    formulaDescription: 'Coordinates are sent to the Open-Meteo elevation API, which samples digital elevation model grids derived from SRTM and Copernicus terrain data and returns modeled ground elevation in meters.',
    mathFormula: 'Elevation(lat, lon) = BilinearInterpolate(DEM_Grid, lat, lon)',
    datum: 'Mean sea level reference (DEM model)',
    precision: 'Model-based estimate; within a few meters on gentle terrain, larger error on steep slopes and summits',
    limitations: [
      'Digital Elevation Models represent bare-earth ground surface and do not include building heights or tree canopy heights.',
      'Steep cliff faces may have interpolation averaging across grid cell boundaries.'
    ],
    sources: [
      { name: 'USGS 3D Elevation Program (3DEP)', url: 'https://www.usgs.gov/3dep' },
      { name: 'Copernicus Global DEM (GLO-30)', url: 'https://spacedata.copernicus.eu' },
      { name: 'Open-Meteo Elevation API', url: 'https://open-meteo.com/en/docs/elevation-api' }
    ]
  },
  limitations: [
    'Reports bare-earth terrain elevation; does not account for artificial structures, skyscrapers, or bridges.'
  ],
  useCases: [
    {
      title: 'Flood Risk Assessment & Grading Planning',
      description: 'Check building site elevation relative to nearby river levels and base flood elevation benchmarks.',
      audience: 'Civil Engineers, Builders, Flood Plain Managers'
    },
    {
      title: 'Trail Hiking & Cycling Elevation Profiling',
      description: 'Assess mountain pass elevations, climb gradients, and summit heights for outdoor excursions.',
      audience: 'Hikers, Mountaineers, Trail Runners'
    }
  ],
  troubleshooting: [
    {
      question: 'Why does the elevation differ slightly from my smartphone GPS altimeter?',
      answer: 'Smartphone GPS altimeters measure height above the WGS84 mathematical ellipsoid, which differs from actual mean sea level by up to 30–50 meters depending on regional gravity geoid anomalies. Digital Elevation Models use true sea level datums.'
    }
  ],
  faqs: [
    {
      question: 'How do I find my current elevation?',
      answer: 'Use /tools/what-is-my-elevation for your current GPS location, or click your spot on this map. Either way the elevation above sea level is shown in feet and meters as a DEM model estimate.'
    },
    {
      question: 'What data source does the Elevation Finder use?',
      answer: 'The Open-Meteo elevation API, which samples digital elevation model grids derived from SRTM and Copernicus terrain data. The result is a model-based ground elevation estimate, not a surveyed measurement.'
    },
    {
      question: 'Why does a mountain summit read lower than its official height?',
      answer: 'A DEM grid cell averages terrain over its cell area. At a sharp summit the cell includes lower slopes around the peak, so the sampled value can be below the surveyed summit elevation.'
    }
  ],
  sources: [
    { name: 'Open-Meteo Elevation API', url: 'https://open-meteo.com/en/docs/elevation-api' },
    { name: 'NASA Shuttle Radar Topography Mission (SRTM)', url: 'https://www.earthdata.nasa.gov/' }
  ],
  reviewer: {
    name: 'GeoMap Suite Team',
    role: 'Editorial review',
    profileUrl: '/editorial-policy/',
  },
  reviewedAt: '2026-09-17',
  contentHash: 'elevation-v2-20260917'
};
