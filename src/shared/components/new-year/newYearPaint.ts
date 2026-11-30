import {
  type Colors,
  type Context,
  type SceneBox,
  dot,
  line,
  sample,
  wave,
} from './newYearDrawing';
import { fireworks } from './newYearFireworks';
import { tree, treeLights, treeRevealMs } from './newYearTree';
import { frost, frostGlints, frostRevealMs, snow } from './newYearWeather';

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

export const revealTime = { tree: treeRevealMs, frost: frostRevealMs } as const;
export const accents = { tree: treeLights, frost: frostGlints };
export const paints = { tree, snow, lights, frost, fireworks };
