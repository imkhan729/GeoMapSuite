import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  trackToolStart,
  trackToolSuccess,
  trackToolError,
  trackLocationPermissionResult,
  trackQuizComplete,
  trackRelatedGuideClick,
  trackCalculatorModeSelect,
} from '@/lib/analytics';

describe('blueprint analytics events', () => {
  const gtag = vi.fn();

  beforeEach(() => {
    gtag.mockClear();
    window.gtag = gtag as unknown as Window['gtag'];
  });

  it('fires each event with slug/enum params only', () => {
    trackToolStart('zip-code-map');
    trackToolSuccess('how-far-did-i-run', 'route');
    trackToolError('elevation-finder', 'geolocation_denied');
    trackLocationPermissionResult('what-is-my-elevation', 'denied');
    trackQuizComplete('states-quiz', '75-89');
    trackRelatedGuideClick('radius-circle', 'radius-vs-drive-time');
    trackCalculatorModeSelect('mileage-calculator', 'driving');

    expect(gtag.mock.calls).toEqual([
      ['event', 'tool_start', { tool_slug: 'zip-code-map' }],
      ['event', 'tool_success', { tool_slug: 'how-far-did-i-run', result_type: 'route' }],
      ['event', 'tool_error', { tool_slug: 'elevation-finder', error_type: 'geolocation_denied' }],
      [
        'event',
        'location_permission_result',
        { tool_slug: 'what-is-my-elevation', permission_result: 'denied' },
      ],
      ['event', 'quiz_complete', { quiz_slug: 'states-quiz', score_band: '75-89' }],
      [
        'event',
        'related_guide_click',
        { tool_slug: 'radius-circle', guide_slug: 'radius-vs-drive-time' },
      ],
      [
        'event',
        'calculator_mode_select',
        { tool_slug: 'mileage-calculator', calculator_mode: 'driving' },
      ],
    ]);
  });

  it('never forwards non-slug values (addresses, coords, ZIPs with spaces)', () => {
    trackToolStart('123 Main St, Austin TX');
    trackRelatedGuideClick('zip-code-map', '90210 Beverly Hills');
    trackCalculatorModeSelect('mileage-calculator', '30.2672,-97.7431');

    for (const call of gtag.mock.calls) {
      const params = call[2] as Record<string, string>;
      for (const value of Object.values(params)) {
        expect(value).not.toMatch(/[\s,.]/);
      }
    }
    expect(gtag.mock.calls[0][2]).toEqual({ tool_slug: 'invalid' });
  });

  it('is a no-op when gtag has not loaded (consent not granted)', () => {
    window.gtag = undefined;
    expect(() => trackToolStart('zip-code-map')).not.toThrow();
  });
});
