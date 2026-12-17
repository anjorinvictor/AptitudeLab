// Abstract (inductive) reasoning pattern families.
//
// Each family invents a pattern from a seed. frame(i) draws the i-th figure of
// the sequence, so the correct answer is always the rule applied one more
// time. wrong(i) lists distractors for position i, most tempting first, each
// breaking one of the rules. Tier 1 uses one rule, tier 2 two, tier 3 adds
// counting, wrap-arounds or three moving parts.

import type { Figure, Fill, Shape, ShapeKind, Tier } from '../../types';
import type { Rng } from '../../lib/rng';
import { NEW_SMALL, NEW_TIER_2, NEW_TIER_3 } from './moreFamilies';
import { ALL_ROTATIONS, CORNERS, FILL_WORD, GRID3, dots, fig, fillCycleWords, flipFill, line, mod, shape, tri } from './shapes';

export interface Pattern {
  frame: (i: number) => Figure;
  wrong: (i: number) => Figure[];
  rules: string[];
  /** Optional sentence about the specific answer, e.g. a count it must reach. */
  answerNote?: (i: number) => string;
}

export interface Family {
  id: string;
  tier: Tier;
  make: (rng: Rng) => Pattern;
}

const turn = (deg: number) => `${Math.abs(deg)}° ${deg > 0 ? 'clockwise' : 'anticlockwise'}`;

/* ------------------------------ Tier 1 ------------------------------ */

const rotatingArrow: Family = {
  id: 'abs-rotating-arrow',
  tier: 1,
  make(rng) {
    const step = rng.pick([45, 90]) * rng.pick([1, -1]);
    const start = rng.pick(ALL_ROTATIONS);
    const fill = rng.pick<Fill>(['solid', 'none']);
    const draw = (r: number) => fig(shape('arrow', 50, 50, 36, fill, { rotate: r }));
    const at = (i: number) => start + step * i;
    return {
      frame: (i) => draw(at(i)),
      wrong: (i) => [at(i + 1), start - step * i, at(i - 1), at(i) + 180, ...ALL_ROTATIONS.map((r) => at(i) + r)].map(draw),
      rules: [`The arrow turns ${turn(step)} each time.`],
    };
  },
};

const dotCount: Family = {
  id: 'abs-dot-count',
  tier: 1,
  make(rng) {
    const s = rng.int(1, 3);
    const k = rng.pick([1, 2]);
    const n = (i: number) => s + k * i;
    return {
      frame: (i) => fig(dots(n(i))),
      wrong: (i) => [n(i) - 1, n(i) + 1, n(i) - 2, n(i) + 2, n(i) + 3].filter((c) => c > 0).map((c) => fig(dots(c))),
      rules: [`Each figure has ${k === 1 ? 'one more dot' : 'two more dots'} than the one before.`],
    };
  },
};

const polygonSides: Family = {
  id: 'abs-polygon-sides',
  tier: 1,
  make(rng) {
    const fill = rng.pick<Fill>(['none', 'grey']);
    const poly = (n: number) => fig(shape('polygon', 50, 52, 34, fill, { sides: n }));
    return {
      frame: (i) => poly(3 + i),
      wrong: (i) => [poly(2 + i), poly(4 + i), poly(1 + i), fig(shape('circle', 50, 52, 34, fill))].filter((_, j) => j !== 2 || i >= 2),
      rules: ['Each shape has one more side than the one before (triangle, square, pentagon, and so on).'],
    };
  },
};

const cornerMove: Family = {
  id: 'abs-corner-move',
  tier: 1,
  make(rng) {
    const kind = rng.pick<ShapeKind>(['star', 'circle', 'triangle', 'square']);
    const dir = rng.pick([1, -1]);
    const start = rng.int(0, 3);
    const at = (c: number) => {
      const [x, y] = CORNERS[mod(c, 4)];
      return fig(shape(kind, x, y, 15, 'solid'));
    };
    const c = (i: number) => start + dir * i;
    return {
      frame: (i) => at(c(i)),
      wrong: (i) => [at(c(i) + 2), at(c(i) - dir), at(c(i) + dir), fig(shape(kind, 50, 50, 15, 'solid'))],
      rules: [`The ${kind} moves one corner ${dir > 0 ? 'clockwise' : 'anticlockwise'} each time.`],
    };
  },
};

const shadeCycle: Family = {
  id: 'abs-shade-cycle',
  tier: 1,
  make(rng) {
    const fills = rng.sample<Fill>(['none', 'grey', 'solid', 'hatched'], 3);
    const unused = (['none', 'grey', 'solid', 'hatched'] as Fill[]).find((f) => !fills.includes(f))!;
    const kind = rng.pick<ShapeKind>(['circle', 'square', 'diamond']);
    const draw = (f: Fill, k: ShapeKind = kind) => fig(shape(k, 50, 50, 32, f));
    return {
      frame: (i) => draw(fills[i % 3]),
      wrong: (i) => [draw(fills[(i + 1) % 3]), draw(fills[(i + 2) % 3]), draw(unused), draw(fills[i % 3], kind === 'circle' ? 'square' : 'circle')],
      rules: [`The shading repeats in a cycle of three: ${fillCycleWords(fills)}.`],
    };
  },
};

/* ------------------------------ Tier 2 ------------------------------ */

const dotsAlternating: Family = {
  id: 'abs-dots-alternating',
  tier: 2,
  make(rng) {
    const s = rng.int(1, 3);
    const first = rng.pick<Fill>(['solid', 'none']);
    const other: Fill = first === 'solid' ? 'none' : 'solid';
    const n = (i: number) => s + i;
    const f = (i: number) => (i % 2 === 0 ? first : other);
    const flip = (x: Fill): Fill => (x === 'solid' ? 'none' : 'solid');
    return {
      frame: (i) => fig(dots(n(i), f(i))),
      wrong: (i) => [fig(dots(n(i), flip(f(i)))), fig(dots(n(i) + 1, f(i))), fig(dots(n(i) - 1, f(i))), fig(dots(n(i) + 1, flip(f(i))))],
      rules: ['Each figure has one more dot than the one before.', `The dots alternate between ${FILL_WORD[first]} and ${FILL_WORD[other]}.`],
    };
  },
};

const clockHands: Family = {
  id: 'abs-clock-hands',
  tier: 2,
  make(rng) {
    const da = rng.pick([90, -90, 45, -45]);
    const db = rng.pick([45, -45, 90, -90].filter((d) => d !== da && Math.abs(d) !== Math.abs(da)));
    const a0 = rng.pick(ALL_ROTATIONS);
    const b0 = rng.pick(ALL_ROTATIONS.filter((r) => r !== a0));
    const hand = (deg: number, len: number) => {
      const rad = (deg * Math.PI) / 180;
      return line(50, 50, Math.round((50 + len * Math.sin(rad)) * 10) / 10, Math.round((50 - len * Math.cos(rad)) * 10) / 10, len > 25 ? 3 : 5);
    };
    const draw = (a: number, b: number) => fig(shape('circle', 50, 50, 42, 'none'), hand(a, 36), hand(b, 20), shape('circle', 50, 50, 3, 'solid'));
    const A = (i: number) => a0 + da * i;
    const B = (i: number) => b0 + db * i;
    return {
      frame: (i) => draw(A(i), B(i)),
      wrong: (i) => [draw(A(i), B(i - 1)), draw(A(i - 1), B(i)), draw(B(i), A(i)), draw(A(i), B(i) + 180), draw(A(i) + 180, B(i))],
      rules: [`The long hand turns ${turn(da)} each time.`, `The short hand turns ${turn(db)} each time.`],
    };
  },
};

function gridFrame(cells: { at: number; fill: Fill }[]) {
  const g = [8, 36, 64, 92];
  return fig(
    g.map((v) => line(v, 8, v, 92, 1.2)),
    g.map((v) => line(8, v, 92, v, 1.2)),
    cells.map((c) => shape('square', GRID3[mod(c.at, 9)][0], GRID3[mod(c.at, 9)][1], 11, c.fill)),
  );
}

const gridTwoCells: Family = {
  id: 'abs-grid-two-cells',
  tier: 2,
  make(rng) {
    let d0 = 0;
    let g0 = 0;
    do {
      d0 = rng.int(0, 8);
      g0 = rng.int(0, 8);
    } while ([0, 1, 2, 3, 4, 5, 6].some((i) => mod(d0 + i, 9) === mod(g0 - i, 9)));
    const d = (i: number) => d0 + i;
    const g = (i: number) => g0 - i;
    const draw = (dk: number, gr: number) => (mod(dk, 9) === mod(gr, 9) ? null : gridFrame([{ at: dk, fill: 'solid' }, { at: gr, fill: 'grey' }]));
    // Beyond the sequence the two squares can meet; draw the grey one small inside the black one.
    const drawAny = (dk: number, gr: number) => draw(dk, gr) ?? gridFrame([{ at: dk, fill: 'solid' }]);
    return {
      frame: (i) => drawAny(d(i), g(i)),
      wrong: (i) => [draw(d(i) + 1, g(i)), draw(d(i), g(i) - 1), draw(g(i), d(i)), draw(d(i) - 1, g(i)), draw(d(i), g(i) + 1), draw(d(i) + 2, g(i)), draw(d(i), g(i) - 2), draw(d(i) + 3, g(i))].filter((f): f is Figure => f !== null),
      rules: [
        'The black square moves forward one cell in reading order (left to right, then down a row), returning to the top left after the last cell.',
        'The grey square moves back one cell in reading order each time.',
      ],
    };
  },
};

const nestedCycle: Family = {
  id: 'abs-nested-cycle',
  tier: 2,
  make(rng) {
    const k = rng.sample<ShapeKind>(['circle', 'square', 'triangle', 'diamond'], 3);
    const draw = (outer: ShapeKind, inner: ShapeKind) => fig(shape(outer, 50, 52, 40, 'none'), shape(inner, 50, 54, 13, 'solid'));
    const K = (n: number) => k[mod(n, 3)];
    return {
      frame: (i) => draw(K(i), K(i + 1)),
      wrong: (i) => [draw(K(i + 1), K(i)), draw(K(i), K(i + 2)), draw(K(i + 1), K(i + 2)), draw(K(i - 1), K(i))],
      rules: ['The inner shape of each figure becomes the outer shape of the next.', `The shapes repeat in the order ${k.join(', ')}.`],
    };
  },
};

const quadrantDots: Family = {
  id: 'abs-quadrant-dots',
  tier: 2,
  make(rng) {
    const dir = rng.pick([1, -1]);
    const q0 = rng.int(0, 3);
    const c0 = rng.int(5, 6);
    const draw = (q: number, c: number) =>
      fig(
        shape('quadrant', 50, 40, 28, 'solid', { rotate: mod(q, 4) * 90 }),
        shape('circle', 50, 40, 28, 'none'),
        line(50, 12, 50, 68, 1.5),
        line(22, 40, 78, 40, 1.5),
        c > 0 ? dots(c, 'solid', 7, 85, 4) : [],
      );
    const q = (i: number) => q0 + dir * i;
    const c = (i: number) => c0 - i;
    return {
      frame: (i) => draw(q(i), c(i)),
      wrong: (i) => [draw(q(i) + dir, c(i)), draw(q(i), c(i) + 1), draw(q(i) - dir, c(i)), draw(q(i) + 2, c(i) - 1 >= 0 ? c(i) - 1 : c(i) + 2)],
      rules: [`The black quarter moves one place ${dir > 0 ? 'clockwise' : 'anticlockwise'} each time.`, 'There is one fewer dot below the circle each time.'],
    };
  },
};

const cornerWithFill: Family = {
  id: 'abs-corner-fill',
  tier: 2,
  make(rng) {
    const kind = rng.pick<ShapeKind>(['star', 'circle', 'triangle', 'square']);
    const dir = rng.pick([1, -1]);
    const start = rng.int(0, 3);
    const fills = rng.sample<Fill>(['none', 'grey', 'solid', 'hatched'], 3);
    const draw = (c: number, f: Fill) => {
      const [x, y] = CORNERS[mod(c, 4)];
      return fig(shape(kind, x, y, 16, f));
    };
    const c = (i: number) => start + dir * i;
    const f = (i: number) => fills[mod(i, 3)];
    return {
      frame: (i) => draw(c(i), f(i)),
      wrong: (i) => [draw(c(i), f(i + 1)), draw(c(i) + dir, f(i)), draw(c(i) - dir, f(i)), draw(c(i), f(i + 2)), draw(c(i) + 2, f(i + 1))],
      rules: [`The ${kind} moves one corner ${dir > 0 ? 'clockwise' : 'anticlockwise'} each time.`, `Its shading repeats in a cycle of three: ${fillCycleWords(fills)}.`],
    };
  },
};

const sizeAndFlip: Family = {
  id: 'abs-size-flip',
  tier: 2,
  make(rng) {
    const kind = rng.pick<ShapeKind>(['square', 'circle', 'diamond']);
    const sizes = [12, 21, 30, 21];
    const up0 = rng.pick([0, 180]);
    const off = rng.int(0, 3);
    const draw = (s: number, r: number) => fig(shape(kind, 50, 42, s, 'none'), shape('triangle', 50, 86, 8, 'solid', { rotate: r }));
    const S = (i: number) => sizes[mod(i + off, 4)];
    const R = (i: number) => up0 + 180 * i;
    const otherSizes = (i: number) => [12, 21, 30].filter((s) => s !== S(i));
    return {
      frame: (i) => draw(S(i), R(i)),
      wrong: (i) => [draw(S(i), R(i) + 180), ...otherSizes(i).map((s) => draw(s, R(i))), draw(otherSizes(i)[0], R(i) + 180)],
      rules: [`The ${kind} grows and shrinks in the order small, medium, large, medium, then repeats.`, 'The small triangle flips between pointing up and pointing down.'],
    };
  },
};

/* ------------------------------ Tier 3 ------------------------------ */

function partitions(total: number, rng: Rng): number[] {
  const all: number[][] = [];
  const parts = [3, 4, 5, 6];
  const walk = (left: number, acc: number[], min: number) => {
    if (left === 0 && acc.length > 0) all.push(acc);
    if (acc.length === 4) return;
    for (const p of parts) if (p >= min && p <= left) walk(left - p, [...acc, p], p);
  };
  walk(total, [], 3);
  if (all.length === 0) throw new Error(`No partition for ${total}`);
  return rng.shuffle(rng.pick(all));
}

const sideSum: Family = {
  id: 'abs-side-sum',
  tier: 3,
  make(rng) {
    const t0 = rng.int(4, 6);
    const step = 2;
    const draw = (sides: number[]) => {
      const xs = sides.length === 1 ? [50] : sides.length === 2 ? [30, 70] : sides.length === 3 ? [19, 50, 81] : [27, 73, 27, 73];
      const ys = sides.length === 4 ? [27, 27, 73, 73] : [50, 50, 50];
      return fig(sides.map((n, j) => shape('polygon', xs[j], ys[j], sides.length === 4 ? 15 : 13, 'none', { sides: n })));
    };
    const cache = new Map<number, number[]>();
    const comp = (total: number) => {
      if (!cache.has(total)) cache.set(total, partitions(total, rng));
      return cache.get(total)!;
    };
    // Fix the sequence's compositions up front so frame(i) is stable.
    for (let i = 0; i <= 6; i++) comp(t0 + step * i);
    const T = (i: number) => t0 + step * i;
    return {
      frame: (i) => draw(comp(T(i))),
      wrong: (i) => [T(i) + 1, T(i) - 1, T(i) + 2, T(i) - 2, T(i) + 3].filter((t) => t >= 3 && t <= 24).map((t) => draw(partitions(t, rng))),
      rules: [
        `Count every side in the figure. The total goes up by ${step} each time (${T(0)}, ${T(1)}, ${T(2)} and so on).`,
        'The shapes themselves can change; only the total number of sides matters.',
      ],
      answerNote: (i) => `So the figure needed has ${T(i)} sides in total.`,
    };
  },
};

const buildingLines: Family = {
  id: 'abs-building-lines',
  tier: 3,
  make(rng) {
    const corners: [number, number][] = [
      [18, 18],
      [82, 18],
      [82, 82],
      [18, 82],
    ];
    const startSide = rng.int(0, 3);
    const sides = [0, 1, 2, 3].map((j) => {
      const a = corners[mod(startSide + j, 4)];
      const b = corners[mod(startSide + j + 1, 4)];
      return line(a[0], a[1], b[0], b[1]);
    });
    const order = [...sides, line(18, 18, 82, 82), line(82, 18, 18, 82), line(50, 18, 50, 82), line(18, 50, 82, 50)];
    const s0 = rng.int(1, 2);
    const n = (i: number) => s0 + i;
    const draw = (segs: typeof order) => fig(segs);
    return {
      frame: (i) => draw(order.slice(0, n(i))),
      wrong: (i) => [
        draw(order.slice(0, n(i) - 1)),
        draw(order.slice(0, n(i) + 1)),
        draw([...order.slice(0, n(i) - 1), order[n(i)]]),
        draw(order.slice(1, n(i) + 1)),
      ].filter((f) => f.type === 'shapes' && f.shapes.length > 0),
      rules: ['Each figure adds one line.', 'Lines are added clockwise round the square first, then the two diagonals, then the vertical and horizontal centre lines.'],
    };
  },
};

const swapAndShade: Family = {
  id: 'abs-swap-shade',
  tier: 3,
  make(rng) {
    const [a, b] = rng.sample<ShapeKind>(['circle', 'square', 'triangle', 'star'], 2);
    const fills = rng.sample<Fill>(['none', 'grey', 'solid'], 3);
    const leftFirst = rng.chance(0.5);
    const draw = (aLeft: boolean, af: Fill, bf: Fill) =>
      fig(shape(a, aLeft ? 28 : 72, 50, 17, af), shape(b, aLeft ? 72 : 28, 50, 17, bf));
    const L = (i: number) => (i % 2 === 0) === leftFirst;
    const F = (i: number) => fills[mod(i, 3)];
    return {
      frame: (i) => draw(L(i), F(i), 'hatched'),
      wrong: (i) => [draw(!L(i), F(i), 'hatched'), draw(L(i), F(i + 1), 'hatched'), draw(L(i), F(i), 'solid'), draw(!L(i), F(i + 2), 'hatched'), draw(L(i), F(i + 2), 'hatched')],
      rules: ['The two shapes swap sides each time.', `The ${a}'s shading repeats in a cycle of three: ${fillCycleWords(fills)}.`, `The ${b} is always striped.`],
    };
  },
};

const invertCycle: Family = {
  id: 'abs-invert-cycle',
  tier: 3,
  make(rng) {
    const inner = rng.sample<ShapeKind>(['square', 'triangle', 'star', 'diamond'], 3);
    const darkFirst = rng.chance(0.5);
    const draw = (dark: boolean, k: ShapeKind) => fig(shape('circle', 50, 50, 38, dark ? 'solid' : 'none'), shape(k, 50, 52, 17, dark ? 'white' : 'solid'));
    const D = (i: number) => (i % 2 === 0) === darkFirst;
    const K = (i: number) => inner[mod(i, 3)];
    return {
      frame: (i) => draw(D(i), K(i)),
      wrong: (i) => [draw(!D(i), K(i)), draw(D(i), K(i + 1)), draw(D(i), K(i + 2)), draw(!D(i), K(i + 1))],
      rules: ['The colours swap each time: a black circle has a white shape inside; an unshaded circle has a black shape inside.', `The inner shape repeats in the order ${inner.join(', ')}.`],
    };
  },
};

const twoTrack: Family = {
  id: 'abs-two-track',
  tier: 3,
  make(rng) {
    const ys = [17, 39, 61, 83];
    const l0 = rng.int(0, 3);
    const r0 = rng.int(0, 3);
    const rStep = rng.pick([1, 2]);
    const slots = [35, 65].flatMap((x) => ys.map((y) => shape('circle', x, y, 2.5, 'grey')));
    const draw = (l: number, r: number) =>
      fig(slots, shape('circle', 35, ys[mod(l, 4)], 9, 'solid'), shape('triangle', 65, ys[mod(r, 4)], 9, 'none'));
    const Lp = (i: number) => l0 + i;
    const Rp = (i: number) => r0 - rStep * i;
    return {
      frame: (i) => draw(Lp(i), Rp(i)),
      wrong: (i) => [draw(Lp(i) - 1, Rp(i)), draw(Lp(i), Rp(i) + rStep), draw(Lp(i) + 1, Rp(i)), draw(Lp(i), Rp(i) - 1), draw(Rp(i), Lp(i))],
      rules: [
        'The black circle moves down one position each time, going back to the top after the bottom.',
        `The triangle moves up ${rStep === 1 ? 'one position' : 'two positions'} each time, going back to the bottom after the top.`,
      ],
    };
  },
};

const arrowsPair: Family = {
  id: 'abs-arrows-pair',
  tier: 3,
  make(rng) {
    const dl = rng.pick([45, -45]);
    const dr = rng.pick([90, -90]);
    const l0 = rng.pick(ALL_ROTATIONS);
    const r0 = rng.pick([0, 90, 180, 270]);
    const solidFirst = rng.chance(0.5);
    const draw = (l: number, r: number, solid: boolean) =>
      fig(shape('arrow', 28, 50, 19, solid ? 'solid' : 'none', { rotate: l }), shape('arrow', 72, 50, 19, solid ? 'solid' : 'none', { rotate: r }));
    const Lr = (i: number) => l0 + dl * i;
    const Rr = (i: number) => r0 + dr * i;
    const S = (i: number) => (i % 2 === 0) === solidFirst;
    return {
      frame: (i) => draw(Lr(i), Rr(i), S(i)),
      wrong: (i) => [draw(Lr(i), Rr(i), !S(i)), draw(Lr(i) + dl, Rr(i), S(i)), draw(Lr(i), Rr(i) - dr, S(i)), draw(Rr(i), Lr(i), S(i)), draw(Lr(i) - dl, Rr(i) + dr, S(i))],
      rules: [`The left arrow turns ${turn(dl)} each time.`, `The right arrow turns ${turn(dr)} each time.`, 'Both arrows switch between black and unshaded each time.'],
    };
  },
};

/* ------------- Three-rule figures in the style of the printed pack ------------- */

/** Eight places round the edge of the box, clockwise from the top left. */
const RING8: [number, number][] = [
  [18, 18],
  [50, 18],
  [82, 18],
  [82, 50],
  [82, 82],
  [50, 82],
  [18, 82],
  [18, 50],
];

const acceleratingStar: Family = {
  id: 'abs-accelerating-star',
  tier: 3,
  make(rng) {
    const p0 = rng.int(0, 7);
    const dir = rng.pick([1, -1]);
    const turnBy = rng.pick([135, -135, 45, -45]);
    const r0 = rng.pick(ALL_ROTATIONS);
    const first = rng.pick<Fill>(['solid', 'none']);
    const draw = (pos: number, f: Fill, rot: number) => {
      const [x, y] = RING8[mod(pos, 8)];
      return fig(shape('star', x, y, 11, f), shape('arrow', 50, 50, 20, 'none', { rotate: rot }));
    };
    const P = (i: number) => p0 + dir * tri(i);
    const F = (i: number) => (i % 2 === 0 ? first : flipFill(first));
    const R = (i: number) => r0 + turnBy * i;
    return {
      frame: (i) => draw(P(i), F(i), R(i)),
      wrong: (i) => [
        draw(P(i - 1) + dir, F(i), R(i)),
        draw(P(i), flipFill(F(i)), R(i)),
        draw(P(i), F(i), R(i) - turnBy),
        draw(P(i) + dir, F(i), R(i)),
        draw(P(i), F(i), R(i) + 90),
        draw(P(i) - dir, flipFill(F(i)), R(i)),
      ],
      rules: [
        `The star moves ${dir > 0 ? 'clockwise' : 'anticlockwise'} round the edge: 1 place, then 2 places, then 3 places, and so on.`,
        'The star alternates between black and unshaded.',
        `The arrow in the centre turns ${turn(turnBy)} each time.`,
      ],
    };
  },
};

const notchCount: Family = {
  id: 'abs-notch-count',
  tier: 3,
  make(rng) {
    const s = rng.int(1, 2);
    const k = rng.pick([2, 3]);
    const turnBy = rng.pick([135, -135]);
    const r0 = rng.pick(ALL_ROTATIONS);
    const hatchFirst = rng.chance(0.5);
    const notches = (n: number) =>
      Array.from({ length: Math.min(n, 24) }, (_, j) => {
        const a = (j * 15 * Math.PI) / 180;
        return shape('circle', Math.round((50 + 44 * Math.sin(a)) * 10) / 10, Math.round((50 - 44 * Math.cos(a)) * 10) / 10, 2.8, 'solid');
      });
    const draw = (n: number, rot: number, hatched: boolean) =>
      fig(shape('circle', 50, 50, 34, hatched ? 'hatched' : 'none'), shape('arrow', 50, 50, 22, 'solid', { rotate: rot }), notches(n));
    const N = (i: number) => s + k * i;
    const R = (i: number) => r0 + turnBy * i;
    const H = (i: number) => (i % 2 === 0) === hatchFirst;
    return {
      frame: (i) => draw(N(i), R(i), H(i)),
      wrong: (i) => [draw(N(i) - 1, R(i), H(i)), draw(N(i), R(i), !H(i)), draw(N(i), R(i) - turnBy, H(i)), draw(N(i) + 1, R(i), H(i)), draw(N(i), R(i) + 90, H(i)), draw(N(i) - k, R(i), H(i))],
      rules: [
        `The number of dots round the circle goes up by ${k} each time.`,
        `The arrow turns ${turn(turnBy)} each time.`,
        'The circle alternates between striped and unshaded.',
      ],
      answerNote: (i) => `So the figure needed has ${N(i)} dots.`,
    };
  },
};

const polygonOrbit: Family = {
  id: 'abs-polygon-orbit',
  tier: 3,
  make(rng) {
    const p0 = rng.int(0, 7);
    const step = rng.pick([3, -3, 2, -2]);
    const first = rng.pick<Fill>(['solid', 'none']);
    const draw = (pos: number, sides: number, f: Fill) => {
      const [x, y] = RING8[mod(pos, 8)];
      return fig(shape('polygon', x, y, 13, f, { sides }));
    };
    const P = (i: number) => p0 + step * i;
    const S = (i: number) => 3 + i;
    const F = (i: number) => (i % 2 === 0 ? first : flipFill(first));
    return {
      frame: (i) => draw(P(i), S(i), F(i)),
      wrong: (i) => [draw(P(i), S(i) + 1, F(i)), draw(P(i) - Math.sign(step), S(i), F(i)), draw(P(i), S(i), flipFill(F(i))), draw(P(i) + Math.sign(step), S(i), F(i)), draw(P(i), S(i) - 1, F(i)), draw(P(i) - step, S(i), F(i))],
      rules: [
        `The shape moves ${Math.abs(step)} places ${step > 0 ? 'clockwise' : 'anticlockwise'} round the edge each time.`,
        'The shape gains one side each time (triangle, square, pentagon, and so on).',
        'The shape alternates between black and unshaded.',
      ],
    };
  },
};

const growingBlocks: Family = {
  id: 'abs-growing-blocks',
  tier: 3,
  make(rng) {
    const fills = rng.sample<Fill>(['solid', 'grey', 'hatched'], 2);
    const reverse = rng.chance(0.5);
    const cells = Array.from({ length: 16 }, (_, j) => [17 + (j % 4) * 22, 17 + Math.floor(j / 4) * 22] as [number, number]);
    const order = reverse ? [...cells].reverse() : cells;
    const grid = [6, 28, 50, 72, 94];
    const draw = (n: number, f: Fill) =>
      fig(grid.map((v) => line(v, 6, v, 94, 1.2)), grid.map((v) => line(6, v, 94, v, 1.2)), order.slice(0, Math.min(n, 16)).map(([x, y]) => shape('square', x, y, 9, f)));
    const N = (i: number) => 1 + tri(i);
    const F = (i: number) => fills[i % 2];
    return {
      frame: (i) => draw(N(i), F(i)),
      wrong: (i) => [draw(N(i) - 1, F(i)), draw(N(i) + 1, F(i)), draw(N(i), F(i + 1)), draw(N(i - 1) + i - 1, F(i)), draw(N(i) + 2, F(i))],
      rules: [
        `Squares are added in ${reverse ? 'reverse reading order (from the bottom right)' : 'reading order (from the top left)'}: 1 is added, then 2, then 3, and so on.`,
        `The squares alternate between ${FILL_WORD[fills[0]]} and ${FILL_WORD[fills[1]]}.`,
      ],
      answerNote: (i) => `So the figure needed has ${Math.min(N(i), 16)} squares.`,
    };
  },
};

const pendulum: Family = {
  id: 'abs-pendulum',
  tier: 3,
  make(rng) {
    const swing = [38, 0, -38, 0];
    const cord = 52;
    const off = rng.int(0, 3);
    const fills = rng.sample<Fill>(['solid', 'grey', 'none', 'hatched'], 3);
    const bigFirst = rng.chance(0.5);
    const draw = (a: number, f: Fill, big: boolean) => {
      const rad = (a * Math.PI) / 180;
      const bx = Math.round((50 + cord * Math.sin(rad)) * 10) / 10;
      const by = Math.round((14 + cord * Math.cos(rad)) * 10) / 10;
      return fig(line(20, 14, 80, 14, 3), line(50, 14, bx, by, 2.5), shape('circle', bx, by, big ? 13 : 8, f));
    };
    const A = (i: number) => swing[mod(i + off, 4)];
    const F = (i: number) => fills[mod(i, 3)];
    const B = (i: number) => (i % 2 === 0) === bigFirst;
    return {
      frame: (i) => draw(A(i), F(i), B(i)),
      wrong: (i) => [draw(-A(i) || swing[0], F(i), B(i)), draw(A(i), F(i + 1), B(i)), draw(A(i), F(i), !B(i)), draw(A(i + 1), F(i), B(i)), draw(A(i), F(i + 2), B(i)), draw(A(i - 1), F(i), !B(i))],
      rules: [
        'The pendulum swings in a repeating pattern: right, middle, left, middle.',
        `The weight’s shading repeats in a cycle of three: ${fillCycleWords(fills)}.`,
        'The weight alternates between large and small.',
      ],
    };
  },
};

const missingQuarter: Family = {
  id: 'abs-missing-quarter',
  tier: 3,
  make(rng) {
    const q0 = rng.int(0, 3);
    const dir = rng.pick([1, -1]);
    const solidFirst = rng.chance(0.5);
    const starFirst = rng.chance(0.5);
    const centre = [
      [64, 36],
      [64, 64],
      [36, 64],
      [36, 36],
    ];
    const draw = (miss: number, solid: boolean, star: boolean) => {
      const m = mod(miss, 4);
      return fig(
        [0, 1, 2, 3].filter((q) => q !== m).map((q) => shape('quadrant', 50, 50, 38, solid ? 'solid' : 'hatched', { rotate: q * 90 })),
        shape('circle', 50, 50, 38, 'none'),
        star ? [shape('star', centre[m][0], centre[m][1], 9, 'solid')] : [],
      );
    };
    const M = (i: number) => q0 + dir * i;
    const S = (i: number) => (i % 2 === 0) === solidFirst;
    const T = (i: number) => (i % 2 === 0) === starFirst;
    return {
      frame: (i) => draw(M(i), S(i), T(i)),
      wrong: (i) => [draw(M(i) - dir, S(i), T(i)), draw(M(i), !S(i), T(i)), draw(M(i), S(i), !T(i)), draw(M(i) + dir, S(i), T(i)), draw(M(i) + 2, !S(i), T(i)), draw(M(i) - dir, S(i), !T(i))],
      rules: [
        `The missing quarter moves one place ${dir > 0 ? 'clockwise' : 'anticlockwise'} each time.`,
        'The quarters alternate between black and striped.',
        'A star appears in the missing quarter in every second figure.',
      ],
    };
  },
};

/* --------------------------- Composite figures --------------------------- */

/** Shrinks a figure into a region of the box (for split and four-panel figures). */
function place(f: Figure, ox: number, oy: number, k: number): Shape[] {
  if (f.type !== 'shapes') return [];
  return f.shapes.map((s) =>
    s.kind === 'line'
      ? { ...s, x1: ox + s.x1 * k, y1: oy + s.y1 * k, x2: ox + s.x2 * k, y2: oy + s.y2 * k, width: Math.max(1.4, (s.width ?? 3) * k * 1.3) }
      : { ...s, x: ox + s.x * k, y: oy + s.y * k, size: s.size * k },
  );
}

const SPLIT = { regions: [[0, 25, 0.5], [50, 25, 0.5]] as [number, number, number][], names: ['Left half', 'Right half'], dividers: [line(50, 6, 50, 94, 1.4)] };
const QUAD = {
  regions: [[0, 0, 0.5], [50, 0, 0.5], [0, 50, 0.5], [50, 50, 0.5]] as [number, number, number][],
  names: ['Top left', 'Top right', 'Bottom left', 'Bottom right'],
  dividers: [line(50, 4, 50, 96, 1.4), line(4, 50, 96, 50, 1.4)],
};

/**
 * Builds a figure from several independent patterns, one per region. Every
 * distractor breaks exactly one rule in exactly one region, so each part has
 * to be checked.
 */
function composite(id: string, tier: Tier, layout: typeof SPLIT, pool: () => Family[]): Family {
  return {
    id,
    tier,
    make(rng) {
      const parts = rng.sample(pool(), layout.regions.length).map((f) => f.make(rng));
      const draw = (frames: Figure[]) =>
        fig(
          layout.dividers,
          frames.flatMap((f, j) => place(f, ...layout.regions[j])),
        );
      return {
        frame: (i) => draw(parts.map((p) => p.frame(i))),
        wrong: (i) => {
          const base = parts.map((p) => p.frame(i));
          const out: Figure[] = [];
          const per = parts.map((p) => p.wrong(i));
          for (let k = 0; k < 4; k++) {
            per.forEach((ws, j) => {
              if (ws[k]) out.push(draw(base.map((b, x) => (x === j ? ws[k] : b))));
            });
          }
          // One part a step behind or ahead of the others.
          parts.forEach((p, j) => out.push(draw(base.map((b, x) => (x === j ? p.frame(i + 1) : b)))));
          return out;
        },
        rules: parts.flatMap((p, j) => p.rules.map((r) => `${layout.names[j]}: ${r.charAt(0).toLowerCase()}${r.slice(1)}`)),
        answerNote: (i) => parts.map((p) => p.answerNote?.(i)).filter(Boolean).join(' '),
      };
    },
  };
}

// Standalone families, re-tiered so every level is harder than before:
// the old one-rule patterns now only appear as parts of composite figures.
const ONE_RULE = [rotatingArrow, dotCount, polygonSides, cornerMove, shadeCycle];
const TWO_RULE = [dotsAlternating, clockHands, gridTwoCells, nestedCycle, quadrantDots, cornerWithFill, sizeAndFlip];
const MULTI_RULE = [sideSum, buildingLines, swapAndShade, invertCycle, twoTrack, arrowsPair];
// Pack-style figures that stay readable when drawn at half size.
const PACK_SMALL = [acceleratingStar, polygonOrbit, pendulum, missingQuarter];

const retier = (f: Family, tier: Tier): Family => ({ ...f, tier });

export const FAMILIES: Family[] = [
  // Easy: two rules at once, or the simpler three-rule figures.
  ...TWO_RULE.map((f) => retier(f, 1)),
  retier(pendulum, 1),
  retier(polygonOrbit, 1),
  // Normal: three rules, counting, or a figure split into two independent halves.
  ...MULTI_RULE.map((f) => retier(f, 2)),
  ...[acceleratingStar, notchCount, growingBlocks, missingQuarter].map((f) => retier(f, 2)),
  composite('abs-split-mixed', 2, SPLIT, () => [...ONE_RULE, ...TWO_RULE]),
  composite('abs-quad-simple', 2, QUAD, () => ONE_RULE),
  ...NEW_TIER_2,
  // Hard and Extreme: every part has two or three rules of its own.
  composite('abs-split-hard', 3, SPLIT, () => TWO_RULE),
  composite('abs-split-expert', 3, SPLIT, () => [...TWO_RULE, swapAndShade, invertCycle, twoTrack, arrowsPair]),
  composite('abs-split-pack', 3, SPLIT, () => [...PACK_SMALL, ...TWO_RULE]),
  composite('abs-quad-mixed', 3, QUAD, () => [...ONE_RULE, clockHands, nestedCycle, cornerWithFill, sizeAndFlip, dotsAlternating]),
  composite('abs-quad-hard', 3, QUAD, () => [...TWO_RULE, ...PACK_SMALL]),
  composite('abs-split-blocks', 3, SPLIT, () => [...NEW_SMALL, missingQuarter, pendulum, nestedCycle, clockHands]),
  ...NEW_TIER_3,
];
