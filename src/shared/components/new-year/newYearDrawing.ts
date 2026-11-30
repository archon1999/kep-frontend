export type Context = CanvasRenderingContext2D;
export type Colors = Record<'gold' | 'ice' | 'pine' | 'frost' | 'ink', string>;
export type Box = { x: number; y: number; w: number; h: number };
export interface SceneBox {
  w: number;
  h: number;
  bay: Box;
}
export type Painter = (
  ctx: Context,
  box: SceneBox,
  colors: Colors,
  elapsed: number,
  moving: boolean,
) => void;

export const clamp = (n: number) => Math.max(0, Math.min(1, n));
export const wave = (angle: number) => (1 + Math.sin(angle)) / 2;
export const sample = (seed: number) => {
  const n = Math.sin((seed + 1) * 127.13 + 0.73) * 43758.5453;
  return n - Math.floor(n);
};

export function line(
  ctx: Context,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  alpha: number,
  width = 1,
) {
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function dot(ctx: Context, x: number, y: number, size: number, color: string, alpha = 1) {
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  ctx.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), size, size);
}

export function gleam(
  ctx: Context,
  x: number,
  y: number,
  radius: number,
  color: string,
  alpha: number,
) {
  const waist = radius * 0.19;
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(x, y - radius);
  ctx.lineTo(x + waist, y - waist);
  ctx.lineTo(x + radius * 0.79, y);
  ctx.lineTo(x + waist, y + waist);
  ctx.lineTo(x, y + radius);
  ctx.lineTo(x - waist, y + waist);
  ctx.lineTo(x - radius * 0.79, y);
  ctx.lineTo(x - waist, y - waist);
  ctx.closePath();
  ctx.fill();
}

export function glow(
  ctx: Context,
  x: number,
  y: number,
  radius: number,
  color: string,
  alpha: number,
) {
  ctx.fillStyle = color;
  for (let ring = 3; ring > 0; ring--) {
    ctx.globalAlpha = alpha / (ring * 2);
    ctx.beginPath();
    ctx.arc(x, y, (radius * ring) / 3, 0, 2 * Math.PI);
    ctx.fill();
  }
}
