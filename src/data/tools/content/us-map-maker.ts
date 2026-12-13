import { ToolContent } from '@/types/content';

export const usMapMakerContent: ToolContent = {
  "slug": "us-map-maker",
  "primaryKeyword": "us map maker",
  "searchIntent": "Create a custom US map by coloring states into categories, with legend, title, PNG/SVG download, and shareable link.",
  "directAnswer": "Click any state to paint it with the selected category color, rename the categories and change their colors to build your legend, add a title, and download the finished map as a PNG or SVG — or copy a share link that recreates your exact map. The map covers all 50 states plus Washington, DC, and Puerto Rico, with Alaska and Hawaii as insets. Everything runs in your browser; your map lives in the share link, not on a server.",
  "howTo": [
    {
      "title": "Pick a category",
      "description": "Click \"Paint\" next to a category, or edit its label and color first. Add more categories if you need them."
    },
    {
      "title": "Color the states",
      "description": "Click states on the map to paint them. Click a state again, or use the eraser, to clear it. A keyboard-friendly state list is below the controls."
    },
    {
      "title": "Title and labels",
      "description": "Type your map title and toggle the two-letter state labels on or off."
    },
    {
      "title": "Download or share",
      "description": "Save a PNG for documents and social posts, an SVG for editing, or copy the share link to send the editable map."
    }
  ],
  "examples": [
    {
      "title": "Worked Example: Sales Territories Map",
      "scenario": "A sales manager splits the country into West, Central, and East territories for a team slide.",
      "inputs": [
        {
          "label": "Categories",
          "value": "West (green), Central (blue), East (amber)"
        },
        {
          "label": "Title",
          "value": "Sales Territories 2027"
        }
      ],
      "steps": [
        "Rename the first three categories to West, Central, and East and set their colors.",
        "Paint each state with its territory's category; the legend counts update as you go.",
        "Set the title and keep state labels on for the slide.",
        "Download the PNG at double resolution for a crisp slide image."
      ],
      "output": [
        {
          "label": "Download",
          "value": "PNG (1920 px wide) with title and legend"
        },
        {
          "label": "Share Link",
          "value": "URL encoding every state's category"
        }
      ],
      "explanation": "The legend counts double-check that every state was assigned exactly once before the map goes into the deck."
    }
  ],
  "resultExplanation": [
    {
      "heading": "What the Share Link Contains",
      "body": "The link encodes each state's category, your category labels and colors, the title, and the label toggle in the URL itself. Anyone opening it sees the same map and can keep editing; nothing is uploaded or stored on a server."
    },
    {
      "heading": "Insets Are Not to Scale",
      "body": "Alaska, Hawaii, and Puerto Rico are drawn as insets in their usual positions, smaller than true scale, so the mainland stays readable. State shapes are generalized Census Bureau outlines meant for coloring and labeling, not surveying."
    }
  ],
  "methodology": {
    "formulaTitle": "Census Boundary Geometry, Albers Composite Projection",
    "formulaDescription": "State outlines derive from US Census Bureau cartographic boundary files (via the us-atlas dataset), projected with an Albers equal-area composite and simplified for the web. PNG export renders the SVG at double size.",
    "mathFormula": "Albers equal-area conic, standard parallels 29.5° and 45.5°",
    "datum": "Generalized outlines; not a geodetic product",
    "precision": "Shapes are recognizable and topologically correct for coloring; small islands and fine coastline detail are simplified away.",
    "limitations": [
      "Alaska, Hawaii, and Puerto Rico insets are not to scale.",
      "No county-level coloring on this tool — see the county map tools for that.",
      "Share links get long with many custom categories, though they remain valid URLs."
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
    "State-level only (50 states + DC + Puerto Rico).",
    "Generalized shapes; insets not to scale.",
    "Map state is stored only in the share URL."
  ],
  "useCases": [
    {
      "title": "Territories and Regions",
      "description": "Sales territories, service regions, chapters, and districts in one clean map.",
      "audience": "Managers, Organizers"
    },
    {
      "title": "Classroom and Presentations",
      "description": "Color-coded maps for lessons, reports, and slides with a proper legend.",
      "audience": "Teachers, Students, Presenters"
    },
    {
      "title": "Election and Data Maps",
      "description": "Shade states by outcome, policy, or any category you define.",
      "audience": "Journalists, Analysts, Hobbyists"
    }
  ],
  "troubleshooting": [
    {
      "question": "I colored a state the wrong color. How do I fix it?",
      "answer": "Select the correct category and click the state again to repaint it, or switch on the eraser and click to clear it."
    },
    {
      "question": "DC and Puerto Rico are hard to click. Any tips?",
      "answer": "Use the \"State List\" panel under the controls — every state, DC, and Puerto Rico can be painted from the list, which is also the keyboard-friendly option."
    }
  ],
  "faqs": [
    {
      "question": "How do I make a custom US map with colored states?",
      "answer": "Choose a category color, click the states that belong to it, repeat for each category, add a title, then download the PNG or SVG. No account or software install is needed."
    },
    {
      "question": "Can I edit the legend labels and colors?",
      "answer": "Yes. Every category's label and color is editable, and you can add or remove categories. The legend on the map and in downloads updates automatically with counts."
    },
    {
      "question": "Does the map include Alaska, Hawaii, and DC?",
      "answer": "Yes — all 50 states plus Washington, DC, and Puerto Rico. Alaska, Hawaii, and Puerto Rico appear as insets that are not to scale."
    },
    {
      "question": "How do I share my map with someone?",
      "answer": "Click \"Copy Share Link\". The URL contains your full map; whoever opens it sees the same colors, legend, and title and can continue editing."
    },
    {
      "question": "Is the downloaded map free to use?",
      "answer": "Maps you create here can be used in documents, slides, and posts. The underlying state outlines derive from US Census Bureau public boundary data."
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
  "contentHash": "us-map-maker-v1-20261213",
  "reviewer": {
    "name": "GeoMap Suite Team",
    "role": "Editorial review",
    "profileUrl": "/editorial-policy/"
  },
  "reviewedAt": "2026-12-13"
};
