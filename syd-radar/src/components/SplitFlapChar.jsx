import { useState, useEffect, useRef, useCallback } from 'react';
import { useAnimSettings } from '../context/AnimSettings';
import { subscribeAudioUnlock } from '../hooks/useFlipSound';
import './SplitFlapChar.css';

const CHARSET  = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.:/→°-';
const SCRAMBLE = 2;

function prefersReducedMotion() {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function SplitFlapChar({ char = ' ', delay = 0, onFlip }) {
  const target = (char || ' ').toUpperCase();
  const { flipMs } = useAnimSettings();
  // Use a ref so runSequence closure always reads current value
  const flipRef = useRef(flipMs);
  flipRef.current = flipMs;

  const [shown, setShown] = useState(' ');
  const [phase, setPhase] = useState('idle');
  const timersRef = useRef([]);
  const shownRef  = useRef(' ');

  const clear = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  const runSequence = useCallback((seq) => {
    clear();
    const ms = flipRef.current;

    seq.forEach((c, i) => {
      const isLast = i === seq.length - 1;
      const t = setTimeout(() => {
        setPhase(isLast ? 'landing' : 'flipping');
        setShown(c);
        shownRef.current = c;
        if (onFlip) onFlip();

        if (isLast) {
          const t2 = setTimeout(() => {
            setPhase('idle');
          }, flipRef.current);
          timersRef.current.push(t2);
        }
      }, delay + i * ms);
      timersRef.current.push(t);
    });
  }, [clear, delay, onFlip]);

  useEffect(() => {
    if (target === shownRef.current) return;
    if (prefersReducedMotion()) {
      clear();
      setPhase('idle');
      setShown(target);
      shownRef.current = target;
      return;
    }

    const seq = [];
    for (let i = 0; i < SCRAMBLE; i++) {
      seq.push(CHARSET[Math.floor(Math.random() * CHARSET.length)]);
    }
    seq.push(target);
    runSequence(seq);

    return clear;
  }, [target, clear, runSequence]);

  // On first user gesture, AudioContext unlocks — replay the flip so sound + animation are in sync
  useEffect(() => {
    if (target === ' ' || prefersReducedMotion()) return;
    return subscribeAudioUnlock(() => {
      const seq = [];
      for (let i = 0; i < SCRAMBLE; i++) {
        seq.push(CHARSET[Math.floor(Math.random() * CHARSET.length)]);
      }
      seq.push(target);
      runSequence(seq);
    });
  }, [target, runSequence]);

  return (
    <div
      className={`sf-cell${phase === 'flipping' ? ' sf-flipping' : phase === 'landing' ? ' sf-landing' : ''}`}
      style={{ '--flip-dur': `${flipMs}ms` }}
    >
      <div className="sf-top"><span>{shown}</span></div>
      <div className="sf-gap" />
      <div className="sf-bottom"><span>{shown}</span></div>
    </div>
  );
}
