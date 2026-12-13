import { ToolContent } from '@/types/content';

export const mileageCalculatorContent: ToolContent = {
  "slug": "mileage-calculator",
  "primaryKeyword": "mileage calculator",
  "searchIntent": "Calculate mileage by plotting a route on a map, with repeats and average speed.",
  "directAnswer": "Measure mileage between points: plot any route on the map by clicking point to point and the mileage calculator totals the distance in miles (with kilometers alongside), breaks it down by segment, and multiplies it by trips or repeats when you need a round-trip or weekly figure. Enter your travel time to get average speed. Segments are straight lines between your clicks, so click at every turn to follow the road closely — the tool measures the path you draw rather than routing for you.",
  "howTo": [
    {
      "title": "Find the area",
      "description": "Search for a city or address, click \"Use My Location\", or pan and zoom the map to your route."
    },
    {
      "title": "Plot the route",
      "description": "Click the start, then click at every turn and intersection until the destination. Zoom in for accuracy."
    },
    {
      "title": "Read the mileage",
      "description": "Total miles and kilometers update with every point, with a segment-by-segment breakdown."
    },
    {
      "title": "Multiply trips and add time",
      "description": "Enter repeats for round trips or repeated journeys, and travel time for average speed."
    }
  ],
  "examples": [
    {
      "title": "Worked Example: Round-Trip Delivery Mileage",
      "scenario": "A delivery run plots at 12.40 miles one way and takes 30 minutes; you need the round-trip mileage and average speed.",
      "inputs": [
        {
          "label": "One-Way Route",
          "value": "12.40 miles"
        },
        {
          "label": "Repeats (round trip)",
          "value": "2"
        },
        {
          "label": "One-Way Time",
          "value": "30 minutes"
        }
      ],
      "steps": [
        "Plot the one-way route; segments sum to 12.40 miles.",
        "Round trip: 12.40 × 2 = 24.80 miles.",
        "Average speed one way: 12.40 miles ÷ 0.5 hours = 24.8 mph."
      ],
      "output": [
        {
          "label": "Round-Trip Mileage",
          "value": "24.80 mi (39.91 km)"
        },
        {
          "label": "Average Speed",
          "value": "24.8 mph (39.9 km/h)"
        }
      ],
      "explanation": "Doubling the plotted one-way route gives round-trip mileage for logs or reimbursement estimates; keep your odometer readings as the record of truth for official claims."
    }
  ],
  "resultExplanation": [
    {
      "heading": "Drawn Path vs. Routed Path",
      "body": "This calculator measures the exact line you draw, using straight segments between clicks. That makes it flexible for trails, fields, and off-road paths, but for driving you must click at every turn or the line will cut corners and understate mileage."
    },
    {
      "heading": "Mileage Calculator vs. Multi-Stop vs. Distance Tools",
      "body": "Use this page to measure the miles of one route you trace, including repeats for round trips. Use /tools/multi-stop-route-distance for an itinerary of up to 25 stops where the order and per-leg totals matter. Use /tools/how-far-did-i-run for a run with laps and pace, and /tools/distance-between-places for straight-line distance between two places rather than a traveled route."
    },
    {
      "heading": "Estimates, Not Odometer Records",
      "body": "Plotted mileage is an estimate. For tax, employer, or insurance mileage claims, contemporaneous odometer logs are the standard evidence; use this tool to plan, sanity-check, or reconstruct a route."
    }
  ],
  "methodology": {
    "formulaTitle": "Haversine Segment Sum",
    "formulaDescription": "Each segment is the great-circle distance between consecutive clicked points; mileage is their sum, optionally multiplied by repeats. Average speed is distance divided by entered time.",
    "mathFormula": "d = 2R · asin(√(sin²(Δφ/2) + cos φ1 · cos φ2 · sin²(Δλ/2))), R = 6,371,008.8 m",
    "datum": "WGS84 (EPSG:4326) coordinates from map clicks",
    "precision": "Exact for the points clicked; practical accuracy depends on click placement along the real path.",
    "limitations": [
      "No turn-by-turn routing or road snapping.",
      "Corner-cutting with sparse clicks understates distance.",
      "Not a substitute for odometer records in official mileage claims."
    ],
    "sources": [
      {
        "name": "OpenStreetMap contributors",
        "url": "https://www.openstreetmap.org"
      },
      {
        "name": "IRS Standard Mileage Rates",
        "url": "https://www.irs.gov/tax-professionals/standard-mileage-rates"
      }
    ]
  },
  "limitations": [
    "Straight-line segments between clicks; click at every turn.",
    "No routing, traffic, or elevation.",
    "Route is not saved between visits."
  ],
  "useCases": [
    {
      "title": "Trip and Commute Mileage",
      "description": "Measure a commute or regular trip once, then multiply by days for weekly or monthly mileage.",
      "audience": "Commuters, Remote Workers"
    },
    {
      "title": "Delivery and Service Routes",
      "description": "Estimate route mileage for planning fuel, time, and pricing.",
      "audience": "Drivers, Small Business Owners"
    },
    {
      "title": "Reimbursement Sanity Check",
      "description": "Reconstruct a past trip on the map to check it against a mileage log.",
      "audience": "Employees, Contractors"
    }
  ],
  "troubleshooting": [
    {
      "question": "Why is the mileage less than my car's trip meter?",
      "answer": "Straight segments cut corners and skip lane changes, detours, and parking-lot driving. Add points at every turn and along curves to close the gap."
    },
    {
      "question": "Can I calculate a round trip?",
      "answer": "Yes. Plot one way and set repeats to 2, or plot the full round trip as one route if the return path differs."
    }
  ],
  "faqs": [
    {
      "question": "How do I calculate mileage for a route?",
      "answer": "Search for your area, then click along the route point by point. The calculator totals the miles as you click and can multiply by repeats for round trips."
    },
    {
      "question": "Can this calculate mileage between two addresses?",
      "answer": "You plot the path yourself, which works for any route including trails and off-road paths. For a quick straight-line distance between two places, use our Distance Between Places tool instead."
    },
    {
      "question": "Is plotted mileage valid for tax or expense claims?",
      "answer": "Treat it as an estimate. Tax and employer claims normally require a contemporaneous log with odometer readings; this tool helps you plan and verify, not replace that record."
    },
    {
      "question": "How do I get average speed?",
      "answer": "Enter your travel time in hours, minutes, and seconds; the tool divides total distance (including repeats) by that time."
    },
    {
      "question": "Does it work in kilometers?",
      "answer": "Yes, kilometers are shown next to every mile figure, and pace/speed include km/h."
    }
  ],
  "sources": [
    {
      "name": "OpenStreetMap contributors",
      "url": "https://www.openstreetmap.org"
    },
    {
      "name": "IRS Standard Mileage Rates",
      "url": "https://www.irs.gov/tax-professionals/standard-mileage-rates"
    }
  ],
  "contentHash": "mileage-calculator-v1-20261213",
  "reviewer": {
    "name": "GeoMap Suite Team",
    "role": "Editorial review",
    "profileUrl": "/editorial-policy/"
  },
  "reviewedAt": "2026-12-13"
};
