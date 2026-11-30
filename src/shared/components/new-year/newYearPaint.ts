export type Context = CanvasRenderingContext2D;
export type Colors = Record<'gold' | 'ice' | 'pine' | 'frost' | 'ink', string>;
export interface SceneBox {
  w: number;
  h: number;
  bay: { x: number; y: number; w: number; h: number };
}

export const revealTime = { tree: 1450, frost: 1900 } as const;
const clamp = (value: number) => Math.min(1, Math.max(0, value));
export const wave = (angle: number) => (1 + Math.sin(angle)) / 2;
export const sample = (number: number) => {
  const v = Math.sin((number + 1) * 127.13 + 0.73) * 43758.5453;
  return v - Math.floor(v);
};
function line(
  ctx: Context,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  alpha: number,
  width = 1,
) {
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}
export function dot(ctx: Context, x: number, y: number, size: number, color: string, alpha = 1) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), size, size);
}
export function star(ctx: Context, x: number, y: number, unit: number, color: string, alpha = 1) {
  dot(ctx, x, y, unit * 1.8, color, alpha);
  for (const [dx, dy] of [
    [0, -1],
    [0, 1],
    [-1, 0],
    [1, 0],
  ]) {
    dot(ctx, x + dx * unit * 1.8, y + dy * unit * 1.8, unit, color, alpha);
    dot(
      ctx,
      x + dx * unit * 3.3,
      y + dy * unit * 3.3,
      Math.max(1, unit * 0.7),
      color,
      alpha * 0.75,
    );
  }
}
function tree(ctx: Context, box: SceneBox, colors: Colors, elapsed: number, moving: boolean) {
  const b = box.bay;
  const cx = b.x + b.w * 0.5;
  const progress = moving ? clamp(elapsed / revealTime.tree) : 1;
  if (Math.min(b.w, b.h) < 80) {
    const rows = ['∧', '/\\', '/{}\\', '/: \\', '/{*}\\', '/{::}\\', '||'];
    const step = Math.min(7.4, (b.h - 8) / 8);
    const top = b.y + (b.h - step * 7) / 2;
    if (progress > 0) star(ctx, cx, top, 1.05, colors.gold);
    ctx.font = '500 ' + Math.round(step * 1.27) + 'px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    rows.slice(0, Math.ceil(progress * rows.length)).forEach((row, index) => {
      ctx.fillStyle = index === rows.length - 1 ? colors.gold : colors.ice;
      ctx.globalAlpha = 1;
      ctx.fillText(row, cx, top + step * (index + 1));
    });
    return;
  }
  const scale = Math.min((b.h - 8) / 151, (b.w - 8) / 133, 1.12);
  ctx.save();
  ctx.translate(cx, b.y + b.h / 2);
  ctx.scale(scale, scale);
  const spans = [1, 2, 3, 2, 3, 4, 5, 3, 4, 5, 6, 7];
  const rows = Math.ceil(progress * (spans.length + 2));
  if (progress > 0) star(ctx, 0, -66, 2.05, colors.gold);
  ctx.font = '500 11.7px "JetBrains Mono", monospace';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  spans.slice(0, rows).forEach((half, row) => {
    const y = -52 + row * 9.1;
    for (let col = -half; col <= half; col++) {
      const seed = sample(row * 35 + col + 25);
      const edge = Math.abs(col) === half;
      const ornament = !edge && seed > 0.79;
      const glyph = edge
        ? col < 0
          ? '/'
          : '\\'
        : ornament
          ? '*'
          : seed < 0.16
            ? '{'
            : seed < 0.32
              ? '}'
              : seed < 0.52
                ? ':'
                : seed < 0.76
                  ? '.'
                  : '+';
      ctx.fillStyle = edge ? colors.ice : ornament ? colors.gold : colors.pine;
      ctx.globalAlpha = edge || ornament ? 1 : 0.73 + seed * 0.22;
      ctx.fillText(glyph, col * 7.6, y);
    }
  });
  if (rows > spans.length) {
    ctx.globalAlpha = 0.98;
    ctx.fillStyle = colors.gold;
    ctx.fillText('||', 0, 62);
    line(ctx, -32, 68.5, 32, 68.5, colors.pine, 0.49);
    dot(ctx, -36, 68.5, 2, colors.gold, 0.74);
    dot(ctx, 36, 68.5, 2, colors.gold, 0.74);
  }
  if (progress > 0.55) {
    for (const [x, y, u] of [
      [-50, -36, 1.05],
      [50, -47, 1.32],
      [-43, 2, 0.75],
      [45, -3, 0.8],
    ]) {
      star(ctx, x, y, u, colors.frost, (progress - 0.55) * 1.5);
    }
  }
  ctx.restore();
}
function treeLights(
  ctx: Context,
  { bay: b }: SceneBox,
  c: Colors,
  elapsed: number,
  moving: boolean,
) {
  const compact = Math.min(b.w, b.h) < 80;
  const width = compact ? Math.min(b.w * 0.52, 30) : Math.min(b.w * 0.76, b.h * 0.7, 117);
  const height = compact ? Math.min(b.h * 0.72, 47) : Math.min(b.w, b.h * 0.82, 139);
  const top = b.y + (b.h - height) / 2;
  const center = b.x + b.w / 2;
  const time = elapsed / 1000;
  const reveal = moving ? clamp(elapsed / revealTime.tree) : 1;
  const count = compact ? 10 : 20;
  for (let i = 1; i <= count; i++) {
    const depth = i / (count + 1);
    if (depth > reveal) break;
    const x = center + Math.cos(depth * Math.PI * 6) * width * depth * 0.47;
    const y = top + height * (0.13 + depth * 0.78);
    const glow = moving ? wave(time * 2.35 - i * 0.72) ** 2 : 0.65;
    const color = i % 3 === 0 ? c.ice : c.gold;
    dot(ctx, x, y, (compact ? 2.2 : 3.3) + glow, color, 0.12 + 0.18 * glow);
    dot(ctx, x, y, compact ? 1.5 : 2.2, color, 0.45 + 0.55 * glow);
    if (glow > 0.72) star(ctx, x, y, compact ? 0.62 : 0.95, color, (glow - 0.72) * 3);
  }
  if (reveal > 0.3) {
    const glow = moving ? wave(time * 1.9) : 0.7;
    star(ctx, center, top, (compact ? 0.85 : 1.5) + glow * 0.55, c.gold, 0.48 + glow * 0.48);
  }
}
export function crystal(
  ctx: Context,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha: number,
  tilt = 0,
) {
  for (let arm = 0; arm < 6; arm++) {
    const angle = tilt + (arm * Math.PI) / 3;
    const dx = Math.cos(angle),
      dy = Math.sin(angle);
    line(ctx, x, y, x + dx * r, y + dy * r, color, alpha, 1.1);
    if (r < 4) continue;
    for (const side of [-1, 1]) {
      const branch = angle + side * 0.88;
      line(
        ctx,
        x + dx * r * 0.5,
        y + dy * r * 0.5,
        x + dx * r * 0.5 + Math.cos(branch) * r * 0.3,
        y + dy * r * 0.5 + Math.sin(branch) * r * 0.3,
        color,
        alpha * 0.9,
      );
    }
  }
}
function snow(ctx: Context, box: SceneBox, c: Colors, elapsed: number) {
  const { w, h, bay } = box;
  const time = elapsed / 1000;
  const count = w < 115 ? 9 : Math.round(16 + Math.min(w, 1000) / 45);
  const leftEdge = Math.max(7, Math.min(23, w * 0.032));
  for (let i = 0; i < count; i++) {
    const depth = sample(i * 4 + 1);
    const right = i % 6 !== 0;
    const start = right ? bay.x - Math.min(12, bay.x * 0.03) : 1;
    const range = right ? w - start - 5 : leftEdge;
    const y = ((sample(i * 4 + 2) * h + time * (9 + 21 * depth)) % (h + 16)) - 8;
    const x = Math.max(
      2,
      Math.min(
        w - 2,
        start +
          range * sample(i * 4 + 3) +
          Math.sin(time * 0.65 + i * 2.1) * (right ? 5 + depth * 5 : 3) +
          Math.sin(y / 27 + time * 0.4) * depth * 3,
      ),
    );
    const color = i % 11 === 0 ? c.gold : depth > 0.56 ? c.ice : c.frost;
    if (i % 7 === 1)
      crystal(
        ctx,
        x,
        y,
        (w < 115 ? 2.5 : 4) + depth * 3,
        color,
        0.78,
        i + time * (i % 2 ? 0.48 : -0.32),
      );
    else if (i % 4 === 0) star(ctx, x, y, 1.05 + depth * 0.5, color, 0.76);
    else dot(ctx, x, y, depth > 0.55 ? 2.4 : 1.6, color, 0.44 + depth * 0.28);
  }
  if (h < 65) return;
  const ridge = Math.floor(Math.min(bay.w * 1.04, w * 0.4) / 5);
  for (let i = 0; i < ridge; i++) {
    const y = 2 + Math.round((1 + Math.sin(i * 0.25)) * 2 + sample(i + 330) * 2);
    ctx.fillStyle = c.frost;
    ctx.globalAlpha = 0.18;
    ctx.fillRect(w - 5 * (i + 1), h - y, 5, y);
  }
}
function festiveBulb(
  ctx: Context,
  c: Colors,
  glass: string,
  halo: CanvasGradient,
  x: number,
  y: number,
  tilt: number,
  scale: number,
  brightness: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.fillStyle = halo;
  ctx.globalAlpha = 0.14 + brightness * 0.28;
  ctx.fillRect(-14, -4, 28, 28);

  line(ctx, 0, 0, 0, 3.5, c.frost, 0.85, 1.3);
  ctx.fillStyle = c.frost;
  ctx.globalAlpha = 0.9;
  ctx.fillRect(-2.8, 2.6, 5.6, 2.9);
  line(ctx, -2.2, 3.4, 1.8, 3.4, c.ink, 0.64, 0.65);

  ctx.globalAlpha = 0.8 + brightness * 0.2;
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(-2.3, 5.5);
  ctx.bezierCurveTo(-4.2, 7.4, -4.6, 10.2, -3.1, 12.4);
  ctx.quadraticCurveTo(-1.5, 15.1, 0, 16);
  ctx.quadraticCurveTo(2.1, 14.2, 3.35, 11.9);
  ctx.bezierCurveTo(4.55, 9.1, 3.55, 6.9, 2.3, 5.5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = glass;
  ctx.lineWidth = 0.8;
  ctx.stroke();
  line(ctx, -1.9, 7.4, -2.4, 9.5, '#fff7e0', 0.82, 1.05);
  line(ctx, 0.45, 8.2, 0, 13.3, '#fff3ce', 0.27 + brightness * 0.65, 1.25);
  ctx.restore();
}

function lights(ctx: Context, { w, h }: SceneBox, c: Colors, elapsed: number) {
  const preview = w < 120;
  const spans = Math.max(1, Math.round(w / (w < 600 ? 205 : 310)));
  const span = w / spans;
  const bulbs = Math.max(3, Math.round(span / (preview ? 21 : w < 600 ? 35 : 45)));
  const scale = preview ? 0.76 : Math.min(1.13, h / 36);
  const anchorY = preview ? (h - 24) / 2 : 1.5;
  const time = elapsed / 1000;
  const glass = [c.gold, c.ice, c.pine];
  const order = [0, 1, 0, 2, 1, 0, 2];
  const halos = glass.map((tint) => {
    const glow = ctx.createRadialGradient(0, 10, 1, 0, 10, 14);
    glow.addColorStop(0, tint);
    glow.addColorStop(1, `color-mix(in srgb, ${tint} 0.1%, transparent)`);
    return glow;
  });

  for (let s = 0; s < spans; s++) {
    const left = s * span;
    const sag = (preview ? 7 : h * 0.4) * (0.87 + sample(s) * 0.13);
    ctx.beginPath();
    ctx.moveTo(left, anchorY);
    ctx.quadraticCurveTo(left + span / 2, anchorY + 2 * sag, left + span, anchorY);
    ctx.strokeStyle = c.frost;
    ctx.globalAlpha = 0.68;
    ctx.lineWidth = 1.25;
    ctx.stroke();
    dot(ctx, left, anchorY, 3.2, c.frost, 0.85);

    for (let i = 0; i < bulbs; i++) {
      const t = (i + 0.5) / bulbs;
      const sequence = s * bulbs + i;
      const tint = order[sequence % order.length];
      const tilt = (1 - 2 * t) * 0.15 + Math.sin(time * 0.85 + sequence * 0.62) * 0.09;
      const brightness = wave(time * 1.35 - sequence * 0.76);
      festiveBulb(
        ctx,
        c,
        glass[tint],
        halos[tint],
        left + span * t,
        anchorY + 4 * sag * t * (1 - t),
        tilt,
        scale,
        brightness,
      );
    }
  }
}
function frost(ctx: Context, box: SceneBox, c: Colors, elapsed: number, moving: boolean) {
  const progress = moving ? clamp(elapsed / revealTime.frost) : 1;
  const { w, h, bay } = box;
  function twig(
    x: number,
    y: number,
    angle: number,
    length: number,
    level: number,
    birth: number,
    lifetime: number,
  ) {
    const exposed = clamp((progress - birth) / lifetime);
    if (exposed <= 0) return;
    const dx = Math.cos(angle) * length,
      dy = Math.sin(angle) * length;
    const color = level > 1 ? c.ice : c.frost;
    line(
      ctx,
      x,
      y,
      x + dx * exposed,
      y + dy * exposed,
      color,
      level === 3 ? 0.7 : level === 2 ? 0.7 : 0.62,
      level === 3 ? 1.5 : level === 2 ? 1.13 : 0.85,
    );
    if (!level) return;
    for (const at of [0.36, 0.62, 0.84]) {
      const branchBirth = birth + at * lifetime;
      for (const side of [-1, 1]) {
        twig(
          x + dx * at,
          y + dy * at,
          angle + side * (0.68 + 0.13 * at),
          length * (0.36 + (1 - at) * 0.14),
          level - 1,
          branchBirth,
          lifetime * 0.47,
        );
      }
    }
  }
  const right = Math.min(116, bay.w * 0.74, h * 0.53);
  twig(w - 2, 1, Math.PI * 0.77, right, 3, 0, 0.58);
  twig(w - 3, 0, Math.PI * 0.92, right * 0.78, 2, 0.04, 0.62);
  twig(w - 1, 2, Math.PI * 0.58, right * 0.7, 2, 0.03, 0.65);
  const left = Math.min(67, w * 0.15, h * 0.3);
  twig(0, h - 1, -0.49, left, 3, 0.09, 0.57);
  twig(0, h - 1, -0.17, left * 0.77, 2, 0.11, 0.6);
  twig(0, h - 1, -0.97, left * 0.73, 2, 0.15, 0.55);
  if (progress > 0.6) {
    const alpha = (progress - 0.6) * 1.42;
    crystal(ctx, w - right * 0.92, right * 0.6, 5.6, c.frost, alpha, -0.52);
    star(ctx, w - right * 0.62, right * 0.9, 1.35, c.ice, alpha);
    star(ctx, left * 0.9, h - left * 0.34, 1.02, c.ice, alpha);
  }
}
function frostGlints(
  ctx: Context,
  { w, h, bay }: SceneBox,
  c: Colors,
  elapsed: number,
  moving: boolean,
) {
  const reveal = moving ? clamp(elapsed / revealTime.frost) : 1;
  for (const right of [true, false]) {
    const length = right ? Math.min(116, bay.w * 0.74, h * 0.53) : Math.min(67, w * 0.15, h * 0.3);
    const angle = right ? Math.PI * 0.77 : -0.49;
    const startX = right ? w - 2 : 0;
    const startY = right ? 1 : h - 1;
    const dx = Math.cos(angle) * length,
      dy = Math.sin(angle) * length;
    const sweep = moving ? (elapsed / (right ? 3700 : 4600) + (right ? 0 : 0.34)) % 1 : 0.66;
    for (let j = 0; j < 5; j++) {
      const at = 0.25 + j * 0.15;
      if (at > reveal) continue;
      const x = startX + at * dx,
        y = startY + at * dy;
      const gain = Math.max(0, 1 - Math.abs(sweep - at) / 0.26);
      const side = j % 2 ? 1 : -1;
      const arm = length * (0.13 + 0.12 * gain);
      const tipX = x + Math.cos(angle + side * 0.78) * arm;
      const tipY = y + Math.sin(angle + side * 0.78) * arm;
      line(ctx, x, y, tipX, tipY, c.ice, 0.3 + 0.65 * gain, 1.2);
      star(ctx, tipX, tipY, 0.6 + gain * (length < 35 ? 0.68 : 1.24), c.ice, 0.28 + 0.72 * gain);
    }
    if (sweep < reveal) {
      const light = Math.sin(sweep * Math.PI);
      star(ctx, startX + dx * sweep, startY + dy * sweep, 0.9 + light * 0.6, c.frost, light * 0.92);
    }
  }
}
export const accents = { tree: treeLights, frost: frostGlints };

const shells = [
  { x: 0.53, y: 0.43, r: 0.86, arms: 16, color: 'gold', period: 4550, delay: 320 },
  { x: 0.25, y: 0.65, r: 0.47, arms: 10, color: 'ice', period: 3520, delay: 1680 },
  { x: 0.76, y: 0.27, r: 0.36, arms: 9, color: 'pine', period: 3980, delay: 2830 },
] as const;

function fireworks(
  ctx: Context,
  box: SceneBox,
  c: Colors,
  elapsed: number,
  moving: boolean,
  panoramic = false,
) {
  const b = box.bay;
  const base = panoramic ? Math.min(180, b.w * 0.21, b.h * 0.26) : Math.min(b.w * 0.42, b.h * 0.48);
  for (const [k, shell] of shells.entries()) {
    const sequence = (elapsed + shell.delay) / shell.period;
    const cycle = Math.floor(sequence);
    const t = moving ? sequence - cycle : 0.54 + k * 0.07;
    const x =
      b.x +
      b.w *
        (panoramic
          ? 0.1 + 0.8 * ((shell.x + cycle * 0.382) % 1)
          : shell.x + (sample(k + cycle * 8) - 0.5) * 0.09);
    const y =
      b.y +
      b.h *
        (panoramic
          ? 0.14 + 0.65 * ((shell.y + cycle * 0.271 + k * 0.19) % 1)
          : shell.y + (sample(4 + k + cycle * 8) - 0.5) * 0.07);
    const color = c[shell.color];
    if (t < 0.26) {
      const lift = (1 - t / 0.26) ** 1.45;
      const tipX = x - lift * base * 0.23;
      const tipY = y + lift * b.h * 0.46;
      line(ctx, tipX - 2.2, tipY + 5, tipX, tipY, color, 0.68, 1.3);
      dot(ctx, tipX, tipY, 2.5, color);
      continue;
    }
    const phase = (t - 0.26) / 0.74;
    const spread = 1 - (1 - phase) ** 2.6;
    const brightness = 1 - phase ** 1.8;
    const fall = base * phase * phase * 0.38;
    star(ctx, x, y, (k === 0 ? 1.6 : 1.1) * (1 - phase * 0.55), color, brightness * 0.8);
    for (let a = 0; a < shell.arms; a++) {
      const angle = (a / shell.arms) * Math.PI * 2 - Math.PI / 2 + k * 0.31 + cycle * 0.19;
      const radius = base * shell.r * (0.76 + sample(k * 40 + a) * 0.26) * spread;
      const dx = Math.cos(angle),
        dy = Math.sin(angle);
      const inner = radius * (0.34 + 0.48 * phase);
      line(
        ctx,
        x + dx * inner,
        y + dy * inner + fall * 0.74,
        x + dx * radius,
        y + dy * radius + fall,
        color,
        0.75 * brightness,
        1,
      );
      dot(ctx, x + dx * radius, y + dy * radius + fall, k === 0 ? 2.35 : 1.85, color, brightness);
      if (a % 3 === 0)
        dot(
          ctx,
          x + dx * radius * 1.14,
          y + dy * radius * 1.14 + fall,
          1.25,
          c.frost,
          brightness * 0.82,
        );
    }
  }
}
export const paints = { tree, snow, lights, frost, fireworks };
