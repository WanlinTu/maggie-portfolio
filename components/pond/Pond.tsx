'use client';

import { useEffect, useRef } from 'react';
import { sitePath } from '@/lib/site-path';
import styles from './Pond.module.css';

/**
 * The pond behind the homepage: flat blue water, drifting lily pads (CSS),
 * and koi drawn on one canvas.
 *
 * Each koi follows a closed loop given in fractions of the viewport, so the
 * pond works at any screen size. A fish is drawn as vertical slices of its
 * painting; shifting each slice sideways bends the body. Two things move the
 * slices: a wave that travels head to tail (the swimming stroke) and the
 * curve of the path behind the fish (so it bends into turns).
 */

type Koi = {
  src: string;
  /** Loop centre and radii, as fractions of viewport width and height. */
  cx: number; cy: number; rx: number; ry: number;
  /** Size relative to the base fish length. */
  scale: number;
  /** 1 = clockwise, -1 = counter-clockwise. Heading always follows travel. */
  dir: 1 | -1;
  /** Seconds for one lap at average speed. */
  lap: number;
  /** Offsets this fish's rhythm from the others. */
  phase: number;
};

const KOI: Koi[] = [
  { src: '/pond/koi-patched.png', cx: 0.30, cy: 0.34, rx: 0.24, ry: 0.22, scale: 1.0, dir: 1, lap: 64, phase: 0.0 },
  { src: '/pond/koi-spotted.png', cx: 0.70, cy: 0.62, rx: 0.22, ry: 0.26, scale: 0.86, dir: -1, lap: 78, phase: 2.1 },
  { src: '/pond/koi-orange.png', cx: 0.52, cy: 0.30, rx: 0.34, ry: 0.16, scale: 0.74, dir: -1, lap: 58, phase: 4.0 },
  { src: '/pond/koi-spotted.png', cx: 0.22, cy: 0.74, rx: 0.15, ry: 0.16, scale: 0.62, dir: 1, lap: 46, phase: 1.2 },
  { src: '/pond/koi-orange.png', cx: 0.80, cy: 0.24, rx: 0.13, ry: 0.15, scale: 0.68, dir: 1, lap: 50, phase: 5.3 },
];

type Pad = { lily?: boolean; left: string; top: string; size: number; turn: number; shade: 0 | 1 | 2 | 3; seconds: number; delay: number; wideOnly?: boolean };

const PADS: Pad[] = [
  { lily: true, left: '86%', top: '6%', size: 150, turn: 20, shade: 0, seconds: 11, delay: 0 },
  { left: '94%', top: '24%', size: 96, turn: 140, shade: 1, seconds: 9, delay: -3, wideOnly: true },
  { left: '88%', top: '36%', size: 58, turn: 250, shade: 2, seconds: 13, delay: -6, wideOnly: true },
  { left: '2%', top: '30%', size: 120, turn: 80, shade: 3, seconds: 12, delay: -2, wideOnly: true },
  { lily: true, left: '6%', top: '52%', size: 110, turn: 200, shade: 1, seconds: 10, delay: -5, wideOnly: true },
  { left: '90%', top: '66%', size: 130, turn: 310, shade: 0, seconds: 14, delay: -7 },
  { left: '84%', top: '84%', size: 68, turn: 60, shade: 2, seconds: 9, delay: -1, wideOnly: true },
  { lily: true, left: '3%', top: '82%', size: 130, turn: 330, shade: 0, seconds: 12, delay: -4 },
];

const SHADOW = 'rgba(150, 196, 222, 0.9)';
const SLICES = 18;
const TAU = Math.PI * 2;

/** Where a fish is on its loop at angle `a`, in CSS pixels. */
function pointOn(k: Koi, a: number, w: number, h: number): [number, number] {
  return [
    w * (k.cx + k.rx * Math.cos(a) + 0.03 * Math.cos(3 * a + k.phase)),
    h * (k.cy + k.ry * Math.sin(a) + 0.03 * Math.sin(2 * a + k.phase)),
  ];
}

/** A flat, single-colour copy of a painting, used as the fish's shadow. */
function silhouette(img: HTMLImageElement): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const g = c.getContext('2d');
  if (g) {
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = SHADOW;
    g.fillRect(0, 0, c.width, c.height);
  }
  return c;
}

export default function Pond({ koi = true }: { koi?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!koi) return; // project pages keep the water and lily pads, without fish
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const art = new Map<string, { img: HTMLImageElement; shadow: HTMLCanvasElement }>();
    const swim = KOI.map((k) => ({ angle: k.phase, beat: k.phase * 3 }));
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let clock = 0;
    let stopped = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingQuality = 'high';
      if (still) draw(0);
    };

    const drawFish = (source: CanvasImageSource, sw: number, sh: number, length: number, beat: number, effort: number, bend: number) => {
      const tall = length * (sh / sw);
      const step = length / SLICES;
      const cut = sw / SLICES;
      for (let i = 0; i < SLICES; i++) {
        const fromHead = 1 - (i + 0.5) / SLICES; // 0 at the nose, 1 at the tail tip
        const reach = fromHead * length;
        const sway = length * 0.055 * (0.35 + 0.65 * effort) * (0.04 + 0.96 * fromHead ** 1.9);
        const stroke = sway * Math.sin(beat - TAU * 0.85 * fromHead);
        const turn = Math.max(-length * 0.22, Math.min(length * 0.22, (bend * reach * reach) / 2));
        ctx.drawImage(source, i * cut, 0, cut, sh, -length / 2 + i * step, -tall / 2 + stroke + turn, step + 0.6, tall);
      }
    };

    const draw = (dt: number) => {
      ctx.clearRect(0, 0, width, height);
      clock += dt;
      const base = Math.max(96, Math.min(170, Math.min(width, height) * 0.2));

      KOI.forEach((k, i) => {
        const loaded = art.get(k.src);
        if (!loaded) return;
        const s = swim[i];

        // Burst and glide: speed rises and falls on a slow rhythm.
        const pulse = 0.5 + 0.5 * Math.sin(clock * 0.33 + k.phase);
        const effort = pulse * pulse;
        s.angle += k.dir * (TAU / k.lap) * (0.45 + 1.1 * effort) * dt;
        s.beat += dt * (5.2 + 6.5 * effort) / (0.7 + 0.5 * k.scale);

        const [x, y] = pointOn(k, s.angle, width, height);
        const [ax, ay] = pointOn(k, s.angle + k.dir * 0.012, width, height);
        const [bx, by] = pointOn(k, s.angle - k.dir * 0.12, width, height);
        const [cx2, cy2] = pointOn(k, s.angle - k.dir * 0.132, width, height);
        const heading = Math.atan2(ay - y, ax - x);
        const before = Math.atan2(by - cy2, bx - cx2);

        // How sharply the path behind the fish curves (1 / px, signed).
        let swing = heading - before;
        while (swing > Math.PI) swing -= TAU;
        while (swing < -Math.PI) swing += TAU;
        const travelled = Math.hypot(x - bx, y - by) || 1;
        const bend = swing / travelled;

        const length = base * k.scale;
        const { img, shadow } = loaded;

        ctx.save();
        ctx.translate(x + length * 0.07, y + length * 0.1);
        ctx.rotate(heading);
        drawFish(shadow, img.naturalWidth, img.naturalHeight, length, s.beat, effort, bend);
        ctx.restore();

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(heading);
        drawFish(img, img.naturalWidth, img.naturalHeight, length, s.beat, effort, bend);
        ctx.restore();
      });
    };

    const tick = (now: number) => {
      if (stopped) return;
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      draw(dt);
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (still || stopped) return;
      cancelAnimationFrame(frame);
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      if (document.hidden) cancelAnimationFrame(frame);
      else start();
    };

    for (const src of new Set(KOI.map((k) => k.src))) {
      const img = new Image();
      img.onload = () => {
        art.set(src, { img, shadow: silhouette(img) });
        if (still) draw(0);
      };
      img.src = sitePath(src);
    }

    resize();
    start();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [koi]);

  return (
    <div className={styles.pond} aria-hidden="true">
      {koi ? <canvas ref={canvasRef} className={styles.koi} /> : null}
      {PADS.map((pad, i) => (
        <div
          key={i}
          className={`${styles.pad} ${pad.wideOnly ? styles.wideOnly : ''}`}
          style={{ left: pad.left, top: pad.top, animationDuration: `${pad.seconds}s`, animationDelay: `${pad.delay}s` }}
        >
          <img
            src={sitePath(pad.lily ? '/pond/water-lily.png' : '/pond/lily-pad.png')}
            alt=""
            width={pad.size}
            className={pad.lily ? styles.lily : styles[`shade${pad.shade}`]}
            style={{ transform: `rotate(${pad.turn}deg)` }}
          />
        </div>
      ))}
    </div>
  );
}
