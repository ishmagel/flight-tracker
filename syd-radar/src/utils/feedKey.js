// The friends feed on the untappd-venue-fetcher Worker needs a key (border-spectrum #232). The key is never
// built into this public bundle: a display is unlocked once by opening the page as
// https://syd-departures.pages.dev/#key=<key>; the key is then kept in localStorage and removed from the URL.

export const FEED_KEY_STORAGE = 'untappdFeedKey';
export const FEED_KEY_EVENT   = 'untappd-feed-key-changed';

/** Returns the key from a location hash like "#key=abc" (or "#foo=1&key=abc"), else null. */
export function keyFromHash(hash) {
  if (!hash || hash.length < 2) return null;
  const key = new URLSearchParams(hash.replace(/^#/, '')).get('key');
  return key ? key.trim() || null : null;
}

/** True when the websocket URL asks for the friends feed (the only gated stream). */
export function needsKey(wsUrl) {
  try { return new URL(wsUrl).searchParams.get('feed') === 'friends'; } catch { return false; }
}

/** Adds ?key=<key> to the websocket URL. */
export function withKey(wsUrl, key) {
  const u = new URL(wsUrl);
  u.searchParams.set('key', key);
  return u.toString();
}

/** Reads (and persists) the key in the browser. Safe to call where window/localStorage are missing. */
export function loadFeedKey() {
  if (typeof window === 'undefined') return null;
  try {
    const fromHash = keyFromHash(window.location.hash);
    if (fromHash) {
      window.localStorage.setItem(FEED_KEY_STORAGE, fromHash);
      const { pathname, search } = window.location;
      window.history.replaceState(null, '', pathname + search);
      return fromHash;
    }
    return window.localStorage.getItem(FEED_KEY_STORAGE);
  } catch {
    return null;
  }
}

/** Persists a key entered in the UI and notifies live hooks to reconnect. */
export function saveFeedKey(raw) {
  if (typeof window === 'undefined') return false;
  const key = typeof raw === 'string' ? raw.trim() : '';
  if (!key) return false;
  try {
    window.localStorage.setItem(FEED_KEY_STORAGE, key);
    window.dispatchEvent(new Event(FEED_KEY_EVENT));
    return true;
  } catch {
    return false;
  }
}

/** Clears the stored key and notifies live hooks to disconnect. */
export function clearFeedKey() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(FEED_KEY_STORAGE);
    window.dispatchEvent(new Event(FEED_KEY_EVENT));
  } catch {}
}
