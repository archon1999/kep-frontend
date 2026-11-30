import {
  type Colors,
  type Context,
  type SceneBox,
  accents,
  crystal,
  dot,
  festiveBulb,
  paints,
  sample,
  star,
  wave,
} from './newYearPaint';
import type { NewYearEffect } from './newYearPreferences';

type Painter = (
  ctx: Context,
  box: SceneBox,
  colors: Colors,
  elapsed: number,
  moving: boolean,
) => void;
type ParticleKind = 'tree' | 'snow' | 'lights' | 'frost';

const particles = Array.from({ length: 112 }, (_, i) => ({
  x: (0.19 + i * 0.618034) % 1,
  y: (0.43 + i * 0.754878) % 1,
  depth: sample(i * 3),
  phase: sample(i * 3 + 1) * Math.PI * 2,
}));

function field(ctx: Context, { w, h }: SceneBox, c: Colors, elapsed: number, kind: ParticleKind) {
  const snowfall = kind === 'snow';
  const count = Math.min(
    particles.length,
    Math.max(snowfall ? 30 : 16, Math.round((w * h) / (snowfall ? 13800 : 30500))),
  );
  const time = elapsed / 1000;
  for (let i = 0; i < count; i++) {
    const p = particles[i];
    const shimmer = wave(time * 0.95 + p.phase);
    const sway = Math.sin(time * (0.23 + 0.18 * p.depth) + p.phase);
    const x = p.x * w + sway * (snowfall ? 12 + 14 * p.depth : 8);
    const size = 1.2 + p.depth * 1.7;
    if (snowfall) {
      const y = ((p.y * h + time * (18 + 38 * p.depth)) % (h + 24)) - 12;
      const color = i % 12 === 0 ? c.gold : i % 3 === 0 ? c.ice : c.frost;
      if (i % 5 === 0) crystal(ctx, x, y, 3.7 + p.depth * 4.8, color, 0.69, time * 0.37 + p.phase);
      else if (i % 4 === 0) star(ctx, x, y, 0.8 + p.depth * 0.64, color, 0.65);
      else dot(ctx, x, y, size, color, 0.33 + 0.38 * p.depth);
    } else if (kind === 'tree') {
      const y = h + 12 - ((p.y * h + time * (7 + 12 * p.depth)) % (h + 24));
      const color = i % 3 === 0 ? c.ice : c.gold;
      star(ctx, x, y, 0.58 + p.depth * 0.88, color, 0.28 + shimmer * 0.47);
    } else if (kind === 'frost') {
      const y = p.y * h + sway * 2;
      crystal(
        ctx,
        x,
        y,
        2.4 + (1 + 3.7 * p.depth) * shimmer,
        i % 3 === 0 ? c.frost : c.ice,
        0.22 + shimmer * 0.38,
        p.phase + sway * 0.19,
      );
    } else {
      const y = p.y * h + Math.sin(time * 0.32 + p.phase) * 6;
      const color = i % 4 === 0 ? c.ice : c.gold;
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.04 + shimmer * 0.08;
      ctx.beginPath();
      ctx.arc(x, y, 3 + p.depth * 5 + shimmer * 2, 0, Math.PI * 2);
      ctx.fill();
      dot(ctx, x, y, size, color, 0.22 + shimmer * 0.48);
    }
  }
}

function paintTrees(
  draw: Painter,
  ctx: Context,
  box: SceneBox,
  c: Colors,
  time: number,
  moving: boolean,
) {
  const { w, h } = box;
  const size = Math.min(165, w * 0.21, h * 0.25);
  const places = [
    [0.068, 0.83, 1],
    [0.94, 0.39, 0.82],
  ];
  if (w >= 800) places.push([0.145, 0.87, 0.54]);
  for (const [x, y, scale] of places) {
    const side = size * scale;
    draw(
      ctx,
      { w, h, bay: { x: x * w - side / 2, y: y * h - side / 2, w: side, h: side } },
      c,
      time,
      moving,
    );
  }
}

function paintIce(
  draw: Painter,
  ctx: Context,
  { w, h }: SceneBox,
  c: Colors,
  time: number,
  moving: boolean,
) {
  const scale = Math.min(1.95, Math.max(0.92, Math.min(w, h * 1.65) / 700));
  const width = w / scale,
    height = h / scale;
  const box = { w: width, h: height, bay: { x: 0, y: 0, w: width, h: height } };
  for (const mirrored of [false, true]) {
    ctx.save();
    ctx.translate(mirrored ? w : 0, 0);
    ctx.scale(mirrored ? -scale : scale, scale);
    draw(ctx, box, c, time, moving);
    ctx.restore();
  }
}

function garland(ctx: Context, box: SceneBox, c: Colors, elapsed: number) {
  const { w, h } = box;
  const time = elapsed / 1000;
  // Three cables drape into the viewport from different attachment points.
  const strands = [
    [-0.04, 0.1, 0.17, 0.26, 0.46, -0.035],
    [1.025, 0.14, 0.84, 0.49, 1.035, 0.77],
    [-0.045, 0.65, 0.065, 1.02, 0.38, 1.025],
  ];
  for (const [i, [ax, ay, bx, by, ex, ey]] of strands.entries()) {
    const bendX = bx * w + 3 * Math.sin(time + i);
    const bendY = by * h + 3 * Math.sin(time * 0.8 + i);
    ctx.beginPath();
    ctx.moveTo(ax * w, ay * h);
    ctx.quadraticCurveTo(bendX, bendY, ex * w, ey * h);
    ctx.strokeStyle = c.pine;
    ctx.globalAlpha = 0.53;
    ctx.lineWidth = 1.1;
    ctx.stroke();
    const bulbs = Math.max(4, Math.round(Math.hypot((ex - ax) * w, (ey - ay) * h) / 45));
    for (let j = 0; j < bulbs; j++) {
      const t = (j + 0.5) / bulbs,
        s = 1 - t;
      const x = s * s * ax * w + 2 * s * t * bendX + t * t * ex * w;
      const y = s * s * ay * h + 2 * s * t * bendY + t * t * ey * h;
      festiveBulb(ctx, c, x, y, (t - 0.5) * 0.24, i * 13 + j, time);
    }
  }
  field(ctx, box, c, elapsed, 'lights');
}

export const viewportPaints: Record<NewYearEffect, Painter> = {
  tree: (ctx, box, c, time, moving) => paintTrees(paints.tree, ctx, box, c, time, moving),
  snow: (ctx, box, c, time) => field(ctx, box, c, time, 'snow'),
  lights: garland,
  frost: (ctx, box, c, time, moving) => paintIce(paints.frost, ctx, box, c, time, moving),
  fireworks: (ctx, box, c, time, moving) => paints.fireworks(ctx, box, c, time, moving, true),
};

export const viewportAccents: Record<'tree' | 'frost', Painter> = {
  tree: (ctx, box, c, time, moving) => {
    paintTrees(accents.tree, ctx, box, c, time, moving);
    field(ctx, box, c, time, 'tree');
  },
  frost: (ctx, box, c, time, moving) => {
    paintIce(accents.frost, ctx, box, c, time, moving);
    field(ctx, box, c, time, 'frost');
  },
};
