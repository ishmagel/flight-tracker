import { useState, useEffect, useRef } from 'react';
import { parseCheckinMessage } from '../utils/checkinMessage';
import { backoffDelay } from '../utils/feedLogic';
import { loadFeedKey, needsKey, withKey, FEED_KEY_EVENT } from '../utils/feedKey';

// Check-ins stream from the untappd-venue-fetcher Worker over a websocket: recent check-ins on connect,
// then new ones as they arrive. The friends feed needs a key, unlocked per display (see utils/feedKey.js).
const wsUrl = import.meta.env.VITE_UNTAPPD_WS_URL;

export function useUntappdCheckins() {
  const [checkins,    setCheckins]    = useState([]);
  const [lastUpdate,  setLastUpdate]  = useState(0);
  const [lastSuccess, setLastSuccess] = useState(0);
  const [loading,     setLoading]     = useState(!!wsUrl);
  const [error,       setError]       = useState(null);
  const [keyVersion,  setKeyVersion]  = useState(0);

  const allRef  = useRef([]);
  const seenRef = useRef(new Set());
  const gated   = needsKey(wsUrl);

  function addCheckins(incoming) {
    const fresh = incoming.filter(c => !seenRef.current.has(c.checkin_id));
    if (!fresh.length) return;
    fresh.forEach(c => seenRef.current.add(c.checkin_id));
    allRef.current = [...allRef.current, ...fresh]
      .sort((a, b) => b.time - a.time)
      .slice(0, 100);
    setCheckins([...allRef.current]);
    const ts = Date.now();
    setLastUpdate(ts);
    setLastSuccess(ts);
  }

  // Re-evaluate key when unlocked live via #key=... hashchange or the Settings drawer
  useEffect(() => {
    if (!gated || typeof window === 'undefined') return;
    const onKeyChange = () => setKeyVersion(v => v + 1);
    window.addEventListener('hashchange', onKeyChange);
    window.addEventListener(FEED_KEY_EVENT, onKeyChange);
    return () => {
      window.removeEventListener('hashchange', onKeyChange);
      window.removeEventListener(FEED_KEY_EVENT, onKeyChange);
    };
  }, [gated]);

  useEffect(() => {
    if (!wsUrl) { setLoading(false); return; }
    let url = wsUrl;
    if (gated) {
      const key = loadFeedKey();
      if (!key) {
        allRef.current = [];
        seenRef.current = new Set();
        setCheckins([]);
        setLoading(false);
        setError('LOCKED');
        return;
      }
      url = withKey(wsUrl, key);
    }

    setLoading(allRef.current.length === 0);
    setError(null);

    let destroyed  = false;
    let retryTimer = null;
    let activeWs   = null;
    let retries    = 0;

    function connect() {
      if (destroyed) return;
      const ws = new WebSocket(url);
      activeWs = ws;

      ws.onopen = () => {
        if (destroyed) { ws.close(); return; }
        retries = 0;
        setError(null);
        setLoading(false);
        setLastSuccess(Date.now());
      };
      ws.onmessage = evt => {
        if (destroyed) return;
        const checkin = parseCheckinMessage(evt.data);
        if (checkin) addCheckins([checkin]);
      };
      ws.onerror = () => {
        if (destroyed) return;
        setError('FETCH ERROR');
      };
      ws.onclose = () => {
        if (activeWs === ws) activeWs = null;
        if (destroyed) return;
        setLoading(false);
        const delay = backoffDelay(retries);
        retries++;
        retryTimer = setTimeout(connect, delay);
      };
    }

    connect();
    return () => {
      destroyed = true;
      clearTimeout(retryTimer);
      if (activeWs) {
        activeWs.onopen = activeWs.onmessage = activeWs.onerror = activeWs.onclose = null;
        activeWs.close();
        activeWs = null;
      }
    };
  }, [gated, keyVersion]);

  return {
    checkins,
    lastUpdate,
    lastSuccess,
    loading,
    error,
    isMock: false,
    locked: error === 'LOCKED',
    needsAuth: gated,
  };
}
