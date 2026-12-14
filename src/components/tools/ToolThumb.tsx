import React from 'react';

/**
 * Deterministic cartographic SVG preview for tool cards.
 * Motif is chosen by slug keywords first, then tool category, so every
 * card shows a small picture of what the tool does instead of an icon.
 * Purely decorative (aria-hidden); colors come from the map data palette.
 */

const PALETTE = ['#0B5C3F', '#E8A33D', '#2E6FB7', '#C65D3B', '#7A5CA8', '#3E9B8F', '#B84A6E', '#8A7A3A'];
const LAND = '#F3EFE3';
const WATER = '#DCE9EE';
const LINE = '#9AA79B';

type Motif =
  | 'radius'
  | 'states'
  | 'elevation'
  | 'route'
  | 'quiz'
  | 'print'
  | 'pin'
  | 'coords'
  | 'area'
  | 'data'
  | 'sun'
  | 'compass';

function motifFor(slug: string, category?: string): Motif {
  const s = slug.toLowerCase();
  if (/quiz/.test(s)) return 'quiz';
  if (/radius|drive-time|isochrone|buffer|within|nearby/.test(s)) return 'radius';
  if (/elevation|altitude|profile|mountain|peak/.test(s)) return 'elevation';
  if (/distance|route|midpoint|halfway|flight|bearing|heading/.test(s)) return 'route';
  if (/area|acre|perimeter|polygon|measure-land|parcel/.test(s)) return 'area';
  if (/map-maker|color|visited|choropleth|territory|sales|state-map|county-map|zip-code-map|time-zone-map/.test(s)) return 'states';
  if (/print|blank|worksheet|outline/.test(s)) return 'print';
  if (/zip|county|state-am-i|what-state|where-am-i|city|address|place|location|pin-drop/.test(s)) return 'pin';
  if (/lat|long|coordinate|utm|mgrs|gps|mercator|grid/.test(s)) return 'coords';
  if (/kml|kmz|geojson|gpx|csv|shapefile|convert|export|import|viewer|editor|drawer|draw/.test(s)) return 'data';
  if (/sun|sunrise|sunset|daylight|shadow|solar|moon/.test(s)) return 'sun';
  switch (category) {
    case 'measurement':
      return 'route';
    case 'coordinates':
      return 'coords';
    case 'location':
      return 'pin';
    case 'cartography':
      return 'states';
    case 'data':
      return 'data';
    case 'reference':
      return 'elevation';
    case 'geographic-lines':
      return 'compass';
    default:
      return 'compass';
  }
}

function hashCode(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function MotifArt({ motif, seed }: { motif: Motif; seed: number }) {
  const c = (i: number) => PALETTE[(seed + i) % PALETTE.length];
  switch (motif) {
    case 'radius':
      return (
        <g>
          {[72, 52, 32].map((r, i) => (
            <circle key={r} cx="160" cy="90" r={r} fill={c(i)} fillOpacity={0.16 + i * 0.1} stroke={c(i)} strokeWidth="2" strokeDasharray={i === 0 ? '6 5' : undefined} />
          ))}
          <circle cx="160" cy="90" r="6" fill={c(0)} stroke="#fff" strokeWidth="2.5" />
          <circle cx="212" cy="52" r="4" fill={c(3)} />
          <circle cx="104" cy="126" r="4" fill={c(2)} />
        </g>
      );
    case 'states': {
      const cells: React.ReactNode[] = [];
      const cols = 8;
      const rows = 4;
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          if ((x === 0 && y === 3) || (x === 7 && y === 0)) continue;
          cells.push(
            <rect
              key={`${x}-${y}`}
              x={28 + x * 34 + (y % 2) * 6}
              y={22 + y * 36}
              width="30"
              height="32"
              rx="5"
              fill={c(x + y * 3)}
              fillOpacity={0.82}
              stroke="#fff"
              strokeWidth="2"
            />
          );
        }
      }
      return <g>{cells}</g>;
    }
    case 'elevation':
      return (
        <g>
          <path d="M0 150 L52 108 L92 126 L138 62 L178 96 L222 44 L266 88 L320 58 L320 180 L0 180 Z" fill={c(5)} fillOpacity="0.35" />
          <path d="M0 150 L52 108 L92 126 L138 62 L178 96 L222 44 L266 88 L320 58" fill="none" stroke={c(0)} strokeWidth="3" strokeLinejoin="round" />
          <circle cx="222" cy="44" r="5" fill={c(1)} stroke="#fff" strokeWidth="2" />
          {[46, 82, 118].map((y) => (
            <line key={y} x1="0" x2="320" y1={y} y2={y} stroke={LINE} strokeWidth="1" strokeDasharray="3 6" opacity="0.6" />
          ))}
        </g>
      );
    case 'route':
      return (
        <g>
          <path d="M44 138 C110 60 210 150 276 48" fill="none" stroke={c(2)} strokeWidth="3" strokeDasharray="8 6" strokeLinecap="round" />
          <circle cx="44" cy="138" r="8" fill={c(0)} stroke="#fff" strokeWidth="3" />
          <circle cx="276" cy="48" r="8" fill={c(3)} stroke="#fff" strokeWidth="3" />
          <circle cx="160" cy="102" r="5" fill="#fff" stroke={c(2)} strokeWidth="2.5" />
        </g>
      );
    case 'quiz':
      return (
        <g>
          {[0, 1, 2].map((y) =>
            [0, 1, 2, 3].map((x) => (
              <rect
                key={`${x}-${y}`}
                x={52 + x * 56}
                y={26 + y * 46}
                width="48"
                height="38"
                rx="7"
                fill={x === 2 && y === 1 ? c(1) : LAND}
                stroke={x === 2 && y === 1 ? c(1) : LINE}
                strokeWidth="2"
              />
            ))
          )}
          <text x="188" y="82" textAnchor="middle" fontSize="26" fontWeight="800" fill="#fff" fontFamily="Inter, system-ui, sans-serif">
            ?
          </text>
        </g>
      );
    case 'print':
      return (
        <g>
          <rect x="104" y="16" width="112" height="148" rx="6" fill="#fff" stroke={LINE} strokeWidth="2" />
          <path d="M122 52 L152 40 L182 50 L200 44 L198 92 L176 108 L146 100 L124 112 L120 76 Z" fill="none" stroke={c(0)} strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="122" x2="198" y1="130" y2="130" stroke={LINE} strokeWidth="2" />
          <line x1="122" x2="178" y1="144" y2="144" stroke={LINE} strokeWidth="2" />
        </g>
      );
    case 'pin':
      return (
        <g>
          <path d="M20 60 L96 38 L168 66 L238 42 L304 70 L300 138 L226 156 L150 132 L76 152 L24 128 Z" fill={LAND} stroke={LINE} strokeWidth="2" strokeLinejoin="round" />
          <path d="M96 38 L104 142 M168 66 L160 134 M238 42 L232 148" stroke={LINE} strokeWidth="1.5" opacity="0.7" />
          <path d="M160 118 C138 92 132 78 132 64 a28 28 0 1 1 56 0 c0 14 -6 28 -28 54 Z" fill={c(3)} stroke="#fff" strokeWidth="3" />
          <circle cx="160" cy="64" r="10" fill="#fff" />
        </g>
      );
    case 'coords':
      return (
        <g>
          {[40, 80, 120, 160, 200, 240, 280].map((x) => (
            <line key={`v${x}`} x1={x} x2={x} y1="0" y2="180" stroke={LINE} strokeWidth="1" opacity="0.55" />
          ))}
          {[36, 72, 108, 144].map((y) => (
            <line key={`h${y}`} x1="0" x2="320" y1={y} y2={y} stroke={LINE} strokeWidth="1" opacity="0.55" />
          ))}
          <circle cx="200" cy="72" r="26" fill="none" stroke={c(2)} strokeWidth="2.5" />
          <line x1="200" x2="200" y1="34" y2="110" stroke={c(2)} strokeWidth="2.5" />
          <line x1="162" x2="238" y1="72" y2="72" stroke={c(2)} strokeWidth="2.5" />
          <circle cx="200" cy="72" r="5" fill={c(3)} stroke="#fff" strokeWidth="2" />
        </g>
      );
    case 'area':
      return (
        <g>
          <path d="M70 128 L108 52 L196 34 L254 84 L226 142 L128 152 Z" fill={c(0)} fillOpacity="0.22" stroke={c(0)} strokeWidth="3" strokeLinejoin="round" />
          {[
            [70, 128],
            [108, 52],
            [196, 34],
            [254, 84],
            [226, 142],
            [128, 152],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="6" fill="#fff" stroke={c(0)} strokeWidth="3" />
          ))}
        </g>
      );
    case 'data':
      return (
        <g>
          <rect x="86" y="24" width="148" height="132" rx="10" fill="#fff" stroke={LINE} strokeWidth="2" />
          <path d="M128 62 L104 90 L128 118" fill="none" stroke={c(2)} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M192 62 L216 90 L192 118" fill="none" stroke={c(3)} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="172" x2="148" y1="58" y2="122" stroke={c(1)} strokeWidth="5" strokeLinecap="round" />
        </g>
      );
    case 'sun':
      return (
        <g>
          <path d="M40 140 A120 120 0 0 1 280 140" fill="none" stroke={c(1)} strokeWidth="3" strokeDasharray="7 6" />
          <circle cx="160" cy="52" r="20" fill={c(1)} stroke="#fff" strokeWidth="3" />
          <line x1="16" x2="304" y1="140" y2="140" stroke={c(0)} strokeWidth="3" />
          <path d="M16 140 L84 112 L140 132 L208 104 L304 140 Z" fill={c(5)} fillOpacity="0.35" />
        </g>
      );
    default:
      return (
        <g>
          {[64, 46, 28].map((r, i) => (
            <circle key={r} cx="160" cy="90" r={r} fill="none" stroke={c(i + 4)} strokeWidth="2" opacity={0.55 + i * 0.15} />
          ))}
          <path d="M160 34 L172 90 L160 146 L148 90 Z" fill={c(3)} />
          <path d="M104 90 L160 78 L216 90 L160 102 Z" fill={c(2)} opacity="0.75" />
          <circle cx="160" cy="90" r="6" fill="#fff" stroke={c(0)} strokeWidth="2.5" />
        </g>
      );
  }
}

export function ToolThumb({
  slug,
  category,
  className = '',
}: {
  slug: string;
  category?: string;
  className?: string;
}) {
  const motif = motifFor(slug, category);
  const seed = hashCode(slug);
  return (
    <svg
      viewBox="0 0 320 180"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <rect width="320" height="180" fill={WATER} />
      <rect width="320" height="180" fill={LAND} opacity="0.55" />
      <MotifArt motif={motif} seed={seed} />
    </svg>
  );
}
