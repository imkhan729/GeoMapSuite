import { ToolContent } from '@/types/content';

export const howFarDidIRunContent: ToolContent = {
  "slug": "how-far-did-i-run",
  "primaryKeyword": "how far did i run",
  "searchIntent": "Measure the distance of a run by clicking the route on a map, with laps and pace calculation.",
  "directAnswer": "How far did I run? Click your route on the map point by point and the tool adds up the distance in miles (and kilometers) as you go. It shows each segment, lets you multiply the route by laps or repeats, and turns your finish time into pace per mile and average speed. Segments are straight lines between the points you click, so click at every turn to trace roads and trails closely — the tool does not snap to roads or use GPS tracking.",
  "howTo": [
    {
      "title": "Find your area",
      "description": "Search for your city or address, click \"Use My Location\", or pan and zoom the map to where you ran."
    },
    {
      "title": "Click your route",
      "description": "Click the start, then click at every turn and corner along your route until the finish. Zoom in first for accuracy."
    },
    {
      "title": "Read the distance",
      "description": "Total distance in miles and kilometers updates with every point, with a per-segment breakdown below."
    },
    {
      "title": "Add laps and time",
      "description": "Enter how many times you repeated the route and your total time to get overall distance, pace per mile, and average speed."
    }
  ],
  "examples": [
    {
      "title": "Worked Example: A 1.25-Mile Loop Run Four Times",
      "scenario": "You run four laps of a neighborhood loop and want the total distance and pace for a 45-minute run.",
      "inputs": [
        {
          "label": "Plotted Loop",
          "value": "1.25 miles"
        },
        {
          "label": "Laps",
          "value": "4"
        },
        {
          "label": "Total Time",
          "value": "45:00"
        }
      ],
      "steps": [
        "Plot the loop by clicking its corners; the segments sum to 1.25 miles.",
        "Multiply by laps: 1.25 × 4 = 5.00 miles total.",
        "Pace: 45 minutes ÷ 5 miles = 9:00 per mile.",
        "Average speed: 5 miles ÷ 0.75 hours = 6.7 mph."
      ],
      "output": [
        {
          "label": "Total Distance",
          "value": "5.00 mi (8.05 km)"
        },
        {
          "label": "Pace",
          "value": "9:00 /mi (5:36 /km)"
        },
        {
          "label": "Average Speed",
          "value": "6.7 mph (10.7 km/h)"
        }
      ],
      "explanation": "Four laps of a 1.25-mile loop is a 5-mile run; at 45 minutes that is a steady 9:00-per-mile pace."
    }
  ],
  "resultExplanation": [
    {
      "heading": "Straight Segments, Not Road Snapping",
      "body": "Distance is the sum of straight-line (great-circle) segments between your clicks. On a curving road or winding trail, sparse clicks cut corners and under-measure. Clicking at every bend keeps the error small; for most street routes, points at each intersection are enough."
    },
    {
      "heading": "Pace Chart: What Your Pace Means",
      "body": "Pace is time divided by distance. A 10:00 per mile pace is 6.0 mph and finishes a 5K (3.1 miles) in about 31 minutes; 9:00 per mile is 6.7 mph and about 28 minutes for 5K; 8:00 per mile is 7.5 mph and about 25 minutes; 7:00 per mile is 8.6 mph and about 22 minutes. Enter your total time above and the tool converts it to pace per mile, pace per kilometer, and average speed for your exact distance."
    },
    {
      "heading": "Run Distance vs. Mileage vs. Multi-Stop",
      "body": "Use this page for a run, walk, or ride you trace yourself, with laps and pace. Use /tools/mileage-calculator for driving or reimbursement mileage along a route you plot, and /tools/multi-stop-route-distance when the trip has up to 25 named stops in order. For the straight-line distance between two places, use /tools/distance-between-places."
    },
    {
      "heading": "Pace Uses Your Laps Total",
      "body": "The pace and speed figures divide your entered time by the laps-multiplied distance, so enter your full workout time, not a single lap time, unless laps is set to 1."
    }
  ],
  "methodology": {
    "formulaTitle": "Haversine Segment Sum",
    "formulaDescription": "Each segment's length is the great-circle distance between consecutive clicked points on a spherical Earth model; the route total is their sum. Pace is total time divided by total distance.",
    "mathFormula": "d = 2R · asin(√(sin²(Δφ/2) + cos φ1 · cos φ2 · sin²(Δλ/2))), R = 6,371,008.8 m",
    "datum": "WGS84 (EPSG:4326) coordinates from map clicks",
    "precision": "Segment math is exact for the points clicked; practical accuracy depends on how closely your clicks follow the actual path. Corner-cutting is the main error source.",
    "limitations": [
      "No road or trail snapping: the line goes exactly where you click.",
      "Elevation gain is not measured; hilly routes feel longer than the flat map distance.",
      "GPS watches may differ slightly because they record your actual path, including weaving and detours."
    ],
    "sources": [
      {
        "name": "OpenStreetMap contributors",
        "url": "https://www.openstreetmap.org"
      }
    ]
  },
  "limitations": [
    "Straight-line segments between clicks — sparse clicks on curves under-measure.",
    "No elevation, no road snapping, no GPS recording.",
    "Route is not saved; refreshing the page clears it."
  ],
  "useCases": [
    {
      "title": "Measuring a Run Without a Watch",
      "description": "Reconstruct last night's run on the map to see how far it actually was.",
      "audience": "Runners, Walkers"
    },
    {
      "title": "Planning a Route",
      "description": "Plot a candidate loop before heading out and adjust until it hits your target mileage.",
      "audience": "Runners, Cyclists, Dog Walkers"
    },
    {
      "title": "Checking a Race Course",
      "description": "Trace a published course map to sanity-check its advertised distance.",
      "audience": "Race Participants, Coaches"
    }
  ],
  "troubleshooting": [
    {
      "question": "Why is my distance shorter than my GPS watch says?",
      "answer": "Straight segments cut corners. Add points at every turn and along curves, and remember a watch also records small detours and weaving that a plotted line skips."
    },
    {
      "question": "I clicked the wrong spot. How do I fix it?",
      "answer": "Use \"Undo Point\" to remove the last click, then click the correct spot. \"Clear Route\" removes everything."
    }
  ],
  "faqs": [
    {
      "question": "How can I measure how far I ran without GPS?",
      "answer": "Find your area on the map above, click your start point, then click at every turn along your route to the finish. The total in miles updates as you click."
    },
    {
      "question": "How accurate is clicking a route on a map?",
      "answer": "Accurate to within a percent or two if you zoom in and click at every corner. The main error is cutting curves with too few points, which always under-measures."
    },
    {
      "question": "Can I measure laps of the same loop?",
      "answer": "Yes. Plot the loop once, then enter the number of laps (fractions like 2.5 work too) and the tool multiplies the distance."
    },
    {
      "question": "How is pace calculated?",
      "answer": "Enter your total time and the tool divides it by the total distance (including laps) to give pace per mile, pace per kilometer, and average speed."
    },
    {
      "question": "Does this work for walking, cycling, or hiking?",
      "answer": "Yes — anything you can trace on the map. For driving mileage and reimbursements, the companion Mileage Calculator uses the same plotting with mileage-focused wording."
    }
  ],
  "sources": [
    {
      "name": "OpenStreetMap contributors",
      "url": "https://www.openstreetmap.org"
    }
  ],
  "contentHash": "how-far-did-i-run-v1-20261213",
  "reviewer": {
    "name": "GeoMap Suite Team",
    "role": "Editorial review",
    "profileUrl": "/editorial-policy/"
  },
  "reviewedAt": "2026-12-13"
};
