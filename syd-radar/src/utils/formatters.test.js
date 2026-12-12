import { describe, it, expect } from 'vitest';
import {
  toSplitFlapAscii,
  formatFlightNum,
  formatCity,
  formatBeerName,
  formatVenue,
  formatHHMM,
  formatFlightTime,
  formatFlightTooltip,
  formatCheckinTooltip,
} from './formatters';

describe('formatters', () => {
  it('normalises diacritics and punctuation to split-flap ASCII', () => {
    expect(toSplitFlapAscii('Kölsch — Café')).toBe('KOLSCH CAFE');
    expect(toSplitFlapAscii('São Paulo')).toBe('SAO PAULO');
  });

  it('formats flight numbers to exact width without overflowing', () => {
    expect(formatFlightNum('QFA7583', 'QF', 'QF7583', 8)).toBe('QF 7583 ');
    expect(formatFlightNum('QFA7583', 'QF', 'QF7583', 12)).toBe('QF 7583     ');
    expect(formatFlightNum('AM221', null, null, 8)).toBe('AM 221  ');
    expect(formatFlightNum('VERYLONG99999', 'XX', null, 8)).toHaveLength(8);
    expect(formatFlightNum('CEB40', '5J', '5J40', 8)).toBe('5J 40   ');
  });

  it('formats cities, beers, and venues to exact fixed widths', () => {
    expect(formatCity('YCFS', 'Coffs Harbour', 12)).toBe('COFFS HARBOU');
    expect(formatCity('YCFS', 'Coffs Harbour', 13)).toBe('COFFS HARBOUR');
    expect(formatBeerName('Kölsch #1!', 12)).toBe('KOLSCH 1    ');
    expect(formatVenue({ venue_name: 'Untappd at Home' }, 12)).toBe('HOME        ');
    expect(formatVenue(null, 12)).toBe('            ');
  });

  it('never throws on missing or invalid timestamps', () => {
    expect(formatHHMM(undefined)).toBe('--:--');
    expect(formatHHMM(null)).toBe('--:--');
    expect(formatHHMM(NaN)).toBe('--:--');
    expect(formatHHMM(0)).toBe('--:--');
    expect(formatFlightTime(undefined)).toBe('--:--');
    expect(formatFlightTime(NaN)).toBe('--:--');
    expect(formatFlightTime(1797050851)).toMatch(/^\d{2}:\d{2}$/);
  });

  it('builds informative hover tooltips', () => {
    const ft = formatFlightTooltip({
      callsign: 'HVN786', flight_num: 'VN786', airline_iata: 'VN',
      type: 'DEP', airport: 'VVNB', city: 'Hanoi', altitude: 3175, distance: 1.98,
    });
    expect(ft).toContain('VIETNAM VN786');
    expect(ft).toContain('Departing to Hanoi (VVNB)');
    expect(ft).toContain('2.0 km');

    const ct = formatCheckinTooltip({
      user: { first_name: 'Alex' },
      beer: { beer_name: 'Pacific Ale' },
      brewery: { brewery_name: 'Stone & Wood' },
      venue: { venue_name: 'Untappd at Home' },
      rating_score: 4.25,
    });
    expect(ct).toBe('Alex: Pacific Ale · by Stone & Wood · @ Untappd at Home · ★ 4.25');
  });
});
