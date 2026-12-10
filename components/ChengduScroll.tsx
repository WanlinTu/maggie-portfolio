'use client';
import { useEffect, useRef } from 'react';
import { sitePath } from '@/lib/site-path';

/* Chengdu handscroll footer: a painted strip that opens a full-screen deep-zoom view (OpenSeadragon, loaded on first use). */
const MASTER = { width: 9792, height: 1668, tile: 1024, overlap: 1, format: 'webp' };
const BASE = '/chengdu-scroll/';
const MAX_PX_RATIO = 1; // at full zoom one master pixel = one CSS pixel (4x the original image)

/* eslint-disable @typescript-eslint/no-explicit-any */
declare global { interface Window { OpenSeadragon?: any } }

export default function ChengduScroll() {
  const dlgRef = useRef<HTMLDialogElement>(null);
  const stripRef = useRef<HTMLButtonElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const api = useRef<{ open: (cx: number) => void; warm: () => void } | null>(null);

  useEffect(() => {
    const dlg = dlgRef.current!, wrap = wrapRef.current!;
    const q = (id: string) => dlg.querySelector<HTMLElement>(`[data-cs="${id}"]`)!;
    const hint = q('hint'), level = q('level'), zin = q('in') as HTMLButtonElement, zout = q('out') as HTMLButtonElement;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let viewer: any = null, startX = 0.5, loading: (() => void)[] | null = null, hintTimer = 0;

    const source = () => ({ Image: { xmlns: 'http://schemas.microsoft.com/deepzoom/2008', Url: sitePath(BASE + 'tiles/paper_files/'),
      Format: MASTER.format, Overlap: String(MASTER.overlap), TileSize: String(MASTER.tile),
      Size: { Width: String(MASTER.width), Height: String(MASTER.height) } } });
    // Home view: the scroll fills the window height and you travel sideways, like unrolling a handscroll.
    const homeBounds = (cx: number) => {
      const aspect = MASTER.height / MASTER.width, box = viewer.container.getBoundingClientRect();
      const w = Math.min(1, aspect * box.width / Math.max(box.height, 1));
      const x = Math.min(Math.max(cx - w / 2, 0), 1 - w);
      return new window.OpenSeadragon.Rect(x, 0, w, aspect);
    };
    const goHome = (immediate: boolean) => viewer.viewport.fitBounds(homeBounds(startX), immediate);
    const refresh = () => {
      if (!viewer || !viewer.world.getItemCount()) return;
      const vp = viewer.viewport, z = vp.getZoom(true);
      level.textContent = (vp.viewportToImageZoom(z) * 4).toFixed(1).replace(/\.0$/, '') + '× original';
      zin.disabled = z >= vp.getMaxZoom() * 0.995;
      zout.disabled = z <= vp.getMinZoom() * 1.005;
    };
    const build = () => {
      viewer = window.OpenSeadragon({
        element: q('osd'), tileSources: source(),
        showNavigationControl: false, showNavigator: true, navigatorElement: q('nav'),
        navigatorBackground: '#ffffff', navigatorDisplayRegionColor: '#b23a2e', navigatorAutoFade: false,
        crossOriginPolicy: false, imageLoaderLimit: 6, immediateRender: false, blendTime: calm ? 0 : 0.25,
        animationTime: calm ? 0 : 0.9, springStiffness: 7, visibilityRatio: 1, constrainDuringPan: true,
        minZoomImageRatio: 1, maxZoomPixelRatio: MAX_PX_RATIO, zoomPerClick: 1.6, zoomPerScroll: 1.25,
        gestureSettingsMouse: { clickToZoom: false, dblClickToZoom: true, scrollToZoom: true, flickEnabled: !calm },
        gestureSettingsTouch: { clickToZoom: false, dblClickToZoom: true, pinchToZoom: true, flickEnabled: !calm, flickMomentum: 0.3 },
        gestureSettingsPen: { clickToZoom: false, dblClickToZoom: true },
      });
      viewer.addHandler('open', () => { goHome(true); refresh(); viewer.canvas.focus(); });
      viewer.addHandler('animation', refresh);
      viewer.addHandler('resize', refresh);
      ['canvas-drag', 'canvas-scroll', 'canvas-pinch', 'canvas-key'].forEach((e) => viewer.addHandler(e, () => hint.classList.add('cs-gone')));
      viewer.addHandler('canvas-key', (ev: any) => { if (ev.originalEvent.key === '0') { goHome(false); ev.preventDefaultAction = true; } });
    };
    const loadViewer = (done?: () => void) => {
      if (window.OpenSeadragon) { done?.(); return; }
      if (!loading) {
        const queue: (() => void)[] = []; loading = queue;
        const sc = document.createElement('script'); sc.src = sitePath(BASE + 'vendor/openseadragon.min.js');
        sc.onload = () => queue.forEach((f) => f());
        sc.onerror = () => { hint.textContent = 'The viewer could not load. Close and try again.'; hint.classList.remove('cs-gone'); loading = null; };
        document.head.appendChild(sc);
      }
      if (done) loading.push(done);
    };
    api.current = {
      warm: () => loadViewer(),
      open: (cx: number) => {
        startX = cx; hint.classList.remove('cs-gone');
        if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
        loadViewer(() => { if (!viewer && dlg.open) build(); });
        window.clearTimeout(hintTimer); hintTimer = window.setTimeout(() => hint.classList.add('cs-gone'), 6000);
      },
    };
    const onIn = () => { viewer?.viewport.zoomBy(1.6); viewer?.viewport.applyConstraints(); };
    const onOut = () => { viewer?.viewport.zoomBy(1 / 1.6); viewer?.viewport.applyConstraints(); };
    const onReset = () => viewer && goHome(false);
    const onClose = () => { if (viewer) { viewer.destroy(); viewer = null; } stripRef.current?.focus({ preventScroll: true }); };
    zin.addEventListener('click', onIn); zout.addEventListener('click', onOut); q('reset').addEventListener('click', onReset);
    dlg.addEventListener('close', onClose);
    // on narrow screens the strip is wider than the window: start it at the old-town pavilions rather than the far left
    const raf = requestAnimationFrame(() => { if (wrap.scrollWidth > wrap.clientWidth) wrap.scrollLeft = (wrap.scrollWidth - wrap.clientWidth) * 0.52; });
    return () => {
      cancelAnimationFrame(raf); window.clearTimeout(hintTimer);
      zin.removeEventListener('click', onIn); zout.removeEventListener('click', onOut); q('reset').removeEventListener('click', onReset);
      dlg.removeEventListener('close', onClose);
      if (viewer) { viewer.destroy(); viewer = null; }
    };
  }, []);

  const onStrip = (e: React.MouseEvent) => {
    const r = imgRef.current!.getBoundingClientRect();
    const cx = e.detail === 0 ? 0.5 : (e.clientX - r.left) / r.width; // keyboard activation opens mid-scroll
    api.current?.open(Math.min(Math.max(cx, 0), 1));
  };
  const warm = () => api.current?.warm();

  return (
    <>
      <footer className="cs-foot">
        <div className="cs-cap"><b>成都 · Chengdu</b><span id="cs-hint">Tap or click the scroll to explore</span></div>
        <div className="cs-wrap" ref={wrapRef}>
          <button className="cs-strip" ref={stripRef} type="button" aria-haspopup="dialog" aria-describedby="cs-hint"
            aria-label="Explore the Chengdu panorama: opens a zoomable view of the illustration"
            onClick={onStrip} onPointerEnter={warm} onFocus={warm} onTouchStart={warm}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img ref={imgRef} src={sitePath(BASE + 'img/strip-paper.webp')} width={2448} height={417} decoding="async" loading="lazy"
              alt="Hand-painted style panorama of Chengdu: grey-tiled Western Sichuan houses and pavilions along the Jinjiang River, the Anshun covered bridge, and a modern skyline behind." />
          </button>
        </div>
      </footer>
      <dialog className="cs-explore" ref={dlgRef} aria-label="Chengdu panorama, zoomable view">
        <div className="cs-osd" data-cs="osd" role="application" aria-label="Chengdu panorama. Drag or use arrow keys to move, plus and minus to zoom, zero to reset." />
        <div className="cs-title">锦江长卷<small>Chengdu</small></div>
        <div className="cs-hint" data-cs="hint">Drag to travel · scroll or pinch to zoom</div>
        <div className="cs-nav" data-cs="nav" aria-hidden="true" />
        <div className="cs-level" data-cs="level" aria-live="polite" />
        <div className="cs-ctl" role="toolbar" aria-label="Zoom controls">
          <button type="button" data-cs="out" aria-label="Zoom out"><svg viewBox="0 0 20 20"><path d="M4 10h12" /></svg></button>
          <button type="button" data-cs="in" aria-label="Zoom in"><svg viewBox="0 0 20 20"><path d="M4 10h12M10 4v12" /></svg></button>
          <button type="button" data-cs="reset" aria-label="Reset view"><svg viewBox="0 0 20 20"><path d="M4.5 10a5.5 5.5 0 1 0 1.7-4" /><path d="M4 3.5v3h3" /></svg></button>
        </div>
        <button type="button" className="cs-close" aria-label="Close and return to the page" onClick={() => dlgRef.current?.close()}>
          <svg viewBox="0 0 20 20"><path d="M5 5l10 10M15 5L5 15" /></svg>
        </button>
      </dialog>
    </>
  );
}
