import {
  type Colors,
  type Context,
  type SceneBox,
  clamp,
  dot,
  gleam,
  glow,
  line,
  sample,
} from './newYearDrawing';

const displays = [
  { shape: 'willow', color: 'gold', arms: 25, size: 1, period: 6150, offset: 2590 },
  { shape: 'bloom', color: 'ice', arms: 24, size: 0.81, period: 4930, offset: 580 },
  { shape: 'ring', color: 'pine', arms: 22, size: 0.69, period: 5460, offset: 3820 },
] as const;
const sites = [
  [0.19, 0.32],
  [0.75, 0.26],
  [0.65, 0.62],
  [0.29, 0.63],
  [0.47, 0.27],
  [0.83, 0.5],
] as const;

export function fireworks(
  ctx: Context,
  { bay: b }: SceneBox,
  c: Colors,
  elapsed: number,
  moving: boolean,
  panoramic = false,
) {
  const size = panoramic ? Math.min(145, b.w * 0.185, b.h * 0.205) : Math.min(b.w * 0.3, b.h * 0.3);
  const tiny = size < 24;
  ctx.save();
  ctx.beginPath();
  ctx.rect(b.x, b.y, b.w, b.h);
  ctx.clip();
  ctx.lineCap = 'round';
  for (const [k, display] of displays.entries()) {
    const sequence = (elapsed + display.offset) / display.period;
    const cycle = Math.floor(sequence);
    const t = moving ? sequence - cycle : [0.52, 0.72, 0.49][k];
    const [u, v] = sites[(k * 2 + cycle) % sites.length];
    const x = b.x + u * b.w,
      y = b.y + v * b.h;
    const color = c[display.color];
    const radius = size * display.size;
    if (t < 0.3) {
      const lift = 1 - (1 - t / 0.3) ** 1.5;
      const distance = Math.min(b.h * 0.39, radius * 2);
      const drift = radius * (k % 2 ? 0.29 : -0.24);
      const tipX = x + drift * (1 - lift),
        tipY = y + distance * (1 - lift);
      const tail = Math.min(lift, 0.18);
      line(
        ctx,
        tipX + drift * tail,
        tipY + distance * tail,
        tipX,
        tipY,
        color,
        0.45,
        tiny ? 0.7 : 1.3,
      );
      for (let n = 1; n <= 3; n++) {
        const back = Math.min(lift, tail * (1 + n * 0.25));
        dot(
          ctx,
          x + drift * (1 - lift + back) + Math.sin(n + k) * n * 0.4,
          y + distance * (1 - lift + back),
          tiny ? 1 : 1.8,
          color,
          0.38 / n,
        );
      }
      glow(ctx, tipX, tipY, tiny ? 2.4 : 5, color, 0.32);
      gleam(ctx, tipX, tipY, tiny ? 1.9 : 3.15, c.gold, 0.92);
      continue;
    }
    const phase = clamp((t - 0.3) / 0.7);
    const afterglow = (1 - phase) ** 0.66;
    const core = clamp(1 - phase / 0.34);
    if (core > 0) {
      glow(ctx, x, y, (tiny ? 4 : 10) * (1 + core * 0.35), color, core * 0.55);
      gleam(ctx, x, y, (tiny ? 2.2 : 5.5) * core, c.ink, 0.79 * core);
    }
    const arms = tiny ? Math.round(display.arms * 0.61) : display.arms;
    const ring = display.shape === 'ring',
      willow = display.shape === 'willow';
    const duration = willow ? 0.235 : ring ? 0.1 : 0.155;
    for (let a = 0; a < arms; a++) {
      const seed = sample(123 + k * 134 + a * 7);
      const inner = !ring && a % 3 === 1;
      const angle =
        (2 * Math.PI * (a + (ring ? 0 : (seed - 0.5) * 0.36))) / arms + cycle * 0.38 + k * 0.63;
      const ray = radius * (ring ? 0.94 : inner ? 0.46 + seed * 0.18 : 0.76 + seed * 0.27);
      const dx = Math.cos(angle) * ray;
      const dy = Math.sin(angle) * ray * (ring ? 0.72 : 1);
      const gravity = radius * (willow ? 0.94 : ring ? 0.21 : 0.47) * (0.72 + 0.38 * seed);
      const curl = (seed - 0.5) * radius * (willow ? 0.28 : 0.12);
      const life = clamp(phase * (0.92 + 0.14 * seed));
      const tint = inner ? (willow ? c.ice : c.gold) : color;
      const shine = afterglow * (0.7 + 0.3 * seed);
      const segments = tiny ? 2 : 3;
      let lastX = x,
        lastY = y;
      for (let j = 0; j <= segments; j++) {
        const age = Math.max(0, life - duration * (1 - j / segments));
        const spread = 1 - (1 - age) ** 2.8;
        const px = x + dx * spread + curl * age * age;
        const py = y + dy * spread + gravity * age * age;
        if (j)
          line(
            ctx,
            lastX,
            lastY,
            px,
            py,
            tint,
            shine * (0.14 + (0.54 * j) / segments),
            tiny ? 0.73 : willow ? 1.42 : 1.17,
          );
        lastX = px;
        lastY = py;
      }
      dot(ctx, lastX, lastY, (tiny ? 1.15 : 1.7) + 0.7 * seed, tint, shine);
      if (a % 6 === 0) {
        const twinkle = Math.sin(life * 9 + seed * 5) ** 2;
        gleam(ctx, lastX, lastY, (tiny ? 1.5 : 3.0) * (0.65 + twinkle), c.gold, shine * twinkle);
      }
      if (!tiny && life > 0.4 && a % 4 === 0) {
        dot(ctx, lastX - curl * 0.05, lastY + 3 + gravity * life * 0.16, 1.3, tint, shine * 0.72);
      }
    }
  }
  ctx.restore();
}
