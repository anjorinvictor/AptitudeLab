// Helpers for describing abstract-reasoning figures in a 100 x 100 box.

import type { AreaShape, Figure, Fill, LineShape, Shape, ShapeKind } from '../../types';

export const fig = (...shapes: (Shape | Shape[])[]): Figure => ({ type: 'shapes', shapes: shapes.flat(), frame: 'box' });

const norm = (deg: number) => ((Math.round(deg) % 360) + 360) % 360;

export function shape(kind: ShapeKind, x: number, y: number, size: number, fill: Fill = 'none', extra: Partial<AreaShape> = {}): AreaShape {
  const s: AreaShape = { kind, x, y, size, fill };
  if (extra.rotate !== undefined && norm(extra.rotate) !== 0) s.rotate = norm(extra.rotate);
  if (extra.sides !== undefined) s.sides = extra.sides;
  return s;
}

export const line = (x1: number, y1: number, x2: number, y2: number, width = 3): LineShape => ({ kind: 'line', x1, y1, x2, y2, width });

/** Corner positions in clockwise order: top-left, top-right, bottom-right, bottom-left. */
export const CORNERS: [number, number][] = [
  [26, 26],
  [74, 26],
  [74, 74],
  [26, 74],
];
export const CORNER_NAMES = ['top left', 'top right', 'bottom right', 'bottom left'];

/** Cells of a 3 x 3 grid in reading order. */
export const GRID3: [number, number][] = [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => [22 + c * 28, 22 + r * 28] as [number, number]));

export const mod = (n: number, m: number) => ((n % m) + m) % m;
export const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
/** 0, 1, 3, 6, 10: steps that grow by one each time. */
export const tri = (i: number) => (i * (i + 1)) / 2;

export const ALL_ROTATIONS = [0, 45, 90, 135, 180, 225, 270, 315];

/** n dots laid out in rows of up to `perRow`, centred in the box. */
export function dots(n: number, fill: Fill = 'solid', perRow = 4, cy = 50, r = 6): AreaShape[] {
  const rows = Math.ceil(n / perRow);
  const gap = 19;
  const out: AreaShape[] = [];
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / perRow);
    const inRow = row === rows - 1 ? n - row * perRow : perRow;
    const col = i % perRow;
    out.push(shape('circle', 50 + (col - (inRow - 1) / 2) * gap, cy + (row - (rows - 1) / 2) * gap, r, fill));
  }
  return out;
}

/** Same figure? Compares the drawn shapes. */
export const sameFigure = (a: Figure, b: Figure) => JSON.stringify(a) === JSON.stringify(b);

export const FILL_WORD: Record<Fill, string> = {
  none: 'unshaded',
  solid: 'black',
  grey: 'grey',
  hatched: 'striped',
  white: 'white',
};
export const fillCycleWords = (fills: Fill[]) => fills.map((f) => FILL_WORD[f]).join(', ');
export const flipFill = (f: Fill): Fill => (f === 'solid' ? 'none' : 'solid');

export const SHAPE_WORD: Partial<Record<ShapeKind, string>> = {
  circle: 'circle',
  square: 'square',
  triangle: 'triangle',
  diamond: 'diamond',
  star: 'star',
  cross: 'cross',
  arrow: 'arrow',
};

export const POLY_NAME: Record<number, string> = {
  3: 'triangle',
  4: 'square',
  5: 'pentagon',
  6: 'hexagon',
  7: 'heptagon',
  8: 'octagon',
  9: 'nonagon',
};
