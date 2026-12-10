'use client';

import { useEffect, useRef, useState } from 'react';
import type OpenSeadragon from 'openseadragon';
import { sitePath } from '@/lib/site-path';
import styles from './ScrollViewer.module.css';

/** The full painting (detail-enhanced, sky removed onto plain paper): 9792 x 1668 px, cut into 1024 px WebP tiles (Deep Zoom layout). */
const MASTER = { width: 9792, height: 1668, tile: 1024, overlap: 1 };
/** How many times larger than the original 2448 px artwork the master is. */
const SCALE = 4;
/** At full zoom one master pixel covers one CSS pixel. Past that there is no more detail to show. */
const MAX_PIXEL_RATIO = 1;

type Props = {
  /** Where along the scroll to open, 0 (left end) to 1 (right end). */
  startAt: number;
  onClose: () => void;
};

/**
 * Full-screen deep-zoom view of the Chengdu painting.
 *
 * OpenSeadragon and the tiles are fetched only when this mounts, and only the
 * tiles in view are downloaded. The opening view fills the window's height so
 * the visitor travels sideways, the way a handscroll is unrolled.
 */
export default function ScrollViewer({ startAt, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const ribbonRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<OpenSeadragon.Viewer | null>(null);
  const homeRef = useRef<(immediately: boolean) => void>(() => {});
  const [level, setLevel] = useState('');
  const [atMax, setAtMax] = useState(false);
  const [atMin, setAtMin] = useState(false);
  const [hint, setHint] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    const stage = stageRef.current;
    const ribbon = ribbonRef.current;
    if (!dialog || !stage || !ribbon) return;
    if (!dialog.open) dialog.showModal();

    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cancelled = false;
    const hideHint = window.setTimeout(() => setHint(false), 6000);

    import('openseadragon')
      .then(({ default: OSD }) => {
        if (cancelled) return;
        const viewer = OSD({
          element: stage,
          tileSources: {
            Image: {
              xmlns: 'http://schemas.microsoft.com/deepzoom/2008',
              Url: sitePath('/chengdu/tiles/'),
              Format: 'webp',
              Overlap: String(MASTER.overlap),
              TileSize: String(MASTER.tile),
              Size: { Width: String(MASTER.width), Height: String(MASTER.height) },
            },
          } as unknown as OpenSeadragon.TileSourceOptions,
          showNavigationControl: false,
          showNavigator: true,
          navigatorElement: ribbon,
          navigatorBackground: '#FAF8F3',
          navigatorAutoFade: false,
          crossOriginPolicy: false,
          imageLoaderLimit: 6,
          immediateRender: false,
          blendTime: calm ? 0 : 0.25,
          animationTime: calm ? 0 : 0.9,
          springStiffness: 7,
          visibilityRatio: 1,
          constrainDuringPan: true,
          minZoomImageRatio: 1,
          maxZoomPixelRatio: MAX_PIXEL_RATIO,
          zoomPerClick: 1.6,
          zoomPerScroll: 1.25,
          gestureSettingsMouse: { clickToZoom: false, dblClickToZoom: true, scrollToZoom: true, flickEnabled: !calm },
          gestureSettingsTouch: { clickToZoom: false, dblClickToZoom: true, pinchToZoom: true, flickEnabled: !calm, flickMomentum: 0.3 },
          gestureSettingsPen: { clickToZoom: false, dblClickToZoom: true },
        });
        viewerRef.current = viewer;

        const home = (immediately: boolean) => {
          const aspect = MASTER.height / MASTER.width; // the image is 1 wide and `aspect` tall in viewport units
          const box = stage.getBoundingClientRect();
          const width = Math.min(1, (aspect * box.width) / Math.max(box.height, 1));
          const x = Math.min(Math.max(startAt - width / 2, 0), 1 - width);
          viewer.viewport.fitBounds(new OSD.Rect(x, 0, width, aspect), immediately);
        };
        homeRef.current = home;

        const report = () => {
          if (!viewer.world.getItemCount()) return;
          const zoom = viewer.viewport.getZoom(true);
          const ratio = viewer.viewport.viewportToImageZoom(zoom); // CSS pixels per master pixel
          setLevel(`${(ratio * SCALE).toFixed(1).replace(/\.0$/, '')}× original`);
          setAtMax(zoom >= viewer.viewport.getMaxZoom() * 0.995);
          setAtMin(zoom <= viewer.viewport.getMinZoom() * 1.005);
        };

        viewer.addHandler('open', () => { home(true); report(); viewer.canvas.focus(); });
        viewer.addHandler('open-failed', () => setFailed(true));
        viewer.addHandler('animation', report);
        viewer.addHandler('resize', report);
        for (const gesture of ['canvas-drag', 'canvas-scroll', 'canvas-pinch', 'canvas-key'] as const) {
          viewer.addHandler(gesture, () => setHint(false));
        }
        viewer.addHandler('canvas-key', (event) => {
          if ((event.originalEvent as KeyboardEvent).key === '0') { home(false); event.preventDefaultAction = true; }
        });
      })
      .catch(() => { if (!cancelled) setFailed(true); });

    return () => {
      cancelled = true;
      window.clearTimeout(hideHint);
      viewerRef.current?.destroy();
      viewerRef.current = null;
      if (dialog.open) dialog.close();
    };
  }, [startAt]);

  const zoomBy = (factor: number) => {
    const viewport = viewerRef.current?.viewport;
    if (!viewport) return;
    viewport.zoomBy(factor);
    viewport.applyConstraints();
  };

  return (
    <dialog ref={dialogRef} className={styles.viewer} aria-label="Chengdu painting, zoomable view" onClose={onClose}>
      <div
        ref={stageRef}
        className={styles.stage}
        role="application"
        aria-label="Chengdu painting. Drag or use the arrow keys to move, plus and minus to zoom, zero to reset."
      />
      <p className={styles.title}><span lang="zh-Hans">成都长卷</span><span className={styles.sub}>Chengdu</span></p>
      {failed ? <p className={styles.hint} role="alert">The painting could not load. Close this view and try again.</p> : null}
      {!failed && hint ? <p className={styles.hint}>Drag to travel · scroll or pinch to zoom</p> : null}
      <div ref={ribbonRef} className={styles.ribbon} aria-hidden="true" />
      <p className={styles.level} aria-live="polite">{level}</p>
      <div className={styles.controls} role="toolbar" aria-label="Zoom controls">
        <button type="button" onClick={() => zoomBy(1 / 1.6)} disabled={atMin} aria-label="Zoom out">
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12" /></svg>
        </button>
        <button type="button" onClick={() => zoomBy(1.6)} disabled={atMax} aria-label="Zoom in">
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M10 4v12" /></svg>
        </button>
        <button type="button" onClick={() => homeRef.current(false)} aria-label="Reset view">
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 10a5.5 5.5 0 1 0 1.7-4" /><path d="M4 3.5v3h3" /></svg>
        </button>
      </div>
      <button type="button" className={styles.close} onClick={() => dialogRef.current?.close()} aria-label="Close and return to the page">
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" /></svg>
      </button>
    </dialog>
  );
}
