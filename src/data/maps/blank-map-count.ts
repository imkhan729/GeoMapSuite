/**
 * Number of entries in BLANK_MAP_REGISTRY (blank-maps-registry.ts).
 *
 * This lives in its own tiny module so client components (Header) can
 * show the count without bundling the full blank-map registry data.
 * Server components should derive the count directly via
 * getAllBlankMaps().length instead.
 *
 * Keep in sync when adding/removing blank maps:
 * BLANK_MAP_COUNT must equal Object.keys(BLANK_MAP_REGISTRY).length.
 * (Verified 2026-12-10: 110. A unit test asserting equality is
 * recommended — see coordinator notes.)
 */
export const BLANK_MAP_COUNT = 110;
