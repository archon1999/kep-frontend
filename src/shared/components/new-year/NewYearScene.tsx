import { type ReactNode, useEffect, useRef } from 'react';
import { useTheme } from '@mui/material';
import './new-year.css';
import { type Colors, type SceneBox, durations, paintHeaderTrim, paints } from './newYearPaint';
import { useNewYear } from './newYearPreferences';

type Placement = 'trim' | 'landing' | 'dashboard' | 'detail' | 'preview';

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
    let lastDraw = -Infinity;
    let box: SceneBox;
    let palette: Colors;
    let disposed = false;
    const duration = durations[kind];
    const staticView = () => motion.matches || placement === 'preview';

    function render(time: number) {
      if (!box || !ctx) return;
      ctx.clearRect(0, 0, box.w, box.h);
      ctx.save();
      const still = staticView();
      const position = still ? 0 : time;
      const moving = !still && time < duration;
      if (placement === 'trim') paintHeaderTrim(ctx, box, palette, kind, position, moving);
      else {
        if (kind === 'lights' && placement !== 'landing') ctx.translate(0, box.h * 0.32);
        paints[kind](ctx, box, palette, position, moving);
      }
      ctx.restore();
    }
    function tick(now: number) {
      frame = 0;
      if (disposed || !isVisible || document.hidden || !started) return;
      if (staticView()) {
        stop();
        render(0);
        return;
      }
      const time = elapsed + Math.max(0, now - started);
      if (now - lastDraw >= 1000 / 24 || time >= duration) {
        render(time);
        lastDraw = now;
      }
      if (time < duration) frame = requestAnimationFrame(tick);
      else {
        elapsed = duration;
        started = 0;
      }
    }
    function stop() {
      if (started) elapsed += performance.now() - started;
      started = 0;
      cancelAnimationFrame(frame);
      frame = 0;
    }
    function refresh() {
      if (disposed || !canvas || !ctx) return;
      stop();
      const { width: w, height: h } = canvas.getBoundingClientRect();
      if (!w || !h) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.round(w * ratio),
        height = Math.round(h * ratio);
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      ctx.setTransform(width / w, 0, 0, height / h, 0, 0);
      const css = getComputedStyle(canvas);
      const token = (key: string) => css.getPropertyValue(key).trim();
      palette = {
        gold: token('--kep-logo-sand'),
        ice: token('--kep-logo-ice'),
        pine: token('--kep-logo-mid'),
        frost: token('--kep-muted'),
        ink: token('--kep-text'),
      };
      box = sceneBox(w, h, placement);
      if (document.hidden || !isVisible) return;
      render(elapsed);
      if (!staticView() && elapsed < duration) {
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

  if (!effect) return children ?? null;
  return (
    <canvas
      className={'kep-new-year-art kep-new-year-' + placement}
      ref={canvasRef}
      aria-hidden="true"
      data-new-year-effect={effect}
    />
  );
}
