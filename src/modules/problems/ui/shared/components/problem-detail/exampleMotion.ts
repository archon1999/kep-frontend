// Each picture references reusable shapes. Matching IDs move between pictures.
interface Shape {
  id: string;
  p: number[];
  path?: boolean;
  fill?: string;
  stroke?: string;
  width?: number;
  radius?: number;
  text?: string;
  ink?: string;
  size?: number;
  typeface?: 'metric' | 'code' | 'label';
}

export interface ExampleMotion {
  height: number;
  stepMs: number;
  parts: Shape[];
  pictures: number[][];
}

export interface ExampleAppearance {
  fontFamily: string;
  color: (swatch: string, fill?: string) => string;
}

type PlaybackState = 'play' | 'pause' | 'replay';

function validIndex(i: number, size: number) {
  return Number.isInteger(i) && i >= 0 && i < size;
}

function validShape(shape: Shape) {
  if (!shape || typeof shape.id !== 'string' || !Array.isArray(shape.p)) return false;
  if (shape.path ? shape.p.length < 4 : ![2, 4].includes(shape.p.length)) return false;
  if (
    shape.p.length > 80 ||
    shape.p.length % 2 ||
    !shape.p.every((x) => Number.isFinite(x) && Math.abs(x) <= 1200)
  )
    return false;
  if (shape.text !== undefined && (typeof shape.text !== 'string' || shape.text.length > 120))
    return false;
  return (
    [shape.fill, shape.stroke, shape.ink].every(
      (s) => s === undefined || (typeof s === 'string' && /^#[\da-f]{6}([\da-f]{2})?$/i.test(s)),
    ) &&
    [shape.width, shape.radius, shape.size].every(
      (n) => n === undefined || (Number.isFinite(n) && n > 0 && n <= 120),
    )
  );
}

export function isMotion(motion: ExampleMotion): boolean {
  return Boolean(
    motion &&
    Number.isInteger(motion.height) &&
    motion.height >= 80 &&
    motion.height <= 400 &&
    Number.isFinite(motion.stepMs) &&
    motion.stepMs >= 100 &&
    motion.stepMs <= 2500 &&
    Array.isArray(motion.parts) &&
    motion.parts.length <= 2048 &&
    motion.parts.every(validShape) &&
    Array.isArray(motion.pictures) &&
    motion.pictures.length <= 1024 &&
    motion.pictures.every(
      (pic) =>
        Array.isArray(pic) &&
        pic.length <= 100 &&
        pic.every((i) => validIndex(i, motion.parts.length)),
    ),
  );
}

export function validClip(clip: number[] | undefined, motion: ExampleMotion): clip is number[] {
  return (
    Array.isArray(clip) &&
    clip.length >= 2 &&
    clip.length <= 100 &&
    clip.every((i) => validIndex(i, motion.pictures.length))
  );
}

function drawShape(
  ctx: CanvasRenderingContext2D,
  shape: Shape,
  p: number[],
  alpha: number,
  font: string,
) {
  if (alpha <= 0) return;
  const [x, y, w, h] = p;
  ctx.globalAlpha = alpha;
  if (shape.path || (w > 0 && h > 0)) {
    ctx.beginPath();
    if (shape.path) {
      ctx.moveTo(x, y);
      for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
      if (shape.fill) ctx.closePath();
    } else {
      ctx.roundRect(x - w / 2, y - h / 2, w, h, shape.radius ?? 0);
    }
    if (shape.fill) {
      ctx.fillStyle = shape.fill;
      ctx.fill();
    }
    if (shape.stroke) {
      ctx.lineWidth = shape.width ?? 2;
      ctx.strokeStyle = shape.stroke;
      ctx.stroke();
    }
  }
  if (shape.text) {
    const metric = shape.typeface === 'metric';
    const code = shape.typeface === 'code';
    const family = metric ? '"Alpha Lyrae", ' + font : code ? '"JetBrains Mono", monospace' : font;
    const weight = metric ? 500 : code ? 400 : 600;
    ctx.font = weight + ' ' + (shape.size ?? 16) + 'px ' + family;
    ctx.fillStyle = shape.ink ?? '#F5F9FF';
    ctx.fillText(shape.text, x, y);
  }
}

function paint(
  ctx: CanvasRenderingContext2D,
  motion: ExampleMotion,
  clip: number[],
  progress: number,
  font: string,
) {
  const t = progress * (clip.length - 1);
  const index = Math.min(Math.floor(t), clip.length - 2);
  const offset = t - index;
  const amount = offset * offset * (3 - 2 * offset);
  const before = new Map(
    motion.pictures[clip[index]].map((i) => [motion.parts[i].id, motion.parts[i]]),
  );
  const next = motion.pictures[clip[index + 1]].map((i) => motion.parts[i]);
  ctx.clearRect(0, 0, 440, motion.height);
  for (const shape of next) {
    const old = before.get(shape.id);
    if (!old || old.path !== shape.path || old.p.length !== shape.p.length) {
      drawShape(ctx, shape, shape.p, amount, font);
      continue;
    }
    before.delete(shape.id);
    const p = shape.p.map((v, i) => old.p[i] + (v - old.p[i]) * amount);
    if (
      old.fill === shape.fill &&
      old.stroke === shape.stroke &&
      old.text === shape.text &&
      old.ink === shape.ink
    ) {
      drawShape(ctx, shape, p, 1, font);
    } else {
      drawShape(ctx, old, p, 1 - amount, font);
      drawShape(ctx, shape, p, amount, font);
    }
  }
  for (const old of before.values()) drawShape(ctx, old, old.p, 1 - amount, font);
}

export function createPlayback(
  canvas: HTMLCanvasElement,
  motion: ExampleMotion,
  clip: number[],
  update: (progress: number, control: PlaybackState) => void,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const scale = Math.min(4, Math.max(2, window.devicePixelRatio || 1));
  canvas.width = 440 * scale;
  canvas.height = motion.height * scale;
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  let scene = motion;
  let font = 'system-ui, sans-serif';
  const duration = motion.stepMs * (clip.length - 1);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let progress = reduced ? 1 : 0;
  let playing = !reduced;
  let visible = false;
  let request = 0;
  let last = 0;
  const render = () => {
    paint(ctx, scene, clip, progress, font);
    update(progress, progress === 1 ? 'replay' : playing ? 'pause' : 'play');
  };

  function tick(time: number) {
    if (last) progress = Math.min(1, progress + Math.min(time - last, 100) / duration);
    last = time;
    if (progress === 1) playing = false;
    render();
    if (playing && visible) request = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(request);
    last = 0;
    render();
    if (visible && playing) request = requestAnimationFrame(tick);
  }

  const observer = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.2;
      sync();
    },
    { threshold: 0.2 },
  );
  observer.observe(canvas);
  const refreshFonts = () => paint(ctx, scene, clip, progress, font);
  document.fonts.addEventListener('loadingdone', refreshFonts);
  sync();
  return {
    // A scheme change repaints the paused frame without restarting the animation.
    setAppearance({ fontFamily, color }: ExampleAppearance) {
      font = fontFamily;
      scene = {
        ...motion,
        parts: motion.parts.map((s) => {
          const fill = s.fill && color(s.fill);
          return {
            ...s,
            fill,
            stroke: s.stroke && color(s.stroke),
            ink: color(s.ink ?? '#F5F9FF', fill),
          };
        }),
      };
      paint(ctx, scene, clip, progress, font);
    },
    toggle() {
      if (progress === 1) progress = 0;
      playing = !playing;
      sync();
    },
    seek(value: number) {
      playing = false;
      progress = Math.min(1, Math.max(0, value));
      sync();
    },
    destroy() {
      observer.disconnect();
      document.fonts.removeEventListener('loadingdone', refreshFonts);
      cancelAnimationFrame(request);
    },
  };
}
