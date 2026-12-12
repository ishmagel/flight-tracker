import { useState, useEffect, useCallback } from 'react';
import { AnimProvider, useAnimSettings } from './context/AnimSettings';
import { FeedProvider } from './context/FeedContext';
import ErrorBoundary from './components/ErrorBoundary';
import CombinedBoard from './components/CombinedBoard';
import FlightBoard   from './components/FlightBoard';
import UntappdBoard  from './components/UntappdBoard';
import './App.css';

const MODES = [
  { id: 'combined', label: '◉ LIVE',    key: '1' },
  { id: 'flights',  label: '✈ FLIGHTS', key: '2' },
  { id: 'untappd',  label: '🍺 UNTAPPD', key: '3' },
];

function Boards() {
  const [mode, setMode] = useState('combined');
  const [showSettings, setShowSettings] = useState(false);
  const { muted, update } = useAnimSettings();

  const toggleSettings = useCallback(() => setShowSettings(s => !s), []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === '1') setMode('combined');
      else if (e.key === '2') setMode('flights');
      else if (e.key === '3') setMode('untappd');
      else if (e.key === 'm' || e.key === 'M') update('muted', !muted);
      else if (e.key === 's' || e.key === 'S') setShowSettings(s => !s);
      else if (e.key === 'Escape') setShowSettings(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [muted, update]);

  return (
    <main className="app">
      <div className="mode-bar" role="tablist" aria-label="Board view">
        {MODES.map(m => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={mode === m.id}
            className={`mode-btn${mode === m.id ? ' active' : ''}`}
            onClick={() => setMode(m.id)}
            title={`Switch to ${m.id} (${m.key})`}
          >{m.label}</button>
        ))}
      </div>
      {mode === 'combined' && <CombinedBoard showSettings={showSettings} onToggleSettings={toggleSettings} />}
      {mode === 'flights'  && <FlightBoard   showSettings={showSettings} onToggleSettings={toggleSettings} />}
      {mode === 'untappd'  && <UntappdBoard  showSettings={showSettings} onToggleSettings={toggleSettings} />}
    </main>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AnimProvider>
        <FeedProvider>
          <Boards />
        </FeedProvider>
      </AnimProvider>
    </ErrorBoundary>
  );
}
