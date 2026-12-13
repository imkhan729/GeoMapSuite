import { ToolContent } from '@/types/content';

export const visitedStatesMapContent: ToolContent = {
  "slug": "visited-states-map",
  "primaryKeyword": "visited states map",
  "searchIntent": "Mark the US states you have visited on a map, see your count and percentage, and download or share it.",
  "directAnswer": "Click every state you have visited and the map keeps count — \"23 of 50 states visited, 46%\" — with separate colors for states you want to visit and states not visited yet. Download your map as a PNG or SVG for social posts, or copy a share link that recreates it exactly. Washington, DC, and Puerto Rico can be colored too; the headline count is the 50 states only. Everything runs in your browser with no account and no upload.",
  "howTo": [
    {
      "title": "Mark visited states",
      "description": "With \"Visited\" selected, click each state you have been to. Click again to unmark."
    },
    {
      "title": "Add your wishlist",
      "description": "Switch to \"Want to Visit\" and paint your bucket-list states a different color."
    },
    {
      "title": "Check your count",
      "description": "The counter shows how many of the 50 states you have visited and your percentage."
    },
    {
      "title": "Download or share",
      "description": "Save the PNG for posting, or copy the share link so friends can see — and compare — your map."
    }
  ],
  "examples": [
    {
      "title": "Worked Example: 23 States and Counting",
      "scenario": "A road-tripper marks the 23 states visited so far, plus 5 wishlist states.",
      "inputs": [
        {
          "label": "Visited",
          "value": "23 states"
        },
        {
          "label": "Want to Visit",
          "value": "5 states"
        }
      ],
      "steps": [
        "Paint the 23 visited states green; the counter reads 23 of 50.",
        "Percentage: 23 ÷ 50 = 46% of the United States.",
        "Paint the 5 wishlist states amber and download the PNG to share."
      ],
      "output": [
        {
          "label": "Count",
          "value": "23 of 50 states visited"
        },
        {
          "label": "Percentage",
          "value": "46%"
        }
      ],
      "explanation": "The wishlist color turns the map into a trip-planning tool, not just a record."
    }
  ],
  "resultExplanation": [
    {
      "heading": "What Counts as \"Visited\" Is Up to You",
      "body": "There is no official rule. Some travelers count only states where they slept overnight; others count any state they set foot in, including airport layovers. Pick your rule and apply it consistently — the map simply records your calls."
    },
    {
      "heading": "DC and Puerto Rico",
      "body": "Both can be colored and appear in the legend counts, but the headline \"X of 50\" and percentage count the 50 states only, so the score stays comparable with everyone else's."
    }
  ],
  "methodology": {
    "formulaTitle": "Census Boundary Geometry, Albers Composite Projection",
    "formulaDescription": "State outlines derive from US Census Bureau cartographic boundary files (via the us-atlas dataset), projected with an Albers equal-area composite and simplified for the web. The visited percentage is visited states divided by 50.",
    "mathFormula": "Percent visited = (visited states ÷ 50) × 100",
    "datum": "Generalized outlines; not a geodetic product",
    "precision": "Shapes are recognizable and topologically correct for coloring; Alaska, Hawaii, and Puerto Rico insets are not to scale.",
    "limitations": [
      "Your visited rule (overnight vs. pass-through) is self-defined.",
      "Map state lives only in the share URL; bookmark it to keep your map.",
      "Insets are not to scale."
    ],
    "sources": [
      {
        "name": "US Census Bureau Cartographic Boundary Files",
        "url": "https://www.census.gov/geographies/mapping-files/time-series/geo/cartographic-boundary.html"
      },
      {
        "name": "us-atlas (ISC)",
        "url": "https://github.com/topojson/us-atlas"
      }
    ]
  },
  "limitations": [
    "Self-reported visits; no verification.",
    "50-state count excludes DC and Puerto Rico by design.",
    "Keep your share link to preserve the map."
  ],
  "useCases": [
    {
      "title": "Travel Tracking",
      "description": "Keep a running visual record of states visited and states remaining.",
      "audience": "Travelers, Road-Trippers, RVers"
    },
    {
      "title": "Social Sharing",
      "description": "Post your map and compare counts with friends and family.",
      "audience": "Social Media Users"
    },
    {
      "title": "Trip Planning",
      "description": "Mark wishlist states to plan the next route through unvisited territory.",
      "audience": "Planners, Bucket-List Travelers"
    }
  ],
  "troubleshooting": [
    {
      "question": "I marked a state by mistake. How do I undo it?",
      "answer": "Click the state again with the same category selected to unmark it, or turn on the eraser and click it."
    },
    {
      "question": "How do I save my map for later?",
      "answer": "Click \"Copy Share Link\" and bookmark or save that URL. Opening it restores your exact map; there is no account storage."
    }
  ],
  "faqs": [
    {
      "question": "How do I make a map of states I have visited?",
      "answer": "Click each state you have been to and it fills in green while the counter tracks your total out of 50. Download the PNG or copy the share link when you are done."
    },
    {
      "question": "Does a layover or driving through count as visited?",
      "answer": "That is your call — there is no official standard. Many people count any state they have physically been in; others require an overnight stay. The map records whichever rule you choose."
    },
    {
      "question": "Are DC and Puerto Rico included?",
      "answer": "Yes, both can be colored. The headline count and percentage are out of the 50 states so scores stay comparable."
    },
    {
      "question": "Can I change the colors or labels?",
      "answer": "Yes. Click the color swatch or edit the label text for Visited, Want to Visit, and Not Visited Yet, and the legend updates everywhere including downloads."
    },
    {
      "question": "How do I share my visited states map?",
      "answer": "Download the PNG to post as an image, or copy the share link — anyone opening it sees your exact map and can make their own from it."
    }
  ],
  "sources": [
    {
      "name": "US Census Bureau Cartographic Boundary Files",
      "url": "https://www.census.gov/geographies/mapping-files/time-series/geo/cartographic-boundary.html"
    },
    {
      "name": "us-atlas (ISC)",
      "url": "https://github.com/topojson/us-atlas"
    }
  ],
  "contentHash": "visited-states-map-v1-20261213",
  "reviewer": {
    "name": "GeoMap Suite Team",
    "role": "Editorial review",
    "profileUrl": "/editorial-policy/"
  },
  "reviewedAt": "2026-12-13"
};
