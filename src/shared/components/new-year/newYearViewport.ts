import type { Painter, SceneBox } from './newYearDrawing';
import { accents, paints } from './newYearPaint';
import type { NewYearEffect } from './newYearPreferences';
import { tree, treeLights, treeSparks } from './newYearTree';

function cornerTree({ w, h }: SceneBox, distant = false): SceneBox {
  const height = Math.min(162, h * 0.22, w * 0.185);
  const margin = Math.min(22, w * 0.026);
  const center = w - margin - height * (distant ? 0.74 : 0.41);
  const bottom = h - Math.min(12, h * 0.014) - (distant ? 2 : 0);
  const size = distant ? height * 0.57 : height;
  return { w, h, bay: { x: center - size / 2, y: bottom - size, w: size, h: size } };
}

export const viewportPaints: Record<NewYearEffect, Painter> = {
  ...paints,
  tree: (ctx, box, c, time, moving) => {
    if (box.w >= 780) tree(ctx, cornerTree(box, true), c, time, moving, true);
    tree(ctx, cornerTree(box), c, time, moving);
  },
  fireworks: (ctx, box, c, time, moving) => paints.fireworks(ctx, box, c, time, moving, true),
};

export const viewportAccents: Record<'tree' | 'frost', Painter> = {
  frost: accents.frost,
  tree: (ctx, box, c, time, moving) => {
    treeLights(ctx, cornerTree(box), c, time, moving);
    treeSparks(ctx, box, c, time);
  },
};
