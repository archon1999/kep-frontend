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

// Row runs give each flake a cut-pixel outline at small sizes.
const snowStamps = [
  ['...#...', '.#.#.#.', '..###..', '#######', '..###..', '.#.#.#.', '...#...'],
  ['..#.#..', '#..#..#', '.#.#.#.', '..###..', '.#.#.#.', '#..#..#', '..#.#..'],
  ['..#..', '.###.', '##.##', '.###.', '..#..'],
].map((rows) =>
  rows.flatMap((row, y) =>
    Array.from(row.matchAll(/#+/g), (match) => ({
      x: match.index! - row.length / 2,
      y: y - rows.length / 2,
      width: match[0].length,
    })),
  ),
);

const snowflakes = Array.from({ length: 108 }, (_, i) => ({
  x: (0.18 + i * 0.618034) % 1,
  y: (0.37 + i * 0.754878) % 1,
  depth: sample(i * 3 + 6),
  phase: sample(i * 3 + 7) * 2 * Math.PI,
}));

function snowbank(ctx: Context, b: Box, c: Colors, time: number) {
  const width = Math.min(132, b.w * 0.23);
  const height = Math.min(10, b.h * 0.075);
  const step = Math.max(2, Math.round(width / 24));
  for (const side of [0, 1]) {
    for (let i = 0; i < width; i += step) {
      const t = i / width;
      const swell = 0.52 + 0.36 * wave(i * 0.085 + side * 2.4) + 0.12 * wave(time * 0.21 + 3 * t);
      const depth = Math.round(height * (1 - t) ** 0.8 * swell);
      if (!depth) continue;
      const x = side ? b.x + b.w - i - step : b.x + i;
      ctx.fillStyle = c.ice;
      ctx.globalAlpha = 0.3;
      ctx.fillRect(x, b.y + b.h - depth, step, depth);
      ctx.fillStyle = c.frost;
      ctx.globalAlpha = 0.58;
      ctx.fillRect(x, b.y + b.h - depth, step, 1);
    }
  }
}

export function snow(ctx: Context, { bay: b }: SceneBox, c: Colors, elapsed: number) {
  const small = b.w < 200;
  const time = elapsed / 1000;
  const area = b.w * b.h;
  const count = small
    ? Math.max(9, Math.round(Math.min(b.w, b.h) / 5.3))
    : Math.min(snowflakes.length, Math.max(29, Math.round(area / 13000)));
  const gust = Math.sin(time * 0.31) + 0.39 * Math.sin(time * 0.83 + 0.5);
  const padding = 10;
  ctx.save();
  ctx.beginPath();
  ctx.rect(b.x, b.y, b.w, b.h);
  ctx.clip();
  for (let i = 0; i < count; i++) {
    const flake = snowflakes[i];
    const near = i % 5 === 0,
      middle = i % 5 < 3;
    const speed = (near ? 39 : middle ? 25 : 14) * (small ? 0.42 : 1) * (1 + flake.depth * 0.38);
    const travel = time * speed;
    const y = ((flake.y * (b.h + 2 * padding) + travel) % (b.h + 2 * padding)) - padding;
    const drift = (near ? 11 : middle ? 7 : 4) * (small ? 0.44 : 1);
    const x =
      (((b.w + 2 * padding) * (1 + flake.x) +
        travel * 0.12 +
        drift * (gust + Math.sin(time * 0.72 + flake.phase + y / (small ? 35 : 95)))) %
        (b.w + 2 * padding)) -
      padding;
    const px = b.x + x,
      py = b.y + y;
    const edge = small ? 1 : 0.68 + 0.32 * Math.min(1, Math.abs((2 * x) / b.w - 1) * 1.4);
    if (near) {
      const stamp = snowStamps[(i / 5) % snowStamps.length];
      const unit = (small ? 0.72 : 1.05) + flake.depth * (small ? 0.48 : 1.03);
      const across = unit * (0.62 + 0.38 * Math.abs(Math.cos(time * 0.57 + flake.phase)));
      const tint = i % 15 === 0 ? c.ice : c.frost;
      ctx.fillStyle = tint;
      ctx.globalAlpha = edge * (0.68 + 0.2 * flake.depth);
      for (const run of stamp)
        ctx.fillRect(px + run.x * across, py + run.y * unit, run.width * across, unit);
      dot(ctx, px, py, unit, c.ink, 0.76 * edge);
    } else if (middle) {
      const unit = (small ? 1.25 : 1.55) + flake.depth * 0.6;
      dot(ctx, px, py, unit, c.ice, 0.63 * edge);
      dot(ctx, px - unit, py + unit, unit * 0.7, c.frost, 0.29 * edge);
    } else {
      dot(
        ctx,
        px,
        py,
        (small ? 0.9 : 1.15) + 0.66 * flake.depth,
        c.frost,
        edge * (0.31 + 0.23 * wave(time * 0.64 + flake.phase)),
      );
    }
  }
  snowbank(ctx, b, c, time);
  ctx.restore();
}

export const frostRevealMs = 2150;
const sprays = [
  { angle: 0.22, length: 1, delay: 0 },
  { angle: 0.69, length: 0.82, delay: 0.08 },
  { angle: 1.23, length: 0.72, delay: 0.16 },
];

function iceBlade(
  ctx: Context,
  x: number,
  y: number,
  dx: number,
  dy: number,
  width: number,
  c: Colors,
  strength: number,
) {
  const length = Math.hypot(dx, dy);
  if (length < 0.7) return;
  const nx = (-dy / length) * width,
    ny = (dx / length) * width;
  const mx = x + dx * 0.55,
    my = y + dy * 0.55;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(mx + nx, my + ny);
  ctx.lineTo(x + dx, y + dy);
  ctx.lineTo(mx - nx, my - ny);
  ctx.closePath();
  ctx.fillStyle = c.ice;
  ctx.globalAlpha = strength * 0.46;
  ctx.fill();
  line(ctx, mx + nx, my + ny, x + dx, y + dy, c.ice, strength, Math.min(1.18, 0.53 + width * 0.2));
  line(ctx, x, y, x + dx, y + dy, c.frost, strength * 0.8, 0.7);
}

const corners = [
  { right: false, bottom: false, size: 0.94, twist: 0.03 },
  { right: true, bottom: true, size: 1, twist: -0.04 },
  { right: true, bottom: false, size: 0.52, twist: 0.095 },
  { right: false, bottom: true, size: 0.61, twist: -0.08 },
];

function iceSprays(
  ctx: Context,
  { bay: b }: SceneBox,
  c: Colors,
  elapsed: number,
  moving: boolean,
  glints: boolean,
) {
  const compact = b.w < 200;
  const reach = compact ? Math.min(b.w * 0.47, b.h * 0.59) : Math.min(160, b.w * 0.173, b.h * 0.23);
  const progress = moving ? clamp(elapsed / frostRevealMs) : 1;
  for (let k = 0; k < (compact ? 2 : corners.length); k++) {
    const corner = corners[k];
    ctx.save();
    ctx.translate(b.x + (corner.right ? b.w - 1 : 1), b.y + (corner.bottom ? b.h - 1 : 1));
    ctx.scale(corner.right ? -1 : 1, corner.bottom ? -1 : 1);
    for (const [s, spray] of sprays.entries()) {
      const a = spray.angle + corner.twist;
      const length = reach * corner.size * spray.length;
      const dx = Math.cos(a),
        dy = Math.sin(a);
      const exposed = clamp((progress - spray.delay - k * 0.035) / 0.66);
      if (exposed <= 0) continue;
      if (glints) {
        const beat = moving
          ? (elapsed / (3600 + k * 410 + s * 380) + k * 0.26 + s * 0.34) % 1
          : 0.63;
        if (beat > exposed) continue;
        const shine = Math.sin(beat * Math.PI) ** 2;
        const x = dx * length * beat,
          y = dy * length * beat;
        line(ctx, x - dx * length * 0.06, y - dy * length * 0.06, x, y, c.ice, 0.65 * shine, 1.25);
        gleam(ctx, x, y, (compact ? 1.8 : 2.7) + 2 * shine, c.ink, 0.78 * shine);
        continue;
      }
      iceBlade(
        ctx,
        0,
        0,
        dx * length * exposed,
        dy * length * exposed,
        Math.max(0.7, length * 0.015),
        c,
        0.94,
      );
      const pairs = compact ? 4 : 7;
      for (let j = 1; j <= pairs; j++) {
        const at = 0.1 + (0.77 * j) / (pairs + 1);
        const grow = clamp((exposed - at) / 0.22);
        if (!grow) continue;
        for (const side of [-1, 1]) {
          const seed = sample(j * 4 + s * 21 + k * 17 + side);
          const angle = a + side * (0.72 + seed * 0.22);
          const blade = length * (0.16 + 0.18 * (1 - at)) * (0.73 + 0.27 * seed) * grow;
          const x = dx * length * at,
            y = dy * length * at;
          iceBlade(
            ctx,
            x,
            y,
            blade * Math.cos(angle),
            blade * Math.sin(angle),
            Math.max(0.47, blade * 0.085),
            c,
            0.44 + 0.35 * seed,
          );
          if (blade > 13 && j % 2 === 0) {
            const tip = blade * 0.33;
            iceBlade(
              ctx,
              x + blade * 0.51 * Math.cos(angle),
              y + blade * 0.51 * Math.sin(angle),
              tip * Math.cos(angle + side * 0.74),
              tip * Math.sin(angle + side * 0.74),
              tip * 0.085,
              c,
              0.51,
            );
          }
        }
      }
    }
    ctx.restore();
  }
}

export function frost(ctx: Context, box: SceneBox, c: Colors, elapsed: number, moving: boolean) {
  iceSprays(ctx, box, c, elapsed, moving, false);
}

export function frostGlints(
  ctx: Context,
  box: SceneBox,
  c: Colors,
  elapsed: number,
  moving: boolean,
) {
  iceSprays(ctx, box, c, elapsed, moving, true);
  const b = box.bay,
    compact = b.w < 200;
  const count = compact ? 4 : Math.min(34, Math.max(14, Math.round((b.w + b.h) / 76)));
  const fade = moving ? clamp(elapsed / frostRevealMs) : 1;
  for (let i = 0; i < count; i++) {
    const fraction = (0.11 + i * 0.618034) % 1,
      seed = sample(i + 116);
    const edge = (0.012 + 0.1 * seed * seed) * Math.min(b.w, b.h);
    const x = b.x + (i % 4 === 0 ? edge : i % 4 === 1 ? b.w - edge : fraction * b.w);
    const y = b.y + (i % 4 === 2 ? edge : i % 4 === 3 ? b.h - edge : fraction * b.h);
    const shimmer = moving ? wave(elapsed * 0.00085 + i * 2.1) ** 3 : 0.68;
    const r = (compact ? 1.15 : 2.1) + shimmer * (compact ? 1.4 : 2.6);
    gleam(ctx, x, y, r, c.ice, fade * (0.22 + shimmer * 0.65));
    if (shimmer > 0.75) glow(ctx, x, y, r * 1.3, c.ice, fade * shimmer * 0.26);
  }
}
