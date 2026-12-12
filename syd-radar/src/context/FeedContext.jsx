import { createContext, useContext, useMemo } from 'react';
import { useHAFlights } from '../hooks/useHAFlights';
import { useUntappdCheckins } from '../hooks/useUntappdCheckins';

const FeedContext = createContext(null);

export function FeedProvider({ children }) {
  const flights  = useHAFlights();
  const checkins = useUntappdCheckins();

  const combined = useMemo(() => {
    const flightItems = flights.flights.map(f => ({
      ...f,
      _type:   'flight',
      _timeMs: f._timeMs ?? (typeof f.time === 'number' ? f.time * 1000 : 0),
    }));
    const checkinItems = checkins.checkins.map(c => ({
      ...c,
      _type:   'checkin',
      _timeMs: c.time,
    }));
    return [...flightItems, ...checkinItems].sort((a, b) => b._timeMs - a._timeMs);
  }, [flights.flights, checkins.checkins]);

  const value = useMemo(() => ({
    flights,
    checkins,
    combined: {
      items:               combined,
      lastUpdate:          Math.max(flights.lastUpdate || 0, checkins.lastUpdate || 0),
      flightsLastSuccess:  flights.lastSuccess,
      flightsLastUpdate:   flights.lastUpdate,
      flightsError:        flights.error,
      flightsMock:         flights.isMock,
      checkinsLastSuccess: checkins.lastSuccess,
      checkinsLastUpdate:  checkins.lastUpdate,
      checkinsError:       checkins.error,
      checkinsLocked:      checkins.locked,
      checkinsMock:        checkins.isMock,
      loading:             flights.loading && checkins.loading,
      error:               flights.error || (checkins.error && !checkins.locked ? checkins.error : null),
      isMock:              flights.isMock || checkins.isMock,
    },
  }), [flights, checkins, combined]);

  return (
    <FeedContext.Provider value={value}>
      {children}
    </FeedContext.Provider>
  );
}

export function useFeed() {
  const ctx = useContext(FeedContext);
  if (!ctx) throw new Error('useFeed must be used within FeedProvider');
  return ctx;
}
