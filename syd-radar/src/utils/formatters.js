import { AIRLINE_NAMES, getAirportCity, resolveAirlineIata } from './airlineMap.js';

/** Normalises any string to uppercase ASCII suitable for split-flap cells. */
export function toSplitFlapAscii(str = '') {
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Formats a flight number to exact fixed width `width` (never overflows). */
export function formatFlightNum(callsign, iata, flightNum, width = 8) {
  if (flightNum) {
    const clean = String(flightNum).trim().toUpperCase();
    const m = clean.match(/^([A-Z]{2,3}|[A-Z]\d|\d[A-Z])(\d+[A-Z]?)$/);
    const s = m ? `${m[1]} ${m[2]}` : clean;
    return toSplitFlapAscii(s).slice(0, width).padEnd(width);
  }
  const s = (callsign ?? '?').trim().toUpperCase();
  const num = s.replace(/^[A-Z]{2,3}/, '');
  const pfx = iata ?? s.slice(0, 2);
  const combined = num ? `${pfx} ${num}` : pfx;
  return toSplitFlapAscii(combined).slice(0, width).padEnd(width);
}

/** Formats an airport city to exact fixed width `width`. */
export function formatCity(code, city, width = 12) {
  const label = city || getAirportCity(code) || (code ?? '?');
  return toSplitFlapAscii(label).slice(0, width).padEnd(width);
}

/** Formats a beer name to exact fixed width `width`. */
export function formatBeerName(name = '', width = 12) {
  return toSplitFlapAscii(name || '?').slice(0, width).padEnd(width);
}

/** Formats an Untappd venue name to exact fixed width `width`. */
export function formatVenue(venue, width = 12) {
  if (!venue?.venue_name) return ''.padEnd(width);
  if (/untappd at home/i.test(venue.venue_name)) return 'HOME'.padEnd(width);
  return toSplitFlapAscii(venue.venue_name).slice(0, width).padEnd(width);
}

/**
 * Formats a timestamp (in ms) as local HH:MM, or '--:--' when missing/invalid.
 * Never throws RangeError on undefined/NaN timestamps.
 */
export function formatHHMM(ms) {
  if (typeof ms !== 'number' || !Number.isFinite(ms) || ms <= 0) return '--:--';
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) return '--:--';
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** Formats a flight's unix-seconds timestamp as local HH:MM (safe against missing time). */
export function formatFlightTime(unixSecs) {
  if (typeof unixSecs !== 'number' || !Number.isFinite(unixSecs) || unixSecs <= 0) return '--:--';
  return formatHHMM(unixSecs * 1000);
}

/** Builds a descriptive desktop hover tooltip for a flight row. */
export function formatFlightTooltip(flight) {
  if (!flight) return '';
  const iata = resolveAirlineIata(flight);
  const airline = AIRLINE_NAMES[iata] ?? iata ?? '';
  const num = flight.flight_num || flight.callsign || '';
  const dir = flight.type === 'ARR' ? 'Arriving from' : 'Departing to';
  const place = flight.city || getAirportCity(flight.airport) || flight.airport || 'Unknown';
  const parts = [
    [airline, num].filter(Boolean).join(' '),
    `${dir} ${place}${flight.airport ? ` (${flight.airport})` : ''}`,
  ];
  if (typeof flight.altitude === 'number' && Number.isFinite(flight.altitude)) {
    parts.push(`${flight.altitude.toLocaleString()} ft`);
  }
  if (typeof flight.distance === 'number' && Number.isFinite(flight.distance)) {
    parts.push(`${flight.distance.toFixed(1)} km`);
  }
  return parts.filter(Boolean).join(' · ');
}

/** Builds a descriptive desktop hover tooltip for an Untappd check-in row. */
export function formatCheckinTooltip(checkin) {
  if (!checkin) return '';
  const who = checkin.user?.first_name || checkin.user?.user_name || 'Friend';
  const beer = checkin.beer?.beer_name || 'Unknown beer';
  const brewery = checkin.brewery?.brewery_name;
  const venue = checkin.venue?.venue_name;
  const rating = typeof checkin.rating_score === 'number' && checkin.rating_score > 0
    ? `★ ${checkin.rating_score.toFixed(2)}`
    : null;
  const parts = [
    `${who}: ${beer}`,
    brewery ? `by ${brewery}` : null,
    venue ? `@ ${venue}` : null,
    rating,
  ];
  return parts.filter(Boolean).join(' · ');
}
