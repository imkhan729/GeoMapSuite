import { describe, expect, it } from 'vitest';
import {
  ADSTERRA_UNITS,
  POPUNDER_CAP_MS,
  bannerSrcDoc,
  isPopunderEligiblePath,
  responsiveBannerUnit,
  shouldInjectPopunder,
} from '@/lib/adsterra';

describe('adsterra config', () => {
  it('uses the verified unit keys', () => {
    expect(ADSTERRA_UNITS.banner300x250.key).toBe('a48466c8577054697a5cb09b02007980');
    expect(ADSTERRA_UNITS.banner320x50.key).toBe('b238e6b51c9517843a81b8682c3bbfde');
    expect(ADSTERRA_UNITS.banner728x90.key).toBe('92585535197db4abb77e02a2909a59ef');
    expect(ADSTERRA_UNITS.native.containerId).toBe('container-6530ad5b840f62e9354edd98c3d2e283');
    expect(ADSTERRA_UNITS.popunder.scriptUrl).toContain('ee184a18e680e7fdab4b02b40548a701');
  });

  it('banner srcdoc isolates atOptions with the issued tag', () => {
    const doc = bannerSrcDoc(ADSTERRA_UNITS.banner300x250);
    expect(doc).toContain("atOptions = {'key':'a48466c8577054697a5cb09b02007980','format':'iframe','height':250,'width':300,'params':{}}");
    expect(doc).toContain(ADSTERRA_UNITS.banner300x250.scriptUrl);
  });

  it('responsive banner switches at 768px', () => {
    expect(responsiveBannerUnit(767).width).toBe(320);
    expect(responsiveBannerUnit(768).width).toBe(728);
  });
});

describe('popunder guardrails', () => {
  it('only article pages are eligible', () => {
    expect(isPopunderEligiblePath('/blog/some-post/')).toBe(true);
    expect(isPopunderEligiblePath('/learn/kml-files/')).toBe(true);
    expect(isPopunderEligiblePath('/guides/distance/')).toBe(true);
    expect(isPopunderEligiblePath('/blog/')).toBe(false);
    expect(isPopunderEligiblePath('/tools/map-radius/')).toBe(false);
    expect(isPopunderEligiblePath('/maps/blank/world/')).toBe(false);
    expect(isPopunderEligiblePath('/')).toBe(false);
    expect(isPopunderEligiblePath('/states/texas/')).toBe(false);
    expect(isPopunderEligiblePath('/glossary/geodesic/')).toBe(false);
  });

  it('caps at one injection per 24 hours', () => {
    const now = 1_800_000_000_000;
    expect(shouldInjectPopunder('/blog/x/', null, now)).toBe(true);
    expect(shouldInjectPopunder('/blog/x/', now - POPUNDER_CAP_MS + 1, now)).toBe(false);
    expect(shouldInjectPopunder('/blog/x/', now - POPUNDER_CAP_MS, now)).toBe(true);
    expect(shouldInjectPopunder('/tools/x/', null, now)).toBe(false);
  });
});
