'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { sitePath } from '@/lib/site-path';
import ScrollViewer from './ScrollViewer';
import styles from './CityScroll.module.css';

/** Drift speed in CSS pixels per second. Slow enough to read as stillness at a glance. */
const DRIFT = 7;
/** How long after the visitor lets go before the scroll starts drifting again. */
const RESUME_MS = 3200;

/**
 * The Chengdu panorama at the foot of the homepage.
 *
 * The artwork is taller than a full-width fit would allow, so it runs past both
 * edges of the window and drifts sideways very slowly. Dragging, swiping or the
 * arrow keys move it by hand; drifting stops while the visitor is touching it,
 * while the pointer rests on it, when it is off screen, and for anyone who asks
 * for reduced motion. "Explore" opens the full painting in a deep-zoom viewer.
 */
export default function CityScroll() {
  const frameRef = useRef<HTMLDivElement>(null);
  const artRef = useRef<HTMLImageElement>(null);
  const exploreRef = useRef<HTMLButtonElement>(null);
  const [paused, setPaused] = useState(false);
  const [canDrift, setCanDrift] = useState(false);
  const [viewerAt, setViewerAt] = useState<number | null>(null);

  // Everything the animation loop touches lives in one ref, so moving the scroll never re-renders React.
  const state = useRef({ x: 0, max: 0, dir: 1, velocity: 0, dragging: false, hover: false, holdUntil: 0, visible: false, paused: false, reduced: false });

  const apply = useCallback(() => {
    const s = state.current;
    s.x = Math.min(Math.max(s.x, 0), s.max);
    if (artRef.current) artRef.current.style.transform = `translate3d(${-s.x}px, 0, 0)`;
  }, []);

  useEffect(() => { state.current.paused = paused; }, [paused]);

  useEffect(() => {
    const frame = frameRef.current;
    const art = artRef.current;
    if (!frame || !art) return;
    const s = state.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;
    let last = 0;

    const measure = () => {
      const before = s.max;
      s.max = Math.max(0, art.offsetWidth - frame.clientWidth);
      if (before > 0 && s.max > 0) s.x *= s.max / before; // keep the same part of the city in view on resize
      s.reduced = motion.matches;
      setCanDrift(s.max > 1 && !s.reduced);
      apply();
    };

    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!s.dragging && Math.abs(s.velocity) > 4) {
        // glide after a flick
        s.x += s.velocity * dt;
        s.velocity *= Math.pow(0.01, dt);
        if (s.x <= 0 || s.x >= s.max) s.velocity = 0;
        s.holdUntil = now + RESUME_MS;
        apply();
      } else if (!s.dragging && !s.hover && !s.paused && !s.reduced && now > s.holdUntil && s.max > 1) {
        s.velocity = 0;
        s.x += s.dir * DRIFT * dt;
        if (s.x >= s.max) s.dir = -1;
        if (s.x <= 0) s.dir = 1;
        apply();
      }
      schedule();
    };
    const schedule = () => {
      if (!raf && s.visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); }
    };

    const seen = new IntersectionObserver(([entry]) => { s.visible = entry.isIntersecting; schedule(); }, { rootMargin: '80px' });
    seen.observe(frame);
    const sized = new ResizeObserver(measure);
    sized.observe(frame);
    sized.observe(art);
    const onVisibility = () => schedule();
    document.addEventListener('visibilitychange', onVisibility);
    motion.addEventListener('change', measure);
    measure();

    return () => {
      cancelAnimationFrame(raf);
      seen.disconnect();
      sized.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      motion.removeEventListener('change', measure);
    };
  }, [apply]);

  // Drag with mouse, pen or finger. Vertical swipes are left to the page (touch-action: pan-y).
  const drag = useRef({ id: -1, startX: 0, startScroll: 0, lastX: 0, lastT: 0 });
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const s = state.current;
    if (s.max <= 1) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, startX: e.clientX, startScroll: s.x, lastX: e.clientX, lastT: e.timeStamp };
    s.dragging = true;
    s.velocity = 0;
    e.currentTarget.dataset.dragging = 'true';
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = state.current;
    const d = drag.current;
    if (!s.dragging || e.pointerId !== d.id) return;
    s.x = d.startScroll - (e.clientX - d.startX);
    const dt = (e.timeStamp - d.lastT) / 1000;
    if (dt > 0.004) {
      s.velocity = 0.7 * (-(e.clientX - d.lastX) / dt) + 0.3 * s.velocity;
      d.lastX = e.clientX;
      d.lastT = e.timeStamp;
    }
    apply();
  };
  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = state.current;
    if (e.pointerId !== drag.current.id) return;
    s.dragging = false;
    drag.current.id = -1;
    delete e.currentTarget.dataset.dragging;
    if (s.reduced || e.timeStamp - drag.current.lastT > 120) s.velocity = 0; // no glide if the hand had stopped
    s.velocity = Math.max(-1600, Math.min(1600, s.velocity));
    s.holdUntil = performance.now() + RESUME_MS;
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const s = state.current;
    const step = e.shiftKey ? 320 : 96;
    if (e.key === 'ArrowRight') s.x += step;
    else if (e.key === 'ArrowLeft') s.x -= step;
    else if (e.key === 'Home') s.x = 0;
    else if (e.key === 'End') s.x = s.max;
    else return;
    e.preventDefault();
    s.velocity = 0;
    s.holdUntil = performance.now() + RESUME_MS;
    apply();
  };

  const openViewer = () => {
    const s = state.current;
    const frame = frameRef.current;
    const art = artRef.current;
    const centre = frame && art && art.offsetWidth ? (s.x + frame.clientWidth / 2) / art.offsetWidth : 0.5;
    setViewerAt(Math.min(Math.max(centre, 0), 1));
  };
  const closeViewer = useCallback(() => {
    setViewerAt(null);
    exploreRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <section className={styles.scroll} aria-label="Chengdu panorama">
      <div className={styles.bar}>
        <p className={styles.caption}><span lang="zh-Hans">成都</span> · Chengdu</p>
        <div className={styles.actions}>
          {canDrift ? (
            <button type="button" className={styles.action} aria-pressed={paused} onClick={() => setPaused((v) => !v)}>
              {paused ? 'Resume drift' : 'Pause drift'}
            </button>
          ) : null}
          <button ref={exploreRef} type="button" className={styles.action} aria-haspopup="dialog" onClick={openViewer}>
            <span lang="zh-Hans">展开长卷</span> · Explore the painting
          </button>
        </div>
      </div>

      <div
        ref={frameRef}
        className={styles.frame}
        role="group"
        tabIndex={0}
        aria-label="Panorama of Chengdu. Drag, swipe or use the left and right arrow keys to move along the river."
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') state.current.hover = true; }}
        onPointerLeave={() => { state.current.hover = false; }}
        onKeyDown={onKeyDown}
      >
        <img
          ref={artRef}
          className={styles.art}
          src={sitePath('/chengdu/strip-1x.webp')}
          srcSet={`${sitePath('/chengdu/strip-1x.webp')} 2448w, ${sitePath('/chengdu/strip-2x.webp')} 4896w`}
          sizes="(max-width: 700px) 1068px, (max-width: 1580px) 151vw, max(100vw, 2385px)"
          width={2448}
          height={390}
          loading="lazy"
          decoding="async"
          draggable={false}
          alt="Illustrated panorama of Chengdu: grey-tiled Sichuan courtyard houses and pavilions along the river, a covered bridge with stone arches, and the modern skyline behind."
        />
      </div>

      {viewerAt !== null ? <ScrollViewer startAt={viewerAt} onClose={closeViewer} /> : null}
    </section>
  );
}
