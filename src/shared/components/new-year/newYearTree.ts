import {
  type Box,
  type Colors,
  type Context,
  type SceneBox,
  clamp,
  dot,
  gleam,
  glow,
  line,
  sample,
  wave,
} from './newYearDrawing';

export const treeRevealMs = 1450;
const tiers = [
  { top: 2, base: 41, half: 42 },
  { top: -15, base: 24, half: 34 },
  { top: -30, base: 5, half: 25 },
  { top: -43, base: -13, half: 16 },
];
const strands = [
  { left: -9, right: 11, y: -26, dip: 5, bulbs: 3 },
  { left: -20, right: 23, y: -7, dip: 8, bulbs: 5 },
  { left: -32, right: 34, y: 15, dip: 11, bulbs: 7 },
];
const rightNeedles = [
  [0.25, 0.29],
  [0.18, 0.29],
  [0.54, 0.58],
  [0.43, 0.58],
  [0.79, 0.8],
  [0.67, 0.8],
  [1, 1],
];
const leftNeedles = [...rightNeedles].reverse();

function treeFrame(ctx: Context, b: Box) {
  const scale = Math.min(b.w / 100, b.h / 122);
  ctx.translate(b.x + b.w / 2, b.y + b.h / 2);
  ctx.scale(scale, scale);
  return scale;
}

function bough(
  ctx: Context,
  c: Colors,
  { top, base, half }: (typeof tiers)[number],
  distant: boolean,
) {
  const height = base - top;
  // Square needles on the silhouette keep the fir legible at icon size.
  ctx.beginPath();
  ctx.moveTo(0, top);
  for (const side of [1, -1]) {
    const edge = side > 0 ? rightNeedles : leftNeedles;
    for (const [x, y] of edge) ctx.lineTo(side * half * x, top + height * y);
    if (side > 0) {
      ctx.lineTo(half * 0.56, base - 3);
      ctx.lineTo(half * 0.61, base);
      ctx.lineTo(0, base - 2.5);
      ctx.lineTo(-half * 0.61, base);
      ctx.lineTo(-half * 0.56, base - 3);
    }
  }
  ctx.closePath();
  ctx.fillStyle = c.pine;
  ctx.globalAlpha = distant ? 0.45 : 0.93;
  ctx.fill();
  if (distant) return;
  ctx.save();
  ctx.clip();
  ctx.fillStyle = c.ice;
  ctx.globalAlpha = 0.36;
  ctx.beginPath();
  ctx.moveTo(0, top);
  ctx.lineTo(half * 1.08, base + 2);
  ctx.lineTo(half * 0.15, base + 2);
  ctx.lineTo(half * 0.24, top + height * 0.7);
  ctx.lineTo(half * 0.1, top + height * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  line(ctx, -half * 0.98, base - 0.2, -half * 0.67, base - 1.8, c.ice, 0.85, 1.45);
  line(ctx, half * 0.69, base - 1.65, half * 0.98, base - 0.2, c.ice, 0.64, 1.15);
}

function topper(ctx: Context, c: Colors, shimmer: number) {
  const y = -49.5;
  glow(ctx, 0, y, 11 + shimmer * 2, c.gold, 0.27 + shimmer * 0.15);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? 6.8 : 3.0;
    const x = r * Math.cos(angle),
      py = y + r * Math.sin(angle);
    if (i === 0) ctx.moveTo(x, py);
    else ctx.lineTo(x, py);
  }
  ctx.closePath();
  ctx.fillStyle = c.gold;
  ctx.globalAlpha = 0.97;
  ctx.fill();
  gleam(ctx, -0.6, y - 1.2, 2.6, c.ink, 0.65 + shimmer * 0.28);
}

export function tree(
  ctx: Context,
  { bay }: SceneBox,
  c: Colors,
  elapsed: number,
  moving: boolean,
  distant = false,
) {
  const progress = moving ? clamp(elapsed / treeRevealMs) : 1;
  ctx.save();
  const scale = treeFrame(ctx, bay);
  ctx.beginPath();
  ctx.rect(-51, 56 - 114 * progress, 102, 116 * progress);
  ctx.clip();
  ctx.fillStyle = distant ? c.pine : c.gold;
  ctx.globalAlpha = distant ? 0.42 : 0.81;
  ctx.fillRect(-4, 33, 8, 17);
  for (const tier of tiers) bough(ctx, c, tier, distant);
  if (distant) {
    ctx.restore();
    return;
  }
  line(ctx, -2, 43, -2, 49, c.ink, 0.64, 1.4);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = c.ink;
  ctx.globalAlpha = 0.84;
  if (scale > 0.62) {
    ctx.font = '600 8px "JetBrains Mono", monospace';
    ctx.fillText('{}', -2, -14);
    ctx.fillText('</>', 3, 8);
    ctx.fillText('[01]', -4, 32);
  } else {
    ctx.font = '700 14px "JetBrains Mono", monospace';
    ctx.fillText('<>', -1, 32);
  }
  for (const strand of strands) {
    ctx.beginPath();
    ctx.moveTo(strand.left, strand.y);
    ctx.quadraticCurveTo(
      (strand.left + strand.right) / 2,
      strand.y + 2 * strand.dip,
      strand.right,
      strand.y - 2,
    );
    ctx.strokeStyle = c.gold;
    ctx.globalAlpha = 0.73;
    ctx.lineWidth = 1.05;
    ctx.stroke();
  }
  line(ctx, -21, 51, 21, 51, c.ice, 0.68, 1.5);
  dot(ctx, -25, 51, 2.1, c.frost, 0.7);
  dot(ctx, 25, 51, 2.1, c.frost, 0.7);
  ctx.restore();
}

export function treeLights(
  ctx: Context,
  { bay }: SceneBox,
  c: Colors,
  elapsed: number,
  moving: boolean,
) {
  const reveal = moving ? clamp(elapsed / treeRevealMs) : 1;
  const time = elapsed / 1000;
  ctx.save();
  treeFrame(ctx, bay);
  for (const [row, strand] of strands.entries()) {
    for (let i = 0; i < strand.bulbs; i++) {
      const t = (i + 0.5) / strand.bulbs;
      const x = strand.left + (strand.right - strand.left) * t;
      const y = strand.y + 4 * strand.dip * t * (1 - t) - 2 * t * t;
      if (y < 56 - 114 * reveal) continue;
      const strength = moving ? wave(time * 1.75 - i * 0.88 - row * 0.98) : 0.68;
      const color = (i + row) % 3 === 1 ? c.ice : c.gold;
      glow(ctx, x, y, 3.8 + strength * 1.6, color, 0.16 + 0.18 * strength);
      dot(ctx, x, y, 2.05 + strength * 0.6, color, 0.79 + 0.21 * strength);
      if (strength > 0.76) gleam(ctx, x, y, 3.5, color, (strength - 0.76) * 3.1);
    }
  }
  if (reveal > 0.91) topper(ctx, c, moving ? wave(time * 1.2) : 0.72);
  ctx.restore();
}

export function treeSparks(ctx: Context, { w, h }: SceneBox, c: Colors, elapsed: number) {
  const count = Math.min(38, Math.max(12, Math.round((w * h) / 35000)));
  const time = elapsed / 1000;
  for (let i = 0; i < count; i++) {
    const seed = sample(i + 47);
    const x = w * ((0.13 + i * 0.618034) % 1) + 7 * Math.sin(time * 0.36 + i);
    const y = h + 8 - ((((0.29 + i * 0.754878) % 1) * h + time * (5 + 9 * seed)) % (h + 16));
    const intensity = wave(time * 0.86 + i * 2.5) ** 2;
    const color = i % 4 === 1 ? c.ice : c.gold;
    if (i % 3 === 0) gleam(ctx, x, y, 1.7 + 1.7 * intensity, color, 0.18 + 0.48 * intensity);
    else dot(ctx, x, y, 1.25 + seed, color, 0.22 + 0.42 * intensity);
  }
}
