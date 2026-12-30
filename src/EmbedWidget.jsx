import React, { useEffect, useMemo, useRef, useState } from 'react';
import { calculateTapBpm } from './TapTempo';
import './EmbedWidget.css';

const MAX_TAPS = 8;
const RESET_GAP_MS = 2500;

/**
 * Minimal tap-tempo widget for /embed/tap-tempo, designed to be iframed on
 * third-party sites: no site chrome, no ads, no affiliate cards, no
 * analytics (index.jsx/posthog.js skip /embed/*). The visible backlink to
 * bpmtech.no is part of the widget and of the embed terms on /embed.
 */
function EmbedWidget() {
  const [tapTimes, setTapTimes] = useState([]);
  const tapTimesRef = useRef([]);
  const bpm = useMemo(() => calculateTapBpm(tapTimes), [tapTimes]);

  useEffect(() => {
    document.title = 'Tap tempo widget | BPM Techno';
    let robots = document.head.querySelector('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement('meta');
      robots.setAttribute('name', 'robots');
      document.head.appendChild(robots);
    }
    robots.setAttribute('content', 'noindex, nofollow');
  }, []);

  const handleTap = () => {
    const now = window.performance.now();
    const current = tapTimesRef.current;
    const lastTap = current.at(-1);
    const next =
      lastTap === undefined || now - lastTap > RESET_GAP_MS
        ? [now]
        : [...current, now].slice(-MAX_TAPS);
    tapTimesRef.current = next;
    setTapTimes(next);
  };

  const reset = () => {
    tapTimesRef.current = [];
    setTapTimes([]);
  };

  return (
    <main className="embed-widget">
      <div className="embed-widget__result" aria-live="polite">
        {bpm ?? '--'}
      </div>
      <p className="embed-widget__unit">BPM</p>
      <div className="embed-widget__actions">
        <button
          className="embed-widget__tap"
          type="button"
          onClick={handleTap}
        >
          Tap the beat
        </button>
        <button
          className="embed-widget__reset"
          type="button"
          onClick={reset}
          disabled={!tapTimes.length}
        >
          Reset
        </button>
      </div>
      <p className="embed-widget__credit">
        <a href="https://bpmtech.no" target="_blank" rel="noopener">
          Free BPM counter by BPM Techno
        </a>
      </p>
    </main>
  );
}

export default EmbedWidget;
