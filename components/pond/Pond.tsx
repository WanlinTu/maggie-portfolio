'use client';

import { useEffect, useRef } from 'react';
import { sitePath } from '@/lib/site-path';
import styles from './Pond.module.css';

/**
 * The pond behind the homepage: flat blue water, drifting lily pads (CSS),
 * and koi drawn on one canvas.
 *
 * Each koi steers toward a point that runs ahead of it on a closed loop (given
 * in fractions of the viewport, so the pond works at any screen size). A click
 * on open water drops one pellet; after a moment the nearest free koi notices,
 * swims over unhurried, eats it, idles, and turns back to its loop. A fish only
 * ever moves the way it faces, and can't turn tighter than its body allows.
 *
 * A fish is drawn as thin strips of its painting. Each strip is skewed so its
 * edges meet its neighbours', which bends the body without visible steps. Two
 * things bend it: a wave that travels head to tail (the swimming stroke) and
 * the curve of the turn the fish is making.
 *
 * Moving the mouse leaves small rings on the water.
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
const RING = '255, 255, 255';
const PELLET = '#B9763C';
const SLICES = 44;
const TAU = Math.PI * 2;

/** `taker` is the index of the one fish that has noticed this pellet, once one has. */
type Pellet = { x: number; y: number; lands: number; born: number; taker: number | null };
type Ring = { x: number; y: number; born: number; reach: number; life: number };

/** Where the loop of fish `k` is at angle `a`, in CSS pixels. */
function pointOn(k: Koi, a: number, w: number, h: number): [number, number] {
  return [
    w * (k.cx + k.rx * Math.cos(a) + 0.03 * Math.cos(3 * a + k.phase)),
    h * (k.cy + k.ry * Math.sin(a) + 0.03 * Math.sin(2 * a + k.phase)),
  ];
}

/** The smallest signed turn from heading `from` to heading `to`. */
function turnBetween(from: number, to: number): number {
  let d = to - from;
  while (d > Math.PI) d -= TAU;
  while (d < -Math.PI) d += TAU;
  return d;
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
    const swim = KOI.map((k) => ({ x: 0, y: 0, heading: 0, speed: 0, bend: 0, effort: 0.3, rest: 0, angle: k.phase, beat: k.phase * 3 }));
    let pellets: Pellet[] = [];
    let rings: Ring[] = [];
    let placed = false;
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let clock = 0;
    let stopped = false;
    let trailX = -1;
    let trailY = -1;

    const fishLength = (k: Koi) => Math.max(96, Math.min(170, Math.min(width, height) * 0.2)) * k.scale;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      if (!placed || still) {
        KOI.forEach((k, i) => {
          const [x, y] = pointOn(k, swim[i].angle, width, height);
          const [ax, ay] = pointOn(k, swim[i].angle + k.dir * 0.012, width, height);
          Object.assign(swim[i], { x, y, heading: Math.atan2(ay - y, ax - x) });
        });
        placed = true;
      }
      if (still) draw(0);
    };

    /** Sideways shift of the body at `fromHead` (0 = nose, 1 = tail tip). */
    const shiftAt = (fromHead: number, length: number, beat: number, effort: number, bend: number) => {
      const reach = fromHead * length;
      const sway = length * 0.05 * (0.3 + 0.7 * effort) * (0.04 + 0.96 * fromHead ** 1.9);
      const stroke = sway * Math.sin(beat - TAU * 0.85 * fromHead);
      const turn = Math.max(-length * 0.16, Math.min(length * 0.16, (bend * reach * reach) / 2));
      return stroke + turn;
    };

    const drawFish = (source: CanvasImageSource, sw: number, sh: number, length: number, beat: number, effort: number, bend: number) => {
      const tall = length * (sh / sw);
      const step = length / SLICES;
      const cut = sw / SLICES;
      const lap = 1; // strips overlap by a pixel of the painting so no seam shows
      let from = shiftAt(1, length, beat, effort, bend);
      for (let i = 0; i < SLICES; i++) {
        const to = shiftAt(1 - (i + 1) / SLICES, length, beat, effort, bend);
        const wide = Math.min(cut + lap, sw - i * cut);
        ctx.save();
        // Skew the strip so its left edge sits at `from` and its right edge at `to`.
        ctx.transform(1, (to - from) / step, 0, 1, -length / 2 + i * step, -tall / 2 + from);
        ctx.drawImage(source, i * cut, 0, wide, sh, 0, 0, (wide / cut) * step, tall);
        ctx.restore();
        from = to;
      }
    };

    const ring = (x: number, y: number, reach: number, life: number, wait = 0) => {
      if (rings.length < 48) rings.push({ x, y, born: clock + wait, reach, life });
    };

    const move = (k: Koi, i: number, s: (typeof swim)[number], dt: number) => {
      const length = fishLength(k);
      const loopLength = TAU * Math.sqrt(((k.rx * width) ** 2 + (k.ry * height) ** 2) / 2);
      const cruise = loopLength / k.lap;
      const top = Math.min(62, cruise * 2.6); // an easy swim, never a dash

      const noseX = s.x + Math.cos(s.heading) * length * 0.46;
      const noseY = s.y + Math.sin(s.heading) * length * 0.46;
      const food = pellets.find((p) => p.taker === i) ?? null;

      let aimX: number;
      let aimY: number;
      let fromX = s.x;
      let fromY = s.y;
      let wantSpeed: number;

      if (food) {
        const away = Math.hypot(food.x - noseX, food.y - noseY);
        if (away < 8) {
          pellets = pellets.filter((p) => p !== food);
          ring(food.x, food.y, 18, 1.0);
          s.rest = clock + 1.6; // mouth the food before moving on
        }
        aimX = food.x; aimY = food.y;
        fromX = noseX; fromY = noseY; // line the mouth up, not the middle of the body
        // Ease off on the way in; slow right down if the pellet is off to one side.
        const offLine = Math.abs(turnBetween(s.heading, Math.atan2(aimY - noseY, aimX - noseX)));
        wantSpeed = Math.max(10, Math.min(top, away * 0.55)) * (offLine > 1 ? 0.45 : 1);
      } else {
        // Keep a point on the loop just ahead of the fish and swim at it.
        const ahead = length * 0.9;
        let [tx, ty] = pointOn(k, s.angle, width, height);
        for (let n = 0; n < 400 && Math.hypot(tx - s.x, ty - s.y) < ahead; n++) {
          s.angle += k.dir * 0.008;
          [tx, ty] = pointOn(k, s.angle, width, height);
        }
        aimX = tx; aimY = ty;
        const pulse = 0.5 + 0.5 * Math.sin(clock * 0.33 + k.phase); // burst and glide
        wantSpeed = clock < s.rest ? cruise * 0.35 : cruise * (0.45 + 1.1 * pulse * pulse);
      }

      // Turn toward the aim, but no tighter than a circle about 0.6 body lengths across.
      const maxTurn = Math.max(0.45, Math.min(1.3, s.speed / (length * 0.3)));
      const want = Math.atan2(aimY - fromY, aimX - fromX);
      const turn = Math.max(-maxTurn, Math.min(maxTurn, turnBetween(s.heading, want) * 1.4));
      s.heading += turn * dt;
      s.bend += (turn / Math.max(s.speed, 24) - s.bend) * Math.min(1, dt * 1.8);

      // The tail works when the fish is speeding up and nearly rests while it glides.
      const push = Math.max(0, wantSpeed - s.speed) / top;
      const wantEffort = Math.min(1, 0.12 + 0.45 * (s.speed / top) + 1.6 * push);
      s.effort += (wantEffort - s.effort) * Math.min(1, dt * 1.5);
      s.speed += (wantSpeed - s.speed) * Math.min(1, dt * (wantSpeed > s.speed ? 0.9 : 0.6));
      s.x += Math.cos(s.heading) * s.speed * dt;
      s.y += Math.sin(s.heading) * s.speed * dt;
      s.beat += (dt * (3.2 + 5.5 * s.effort)) / (0.7 + 0.5 * k.scale);
    };

    /** Each floating pellet is noticed, after a moment, by the nearest fish that is free. */
    const notice = () => {
      for (const p of pellets) {
        if (p.taker !== null || clock < p.lands + 0.9) continue;
        let best = -1;
        let bestAway = Infinity;
        swim.forEach((s, i) => {
          if (pellets.some((q) => q.taker === i)) return;
          const away = Math.hypot(p.x - s.x, p.y - s.y);
          if (away < bestAway) { best = i; bestAway = away; }
        });
        if (best >= 0) p.taker = best;
      }
    };

    const draw = (dt: number) => {
      ctx.clearRect(0, 0, width, height);
      clock += dt;
      if (dt > 0) notice();

      KOI.forEach((k, i) => {
        const loaded = art.get(k.src);
        if (!loaded) return;
        const s = swim[i];
        if (dt > 0) move(k, i, s, dt);

        const length = fishLength(k);
        const { img, shadow } = loaded;

        ctx.save();
        ctx.translate(s.x + length * 0.07, s.y + length * 0.1);
        ctx.rotate(s.heading);
        drawFish(shadow, img.naturalWidth, img.naturalHeight, length, s.beat, s.effort, s.bend);
        ctx.restore();

        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.heading);
        drawFish(img, img.naturalWidth, img.naturalHeight, length, s.beat, s.effort, s.bend);
        ctx.restore();
      });

      // Food floats on the surface, above the fish. Uneaten pellets fade after a while.
      pellets = pellets.filter((p) => clock - p.born < 60);
      for (const p of pellets) {
        const age = clock - p.lands;
        if (age < 0) continue;
        const grow = Math.min(1, age / 0.18);
        ctx.globalAlpha = Math.min(1, (60 - (clock - p.born)) / 2);
        ctx.fillStyle = SHADOW;
        ctx.beginPath();
        ctx.arc(p.x + 2, p.y + 3, 3.4 * grow, 0, TAU);
        ctx.fill();
        ctx.fillStyle = PELLET;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.4 * grow, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      rings = rings.filter((r) => clock - r.born < r.life);
      ctx.lineWidth = 1.6;
      for (const r of rings) {
        const p = (clock - r.born) / r.life;
        if (p < 0) continue;
        const out = 1 - (1 - p) ** 2;
        ctx.strokeStyle = `rgba(${RING}, ${0.7 * (1 - p)})`;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 3 + (r.reach - 3) * out, 0, TAU);
        ctx.stroke();
      }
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

    /** A click on open water (not on a link, button or selected text) drops food. */
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || !(e.target instanceof Element)) return;
      if (e.target.closest('a, button, input, textarea, select, summary, label, [role="button"]')) return;
      if (window.getSelection()?.isCollapsed === false) return;
      ring(e.clientX, e.clientY, 34, 1.5);
      if (pellets.length >= 8) pellets.shift();
      pellets.push({ x: e.clientX, y: e.clientY, lands: clock + 0.1, born: clock, taker: null });
    };

    /** The mouse leaves a ring every so often as it crosses the water. */
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      if (trailX >= 0 && Math.hypot(e.clientX - trailX, e.clientY - trailY) < 54) return;
      trailX = e.clientX;
      trailY = e.clientY;
      ring(e.clientX, e.clientY, 24, 1.3);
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
    if (!still) {
      window.addEventListener('click', onClick);
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('click', onClick);
      window.removeEventListener('pointermove', onPointerMove);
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
