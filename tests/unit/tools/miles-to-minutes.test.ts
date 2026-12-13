import { describe, it, expect } from 'vitest';
import {
  FEATURED_DISTANCES,
  PACE_PRESETS,
  buildReferenceRows,
  formatClock,
  formatMinutes,
  formatPace,
  minutesFromMph,
  minutesFromPace,
  mphToPace,
  paceToMph,
  parsePaceInput,
} from '@/lib/tools/miles-to-minutes';

describe('miles-to-minutes math', () => {
  it('applies minutes = miles / mph * 60', () => {
    expect(minutesFromMph(10, 55)).toBeCloseTo(10.909, 3);
    expect(minutesFromMph(60, 60)).toBe(60);
    expect(minutesFromMph(1, 3)).toBe(20);
  });

  it('applies minutes = miles * pace', () => {
    expect(minutesFromPace(10, 9)).toBe(90);
    expect(minutesFromPace(26.2, 10)).toBeCloseTo(262, 10);
  });

  it('converts pace and speed as reciprocals', () => {
    expect(paceToMph(10)).toBe(6);
    expect(mphToPace(6)).toBe(10);
    expect(paceToMph(mphToPace(55)!)).toBeCloseTo(55, 10);
  });

  it('rejects non-positive and non-finite inputs', () => {
    expect(minutesFromMph(0, 55)).toBeNull();
    expect(minutesFromMph(10, 0)).toBeNull();
    expect(minutesFromPace(-1, 9)).toBeNull();
    expect(paceToMph(Number.NaN)).toBeNull();
    expect(mphToPace(Number.POSITIVE_INFINITY)).toBeNull();
  });

  it('parses pace input as mm:ss or decimal', () => {
    expect(parsePaceInput('9:30')).toBe(9.5);
    expect(parsePaceInput('9.5')).toBe(9.5);
    expect(parsePaceInput(' 12:00 ')).toBe(12);
    expect(parsePaceInput('9:75')).toBeNull();
    expect(parsePaceInput('')).toBeNull();
    expect(parsePaceInput('fast')).toBeNull();
    expect(parsePaceInput('0')).toBeNull();
  });

  it('formats durations and paces', () => {
    expect(formatMinutes(90)).toBe('1 h 30 min');
    expect(formatMinutes(45)).toBe('45 min');
    expect(formatMinutes(10.909)).toBe('10 min 55 s');
    expect(formatMinutes(null)).toBe('—');
    expect(formatClock(90)).toBe('1:30:00');
    expect(formatClock(45)).toBe('45:00');
    expect(formatPace(9.5)).toBe('9:30 /mi');
    expect(formatPace(null)).toBe('—');
  });

  it('reference table answers 10 miles at common paces/speeds', () => {
    const rows = buildReferenceRows([...FEATURED_DISTANCES]);
    expect(rows).toHaveLength(PACE_PRESETS.length);
    const tenMileIndex = FEATURED_DISTANCES.indexOf(10);
    const byLabel = new Map(rows.map((r) => [r.label, r.minutes[tenMileIndex]]));
    expect(byLabel.get('Running 9:00 /mi')).toBe(90);
    expect(byLabel.get('Running 10:00 /mi')).toBe(100);
    expect(byLabel.get('Walking 20:00 /mi (3 mph)')).toBe(200);
    expect(byLabel.get('Driving 55 mph')).toBeCloseTo(10.909, 3);
    expect(byLabel.get('Driving 25 mph (city)')).toBe(24);
    for (const row of rows) {
      expect(row.minutes).toHaveLength(FEATURED_DISTANCES.length);
      expect(row.minutes.every((m) => m !== null && m > 0)).toBe(true);
    }
  });
});
