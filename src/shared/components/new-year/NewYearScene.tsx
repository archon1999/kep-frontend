import { type ReactNode, Suspense, lazy, useEffect, useRef } from 'react';
import { useTheme } from '@mui/material';
import './new-year.css';
import type { Colors, SceneBox } from './newYearDrawing';
import { accents, paints, revealTime } from './newYearPaint';
import { type NewYearEffect, useNewYear } from './newYearPreferences';
import { viewportAccents, viewportPaints } from './newYearViewport';

type Placement = 'viewport' | 'landing' | 'dashboard' | 'detail' | 'preview';
const InteractiveViewport = lazy(() => import('./NewYearInteractiveViewport'));

function sceneBox(w: number, h: number, placement: Placement): SceneBox {
  if (placement === 'landing') {
    const size = w < 540 ? Math.min(58, w * 0.16) : Math.min(151, w * 0.145);
    const inset = Math.min(32, w * 0.025);
    return { w, h, bay: { x: w - size - inset, y: w < 540 ? 2 : 14, w: size, h: size } };
  }
  return { w, h, bay: { x: 0, y: 0, w, h } };
}

export default function NewYearScene({
  placement,
  children,
}: {
  placement: Placement;
  children?: ReactNode;
}) {
  const { effect, revision } = useNewYear();
  if (!effect || (effect === 'lights' && placement !== 'viewport' && placement !== 'preview'))
    return children ?? null;

  const painted = effect !== 'snow' || placement !== 'viewport';
  return (
    <>
      {painted && <PaintedScene placement={placement} effect={effect} revision={revision} />}
      {placement === 'viewport' && (
        <Suspense fallback={null}>
          <InteractiveViewport />
        </Suspense>
      )}
    </>
  );
}

function PaintedScene({
  placement,
  effect,
  revision,
}: {
  placement: Placement;
  effect: NewYearEffect;
  revision: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const theme = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!effect || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const kind = effect;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let isVisible = false;
    let elapsed = 0;
    let started = 0;
    let frame = 0;
    let timer = 0;
    let box: SceneBox;
    let palette: Colors;
    let backdrop: HTMLCanvasElement | undefined;
    let disposed = false;
    const layered = kind === 'tree' || kind === 'frost';
    const fullPage = placement === 'viewport';
    const paint = (fullPage ? viewportPaints : paints)[kind];
    const frameMs = 1000 / (layered ? 15 : 24);

    function render(time: number) {
      if (!box || !ctx || !canvas) return;
      ctx.clearRect(0, 0, box.w, box.h);
      ctx.save();
      const still = motion.matches;
      const position = still ? 0 : time;
      if (layered) {
        // Once the tree or ice has grown, only its lights need repainting.
        if (!still && time >= revealTime[kind] && !backdrop) {
          const layer = document.createElement('canvas');
          layer.width = canvas.width;
          layer.height = canvas.height;
          const base = layer.getContext('2d');
          if (base) {
            base.setTransform(layer.width / box.w, 0, 0, layer.height / box.h, 0, 0);
            paint(base, box, palette, 0, false);
            backdrop = layer;
          }
        }
        if (backdrop) ctx.drawImage(backdrop, 0, 0, box.w, box.h);
        else paint(ctx, box, palette, position, !still);
        (fullPage ? viewportAccents : accents)[kind](ctx, box, palette, position, !still);
      } else {
        paint(ctx, box, palette, position, !still);
      }
      ctx.restore();
    }
    function tick(now: number) {
      frame = 0;
      if (disposed || !isVisible || document.hidden || !started) return;
      if (motion.matches) {
        stop();
        render(0);
        return;
      }
      render(elapsed + Math.max(0, now - started));
      timer = window.setTimeout(() => {
        frame = requestAnimationFrame(tick);
      }, frameMs - 8);
    }
    function stop() {
      if (started) elapsed += performance.now() - started;
      started = 0;
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      frame = 0;
    }
    function refresh() {
      if (disposed || !canvas || !ctx) return;
      stop();
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      backdrop = undefined;
      const ratio = Math.min(
        window.devicePixelRatio || 1,
        fullPage ? Math.min(1.5, Math.sqrt(1600000 / (w * h))) : 2,
      );
      const width = Math.round(w * ratio),
        height = Math.round(h * ratio);
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      ctx.setTransform(width / w, 0, 0, height / h, 0, 0);
      const css = getComputedStyle(canvas);
      const token = (key: string) => css.getPropertyValue(key).trim();
      palette = {
        gold: token(kind === 'lights' ? '--kep-lamp-amber' : '--kep-winter-gold'),
        ice: token(kind === 'lights' ? '--kep-lamp-aqua' : '--kep-winter-ice'),
        pine: token(kind === 'lights' ? '--kep-lamp-sage' : '--kep-winter-pine'),
        frost: token('--kep-muted'),
        ink: token('--kep-text'),
      };
      box = sceneBox(w, h, placement);
      if (document.hidden || !isVisible) return;
      render(elapsed);
      if (!motion.matches) {
        started = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }

    const size = new ResizeObserver(refresh);
    size.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      refresh();
    });
    visibility.observe(canvas);
    const scheme = new MutationObserver(refresh);
    scheme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-kep-color-scheme', 'style', 'class'],
    });
    motion.addEventListener('change', refresh);
    document.addEventListener('visibilitychange', refresh);
    if (effect === 'tree')
      void document.fonts
        ?.load('12px "JetBrains Mono"')
        .then(refresh)
        .catch(() => {});
    return () => {
      disposed = true;
      stop();
      size.disconnect();
      visibility.disconnect();
      scheme.disconnect();
      document.removeEventListener('visibilitychange', refresh);
      motion.removeEventListener('change', refresh);
    };
  }, [effect, revision, placement, theme]);

  return (
    <canvas
      className={'kep-new-year-art kep-new-year-' + placement}
      ref={canvasRef}
      aria-hidden="true"
      data-new-year-effect={effect}
    />
  );
}
