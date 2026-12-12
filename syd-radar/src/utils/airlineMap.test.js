import { describe, it, expect } from 'vitest';
import { getIataCode, resolveAirlineIata, getFallbackAirlineLabel, getAirportCity } from './airlineMap';

describe('airlineMap', () => {
  it('maps Scoot (TGW) to TR and Thai Airways (THA) to TG', () => {
    expect(getIataCode('TGW712')).toBe('TR');
    expect(getIataCode('THA472')).toBe('TG');
  });

  it('maps QantasLink (QLK) and Rex (RXA) accurately', () => {
    expect(getIataCode('QLK105D')).toBe('QF');
    expect(getIataCode('RXA312')).toBe('ZL');
  });

  it('resolves IATA from callsign, airline_iata, airline_icao, or flight_num', () => {
    // Qantas Freight operated by Atlas Air: callsign QFA wins over operating 5Y
    expect(resolveAirlineIata({ callsign: 'QFA7583', airline_iata: '5Y', flight_num: 'QF7583' })).toBe('QF');
    // Unmapped callsign falls back to FR24 airline_iata
    expect(resolveAirlineIata({ callsign: 'XYZ123', airline_iata: 'ZZ', flight_num: 'ZZ123' })).toBe('ZZ');
    // Blank airline_iata falls back to callsign / flight_num
    expect(resolveAirlineIata({ callsign: 'QLK105D', airline_iata: '', airline_icao: 'QLK', flight_num: 'QF2105' })).toBe('QF');
    expect(resolveAirlineIata({ callsign: 'UNK99', airline_iata: '', flight_num: '5J40' })).toBe('5J');
    // Air Ambulance with no airline_iata or flight_num
    expect(resolveAirlineIata({ callsign: 'AM221', airline_iata: null, flight_num: null })).toBeNull();
  });

  it('strips trailing digits from fallback callsign labels', () => {
    expect(getFallbackAirlineLabel(null, 'AM221')).toBe('AM');
    expect(getFallbackAirlineLabel('VN', 'HVN786')).toBe('VN');
    expect(getFallbackAirlineLabel(null, null)).toBe('??');
  });

  it('resolves regional Australian airports', () => {
    expect(getAirportCity('YCFS')).toBe('COFFS HARBR');
    expect(getAirportCity('YSDU')).toBe('DUBBO');
    expect(getAirportCity('YSCB')).toBe('CANBERRA');
  });
});
