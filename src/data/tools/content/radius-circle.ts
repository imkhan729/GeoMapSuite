import { ToolContent } from '@/types/content';

export const radiusCircleContent: ToolContent = {
  "slug": "radius-circle",
  "primaryKeyword": "radius circle calculator",
  "searchIntent": "Draw a pure-geometry radius circle around a point and get its area, circumference, and diameter, with GeoJSON/KML export.",
  "directAnswer": "Pick a center by address, coordinates, GPS, or a map click, enter a radius in miles, kilometers, feet, or meters, and the tool draws the exact ground-distance circle and reports its area in square miles and acres first (then km² and hectares), plus circumference and diameter. You can download the circle as GeoJSON or KML for Google Earth and GIS software. This is the pure-geometry companion to the Map Radius Tool: one center, one radius, exact numbers.",
  "howTo": [
    {
      "title": "Set the center",
      "description": "Search an address, click \"Use my current location\", enter latitude/longitude, or click anywhere on the map. Drag the pin to fine-tune."
    },
    {
      "title": "Enter the radius",
      "description": "Type a radius and choose miles, kilometers, feet, or meters — or tap a preset such as 1 mi, 5 mi, or 25 mi."
    },
    {
      "title": "Read area and circumference",
      "description": "Area in square miles and acres, circumference, and diameter update instantly."
    },
    {
      "title": "Download the circle",
      "description": "Export GeoJSON for GIS/web maps or KML for Google Earth."
    }
  ],
  "examples": [
    {
      "title": "Worked Example 1: A 5-Mile Radius Circle",
      "scenario": "How much land does a 5-mile radius circle cover?",
      "inputs": [
        {
          "label": "Radius",
          "value": "5 miles"
        }
      ],
      "steps": [
        "Area = π × r² = π × 25 = 78.54 square miles.",
        "Acres: 78.54 × 640 = 50,265 acres.",
        "Circumference = 2 × π × 5 = 31.42 miles.",
        "Diameter = 10 miles."
      ],
      "output": [
        {
          "label": "Area",
          "value": "78.54 sq mi (50,265 acres / 203.42 km²)"
        },
        {
          "label": "Circumference",
          "value": "31.42 mi (50.56 km)"
        },
        {
          "label": "Diameter",
          "value": "10.00 mi"
        }
      ],
      "explanation": "A 5-mile radius reaches 10 miles across and covers about 78.5 square miles — far more land than the small-sounding radius suggests, because area grows with the square of the radius."
    },
    {
      "title": "Worked Example 2: A 1-Mile Radius Circle",
      "scenario": "A common reference size for walking-distance and service-area questions.",
      "inputs": [
        {
          "label": "Radius",
          "value": "1 mile"
        }
      ],
      "steps": [
        "Area = π × 1² = 3.14 square miles.",
        "Acres: 3.1416 × 640 = 2,011 acres.",
        "Circumference = 2π = 6.28 miles."
      ],
      "output": [
        {
          "label": "Area",
          "value": "3.14 sq mi (2,011 acres / 8.14 km²)"
        },
        {
          "label": "Circumference",
          "value": "6.28 mi (10.11 km)"
        }
      ],
      "explanation": "Even a 1-mile radius encloses over two thousand acres."
    }
  ],
  "resultExplanation": [
    {
      "heading": "Radius Circle vs. Map Radius Tool",
      "body": "Both draw true ground-distance circles. This Radius Circle Calculator is the geometry version: one center, one radius, area in acres and square miles, circumference, diameter, and file export. /tools/map-radius is the address-first version with presets up to 150 miles. To list what falls inside the circle, use /tools/find-cities-in-radius for cities or /tools/find-zip-codes-in-radius for ZIP codes."
    },
    {
      "heading": "Why the Circle Can Look Oval",
      "body": "The drawn shape is a true geodesic circle on the Earth. Web maps use the Mercator projection, which stretches areas at high latitudes, so a correct circle can look slightly oval on screen near the poles. The reported area and circumference are computed on the sphere, not from screen pixels."
    }
  ],
  "methodology": {
    "formulaTitle": "Spherical-Cap Circle Geometry",
    "formulaDescription": "Area and circumference use spherical-cap formulas on a mean-radius Earth, which reduce to πr² and 2πr for everyday radii and stay correct for very large ones. The drawn polygon is a 96-vertex WGS84 geodesic circle.",
    "mathFormula": "A = 2πR²(1 − cos(r/R)), C = 2πR·sin(r/R), R = 6,371,008.8 m",
    "datum": "WGS84 (EPSG:4326) center coordinates",
    "precision": "For radii under a few hundred miles the spherical formulas match flat πr² within 0.1%; practical accuracy is limited by how precisely the center is placed.",
    "limitations": [
      "Straight-line ground distance only — roads, rivers, and borders inside the circle are ignored.",
      "Area is surface area on the ellipsoid model, not slope-adjusted terrain area.",
      "Exported polygon approximates the circle with 96 vertices."
    ],
    "sources": [
      {
        "name": "OpenStreetMap contributors",
        "url": "https://www.openstreetmap.org"
      }
    ]
  },
  "limitations": [
    "Geometric circle only; for drive-time or delivery planning use radius/drive-time tools that model travel.",
    "Center placement precision drives real-world accuracy.",
    "96-vertex polygon export, not a true curve, in GeoJSON/KML."
  ],
  "useCases": [
    {
      "title": "Coverage and Service Areas",
      "description": "Size a broadcast, delivery, or response circle and export it for planning documents.",
      "audience": "Planners, Small Business Owners"
    },
    {
      "title": "Land and Acreage Estimates",
      "description": "Convert a radius into acres or square miles for parcels, buffers, and setback zones.",
      "audience": "Landowners, Farmers, Surveyors"
    },
    {
      "title": "GIS and Google Earth Workflows",
      "description": "Generate a clean circle polygon as GeoJSON or KML without opening desktop GIS.",
      "audience": "GIS Users, Researchers"
    }
  ],
  "troubleshooting": [
    {
      "question": "Why does my circle look stretched on the map?",
      "answer": "Mercator projection distortion at high latitudes. The underlying circle and its area/circumference numbers are computed on the sphere and remain correct."
    },
    {
      "question": "The address search found the wrong place. What now?",
      "answer": "Add the state or country to the search, click the correct spot on the map, or enter latitude/longitude directly."
    }
  ],
  "faqs": [
    {
      "question": "How many acres are in a 1-mile radius circle?",
      "answer": "π × 1² = 3.1416 square miles, which is 2,011 acres (8.14 km²). The circumference is 6.28 miles."
    },
    {
      "question": "How many square miles is a 5-mile radius?",
      "answer": "π × 25 = 78.54 square miles (50,265 acres), with a circumference of 31.42 miles and a diameter of 10 miles."
    },
    {
      "question": "What is the difference between this and the Map Radius Tool?",
      "answer": "This tool is pure geometry: one center, one radius, exact area and circumference, GeoJSON/KML export. The Map Radius Tool adds multi-ring, address-first workflows and sharing. Both draw true ground-distance circles."
    },
    {
      "question": "Can I draw a radius circle in feet or meters?",
      "answer": "Yes — switch the unit selector to feet or meters for small circles such as setbacks, sprinkler coverage, or construction buffers."
    },
    {
      "question": "Can I open the circle in Google Earth?",
      "answer": "Yes. Download the KML file and open it in Google Earth; GeoJSON works in QGIS, ArcGIS, and web mapping libraries."
    }
  ],
  "sources": [
    {
      "name": "OpenStreetMap contributors",
      "url": "https://www.openstreetmap.org"
    }
  ],
  "contentHash": "radius-circle-v1-20261213",
  "reviewer": {
    "name": "GeoMap Suite Team",
    "role": "Editorial review",
    "profileUrl": "/editorial-policy/"
  },
  "reviewedAt": "2026-12-13"
};
