import { getBlankMapBySlug } from '@/data/maps/blank-maps-registry';
import { getAllStates } from '@/data/states/states-registry';

export interface NeighborState {
  slug: string;
  name: string;
  countyCount: number;
}

/**
 * Neighboring states for contextual internal links, derived from the
 * blank-map registry's borderingEntities (server-side only: the blank
 * registry carries SVG geometry and must not enter the client bundle).
 */
export function getNeighborStates(stateSlug: string): NeighborState[] {
  const blankMap = getBlankMapBySlug(stateSlug);
  if (!blankMap) return [];
  const statesByName = new Map(
    getAllStates().map((s) => [s.name.toLowerCase(), s])
  );
  const neighbors: NeighborState[] = [];
  const seen = new Set<string>([stateSlug]);
  for (const entity of blankMap.facts.borderingEntities ?? []) {
    const name = entity.replace(/\s*\([^)]*\)\s*$/, '').trim().toLowerCase();
    const state = statesByName.get(name);
    if (state && !seen.has(state.slug)) {
      seen.add(state.slug);
      neighbors.push({
        slug: state.slug,
        name: state.name,
        countyCount: state.countyCount,
      });
    }
  }
  return neighbors;
}
