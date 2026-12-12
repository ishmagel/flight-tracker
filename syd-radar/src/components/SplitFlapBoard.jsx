import { useState, useEffect, useRef } from 'react';
import { useAnimSettings } from '../context/AnimSettings';
import { useFlipSound }    from '../hooks/useFlipSound';
import { saveFeedKey, clearFeedKey } from '../utils/feedKey';
import './SplitFlapBoard.css';

function useClock() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const tick = () => {
      const d = new Date();
      const p = n => String(n).padStart(2, '0');
      setTime(`${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}

export default function SplitFlapBoard({
  title,
  icon = '◉',
  badge,
  badgeMock = false,
  columns = [],
  loading = false,
  loadingMsg = 'LOADING…',
  emptyMsg = 'NO DATA',
  emptyAccent = false,
  hasData = false,
  cursor = 0,
  total = 0,
  itemLabel = 'ITEM',
  pulseClass = '',
  footerLeft,
  footerRight,
  soundChars = 18,
  showKeySetting = false,
  isKeyLocked = false,
  showSettings,
  onToggleSettings,
  children,
}) {
  const { flipMs, stagger, numRows, muted, update } = useAnimSettings();
  const { playBoardUpdate } = useFlipSound();
  const prevCursorRef = useRef(-1);
  const clock = useClock();
  const [localSettings, setLocalSettings] = useState(false);
  const [keyInput, setKeyInput] = useState('');

  const settingsOpen = showSettings !== undefined ? showSettings : localSettings;
  const toggleSettings = onToggleSettings ?? (() => setLocalSettings(s => !s));

  useEffect(() => {
    if (cursor !== prevCursorRef.current && hasData) {
      // Spread clicks across the full animation window so sound follows the flip cascade
      const durationSecs = ((soundChars - 1) * stagger + flipMs) / 1000;
      playBoardUpdate(soundChars, durationSecs);
      prevCursorRef.current = cursor;
    }
  }, [cursor, hasData, playBoardUpdate, soundChars, stagger, flipMs]);

  function handleKeySubmit(e) {
    e.preventDefault();
    if (saveFeedKey(keyInput)) {
      setKeyInput('');
    }
  }

  return (
    <div className="board">

      <div className="board-header">
        <div className="board-title">
          <span className="board-icon" aria-hidden="true">{icon}</span>
          <span className="board-name">{title}</span>
          {badge && (
            <span className={`board-badge${badgeMock ? ' mock' : ''}`}>{badge}</span>
          )}
        </div>
        <div className="board-header-right">
          <button
            type="button"
            className={`settings-btn${muted ? ' muted' : ''}`}
            onClick={() => update('muted', !muted)}
            title={muted ? 'Unmute flap clicks (M)' : 'Mute flap clicks (M)'}
            aria-label={muted ? 'Unmute flap clicks' : 'Mute flap clicks'}
            aria-pressed={muted}
          >{muted ? '🔇' : '🔊'}</button>
          <button
            type="button"
            className={`settings-btn${settingsOpen ? ' active' : ''}`}
            onClick={toggleSettings}
            title="Display settings (S)"
            aria-label="Display settings"
            aria-expanded={settingsOpen}
          >⚙</button>
          <div className="board-clock" aria-label="Current time">{clock}</div>
        </div>
      </div>

      {settingsOpen && (
        <div className="settings-panel">
          <div className="setting-row">
            <label className="setting-label" htmlFor="setting-flip-ms">ANIM SPEED</label>
            <input id="setting-flip-ms" type="range" min="50" max="700" step="10" value={flipMs}
              onChange={e => update('flipMs', +e.target.value)} />
            <span className="setting-val">{flipMs}ms</span>
          </div>
          <div className="setting-row">
            <label className="setting-label" htmlFor="setting-stagger">CHAR STAGGER</label>
            <input id="setting-stagger" type="range" min="20" max="350" step="10" value={stagger}
              onChange={e => update('stagger', +e.target.value)} />
            <span className="setting-val">{stagger}ms</span>
          </div>
          <div className="setting-row">
            <label className="setting-label" htmlFor="setting-rows">ROWS</label>
            <input id="setting-rows" type="range" min="1" max="10" step="1" value={numRows}
              onChange={e => update('numRows', +e.target.value)} />
            <span className="setting-val">{numRows}</span>
          </div>
          {showKeySetting && (
            <form className="setting-row setting-key-row" onSubmit={handleKeySubmit}>
              <label className="setting-label" htmlFor="setting-feed-key">UNTAPPD KEY</label>
              <input
                id="setting-feed-key"
                type="password"
                className="setting-key-input"
                placeholder={isKeyLocked ? 'Paste feed key to unlock…' : 'Key saved (paste to replace)'}
                value={keyInput}
                onChange={e => setKeyInput(e.target.value)}
                autoComplete="off"
              />
              <button type="submit" className="setting-action-btn" disabled={!keyInput.trim()}>
                SAVE
              </button>
              {!isKeyLocked && (
                <button
                  type="button"
                  className="setting-action-btn danger"
                  onClick={clearFeedKey}
                  title="Remove saved feed key from this browser"
                >
                  CLEAR
                </button>
              )}
            </form>
          )}
        </div>
      )}

      <div className="board-scroll">
        <div className="board-scroll-inner">
          <div className="board-cols">
            {columns.map((col, i) => (
              <span key={i} className={`col-label ${col.cls ?? ''}`}>{col.label}</span>
            ))}
          </div>

          <div className="board-rows">
            {loading ? (
              <div className="board-empty">{loadingMsg}</div>
            ) : !hasData ? (
              <div className={`board-empty${emptyAccent ? ' accent' : ''}`}>{emptyMsg}</div>
            ) : children}
          </div>
        </div>
      </div>

      <div className="board-progress" aria-hidden="true">
        {cursor > 0 && <div key={cursor} className="board-progress-bar" />}
      </div>

      <div className="board-footer">
        <span className="board-footer-left">
          <span className={`board-pulse ${pulseClass}`} />
          {footerLeft !== undefined
            ? footerLeft
            : total > 0 ? `${itemLabel} ${cursor + 1} OF ${total}` : emptyMsg}
        </span>
        {footerRight && <span className="board-footer-right">{footerRight}</span>}
      </div>

    </div>
  );
}
