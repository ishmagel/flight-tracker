import { createContext, useContext, useState } from 'react';

const DEFAULTS = { flipMs: 300, stagger: 140, replayMs: 5000, numRows: 2, muted: false };
const STORAGE_KEY = 'splitflap-anim-settings';

function clamp(n, min, max, fallback) {
  return typeof n === 'number' && Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULTS;
    const p = JSON.parse(raw);
    return {
      flipMs:   clamp(p.flipMs,   50,  700, DEFAULTS.flipMs),
      stagger:  clamp(p.stagger,  20,  350, DEFAULTS.stagger),
      replayMs: clamp(p.replayMs, 500, 60000, DEFAULTS.replayMs),
      numRows:  clamp(p.numRows,  1,   10,  DEFAULTS.numRows),
      muted:    typeof p.muted === 'boolean' ? p.muted : DEFAULTS.muted,
    };
  } catch {
    return DEFAULTS;
  }
}

export const AnimSettings = createContext({ ...DEFAULTS, update: () => {} });

export function AnimProvider({ children }) {
  const [s, set] = useState(load);
  const update = (key, val) => set(prev => {
    const next = { ...prev, [key]: val };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
    return next;
  });
  return (
    <AnimSettings.Provider value={{ ...s, update }}>
      {children}
    </AnimSettings.Provider>
  );
}

export const useAnimSettings = () => useContext(AnimSettings);
