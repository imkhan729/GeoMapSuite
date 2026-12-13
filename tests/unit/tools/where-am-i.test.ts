import { describe, it, expect } from 'vitest';
import {
  buildDashboardFields,
  formatCoords,
  isValidLatLng,
  localTimeInZone,
  parseLatLngInput,
} from '@/lib/tools/where-am-i';

describe('where-am-i helpers', () => {
  it('validates and parses coordinates', () => {
    expect(isValidLatLng(30.2672, -97.7431)).toBe(true);
    expect(isValidLatLng(91, 0)).toBe(false);
    expect(isValidLatLng(0, -181)).toBe(false);
    expect(parseLatLngInput('30.2672, -97.7431')).toEqual({ lat: 30.2672, lng: -97.7431 });
    expect(parseLatLngInput('30.2672 -97.7431')).toEqual({ lat: 30.2672, lng: -97.7431 });
    expect(parseLatLngInput('Austin')).toBeNull();
    expect(parseLatLngInput('999, 999')).toBeNull();
    expect(parseLatLngInput('')).toBeNull();
  });

  it('formats coordinates with hemispheres', () => {
    expect(formatCoords(30.2672, -97.7431)).toBe('30.26720° N, 97.74310° W');
    expect(formatCoords(-33.8688, 151.2093)).toBe('33.86880° S, 151.20930° E');
  });

  it('formats local time in a zone and rejects bad zones', () => {
    const noonUtc = new Date('2026-12-13T12:00:00Z');
    expect(localTimeInZone('America/Chicago', noonUtc)).toContain('6:00 AM');
    expect(localTimeInZone('Not/AZone', noonUtc)).toBeNull();
  });

  it('builds a full dashboard and labels missing fields honestly', () => {
    const fields = buildDashboardFields({
      lat: 30.2672,
      lng: -97.7431,
      place: {
        displayName: 'Austin, Travis County, Texas, 78701, United States',
        city: 'Austin',
        county: 'Travis County',
        state: 'Texas',
        postcode: '78701',
        country: 'United States',
        countryEn: 'United States',
        countryCode: 'US',
      },
      timeZone: 'America/Chicago',
      elevationFeet: 512.3,
      elevationMeters: 156.1,
      now: new Date('2026-12-13T12:00:00Z'),
    });
    const byLabel = new Map(fields.map((f) => [f.label, f.value]));
    expect(byLabel.get('City / locality')).toBe('Austin');
    expect(byLabel.get('State / region')).toBe('Texas');
    expect(byLabel.get('County / district')).toBe('Travis County');
    expect(byLabel.get('ZIP / postal code')).toBe('78701');
    expect(byLabel.get('Country')).toBe('United States');
    expect(byLabel.get('Time zone')).toContain('America/Chicago');
    expect(byLabel.get('Elevation')).toBe('512 ft (156 m)');
    expect(byLabel.get('Coordinates')).toContain('30.26720° N');

    const ocean = buildDashboardFields({
      lat: 0,
      lng: -150,
      place: null,
      timeZone: null,
      elevationFeet: null,
      elevationMeters: null,
    });
    for (const field of ocean.slice(0, 7)) {
      expect(field.value).toBe('Not available for this point');
    }
  });
});
