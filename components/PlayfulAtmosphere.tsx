'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './PlayfulAtmosphere.module.css';

export default function PlayfulAtmosphere() {
  const layer = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(true);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(preference.matches);
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (paused || reduced) return;
    const root = layer.current;
    if (!root) return;
    let frame = 0;
    const paint = () => {
      frame = 0;
      root.style.setProperty('--scroll-drift', `${Math.sin(window.scrollY / 650) * 90}px`);
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(paint); };
    const visibility = () => { root.dataset.hidden = String(document.hidden); };
    paint(); visibility();
    window.addEventListener('scroll', queue, { passive: true });
    document.addEventListener('visibilitychange', visibility);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', queue);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [paused, reduced]);

  return <>
    <div ref={layer} className={styles.atmosphere} data-paused={paused || reduced} aria-hidden="true">
      <div className={styles.bubbles}>{[0, 1, 2, 3, 4].map(i => <span className={styles.anchor} key={i}><span className={styles.bubble}/></span>)}</div>
    </div>
    {!reduced && <button className={styles.toggle} type="button" aria-pressed={paused} onClick={() => setPaused(value => !value)} aria-label={paused ? 'Resume playful motion' : 'Pause playful motion'}><span aria-hidden="true">{paused ? '▷' : 'Ⅱ'}</span> {paused ? 'Motion off' : 'Motion on'}</button>}
  </>;
}
