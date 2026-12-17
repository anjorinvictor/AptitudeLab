// More patterns with several rules at once, mostly for Hard and Extreme tests
// and the mocks. Same shape as families.ts: frame(i) applies the rules, and
// every figure in wrong(i) breaks at least one of them.

import type { AreaShape, Fill, ShapeKind } from '../../types';
import type { Family } from './families';
import { ALL_ROTATIONS, CORNERS, FILL_WORD, clamp, dots, fig, fillCycleWords, flipFill, line, mod, shape, tri } from './shapes';

const tidy = (n: number) => Math.round(n * 10) / 10;
const NUMBER = ['no', 'one', 'two', 'three', 'four'];

/** A point on a circle round (cx, cy); 0 degrees is the top, clockwise. */
function onCircle(cx: number, cy: number, radius: number, deg: number): [number, number] {
  const a = (deg * Math.PI) / 180;
  return [tidy(cx + radius * Math.sin(a)), tidy(cy - radius * Math.cos(a))];
}

/** n dots evenly spaced on a small ring in the middle of the box. */
const ringOfDots = (n: number, fill: Fill): AreaShape[] =>
  Array.from({ length: n }, (_, j) => {
    const [x, y] = onCircle(50, 50, n === 1 ? 0 : 12, (360 / n) * j);
    return shape('circle', x, y, 3.8, fill);
  });

/** n small shapes in one row. */
const row = (kind: ShapeKind, n: number, y: number, size: number, gap: number): AreaShape[] =>
  Array.from({ length: n }, (_, j) => shape(kind, 50 + (j - (n - 1) / 2) * gap, y, size, 'solid'));

const polygonRing: Family = {
  id: 'abs-polygon-ring',
  tier: 3,
  make(rng) {
    const grow = rng.chance(0.5);
    const first = rng.pick<Fill>(['solid', 'none']);
    const draw = (sides: number, n: number, f: Fill) => fig(shape('polygon', 50, 50, 40, 'none', { sides }), ringOfDots(n, f));
    const S = (i: number) => clamp(grow ? 3 + i : 8 - i, 3, 8);
    const D = (i: number) => clamp(grow ? 6 - i : 1 + i, 1, 7);
    const F = (i: number) => (i % 2 === 0 ? first : flipFill(first));
    return {
      frame: (i) => draw(S(i), D(i), F(i)),
      wrong: (i) => [
        draw(S(i), D(i) + 1, F(i)),
        draw(S(i), D(i), flipFill(F(i))),
        ...(S(i) < 8 ? [draw(S(i) + 1, D(i), F(i))] : []),
        ...(S(i) > 3 ? [draw(S(i) - 1, D(i), F(i))] : []),
        ...(D(i) > 1 ? [draw(S(i), D(i) - 1, F(i))] : []),
        ...(i > 0 ? [draw(S(i - 1), D(i - 1), F(i))] : []),
      ],
      rules: [
        `The large shape ${grow ? 'gains' : 'loses'} one side each time.`,
        `There is one ${grow ? 'fewer' : 'more'} dot inside each time, so sides and dots always add up to 9.`,
        `The dots alternate between ${FILL_WORD[first]} and ${FILL_WORD[flipFill(first)]}.`,
      ],
      answerNote: (i) => `So the figure needed has ${S(i)} sides and ${D(i)} ${D(i) === 1 ? 'dot' : 'dots'}.`,
    };
  },
};

const spokeWheel: Family = {
  id: 'abs-spoke-wheel',
  tier: 3,
  make(rng) {
    const n0 = rng.int(2, 3);
    const p0 = rng.int(0, 7);
    const step = rng.pick([2, -2, 3, -3]);
    const darkFirst = rng.chance(0.5);
    const draw = (n: number, pos: number, dark: boolean) => {
      const [mx, my] = onCircle(50, 50, 42, mod(pos, 8) * 45);
      return fig(
        shape('circle', 50, 50, 30, 'none'),
        Array.from({ length: n }, (_, j) => line(50, 50, ...onCircle(50, 50, 30, (360 / n) * j), 2.2)),
        shape('circle', 50, 50, 7.5, dark ? 'solid' : 'white'),
        shape('square', mx, my, 6.5, 'solid'),
      );
    };
    const N = (i: number) => n0 + i;
    const P = (i: number) => p0 + step * i;
    const D = (i: number) => (i % 2 === 0) === darkFirst;
    const near = Math.sign(step);
    return {
      frame: (i) => draw(N(i), P(i), D(i)),
      wrong: (i) => [
        draw(N(i), P(i) - near, D(i)),
        draw(N(i) - 1, P(i), D(i)),
        draw(N(i), P(i), !D(i)),
        draw(N(i) + 1, P(i), D(i)),
        draw(N(i), P(i) + near, D(i)),
        draw(N(i) - 1, P(i), !D(i)),
      ],
      rules: [
        'The wheel gains one spoke each time.',
        `The small square moves ${Math.abs(step)} places ${step > 0 ? 'clockwise' : 'anticlockwise'} each time (there are eight places round the wheel).`,
        'The centre of the wheel alternates between black and white.',
      ],
      answerNote: (i) => `So the figure needed has ${N(i)} spokes.`,
    };
  },
};

const blockColumns: Family = {
  id: 'abs-block-columns',
  tier: 3,
  make(rng) {
    const up0 = rng.int(0, 3);
    const down0 = rng.int(0, 3);
    const [c1, c2] = rng.pick([
      [1, 3],
      [3, 1],
      [2, 4],
      [4, 2],
      [1, 4],
      [4, 1],
    ]);
    // Which column follows which rule, and how each column is shaded.
    const place = rng.shuffle([0, 1, 2]);
    const fills = rng.shuffle<Fill>(['solid', 'none', 'grey']);
    const draw = (up: number, down: number, other: number) => {
      const heights = [mod(up, 4) + 1, mod(down, 4) + 1, other];
      const blocks = [0, 1, 2].flatMap((col) =>
        Array.from({ length: heights[place[col]] }, (_, k) => shape('square', 20 + col * 30, 86 - k * 19, 9.5, fills[col])),
      );
      return fig(line(6, 97, 94, 97, 1.6), blocks);
    };
    const U = (i: number) => up0 + i;
    const W = (i: number) => down0 - i;
    const C = (i: number) => (i % 2 === 0 ? c1 : c2);
    const name = (rule: number) => ['left', 'middle', 'right'][place.indexOf(rule)];
    return {
      frame: (i) => draw(U(i), W(i), C(i)),
      wrong: (i) => [
        draw(U(i) - 1, W(i), C(i)),
        draw(U(i), W(i) + 1, C(i)),
        draw(U(i), W(i), C(i + 1)),
        draw(U(i) + 1, W(i), C(i)),
        draw(U(i), W(i) - 1, C(i)),
      ],
      rules: [
        `The ${name(0)} column gains one block each time, and drops back to one block after four.`,
        `The ${name(1)} column loses one block each time, and goes back up to four blocks after one.`,
        `The ${name(2)} column alternates between ${NUMBER[c1]} and ${NUMBER[c2]} blocks.`,
      ],
    };
  },
};

const dotSums: Family = {
  id: 'abs-dot-sums',
  tier: 3,
  make(rng) {
    const [a, b] = rng.pick([
      [1, 1],
      [1, 2],
      [2, 1],
      [1, 3],
      [3, 1],
      [2, 2],
    ]);
    const first = rng.pick<Fill>(['solid', 'none']);
    const counts = [a, b];
    while (counts.length < 9) counts.push(Math.min(20, counts[counts.length - 1] + counts[counts.length - 2]));
    const draw = (n: number, f: Fill) => fig(dots(n, f, 5, 50, 5.5));
    const N = (i: number) => counts[i];
    const F = (i: number) => (i % 2 === 0 ? first : flipFill(first));
    return {
      frame: (i) => draw(N(i), F(i)),
      wrong: (i) =>
        [
          // Adding the same number as last time, instead of adding the last two figures.
          ...(i >= 2 ? [2 * N(i - 1) - N(i - 2)] : []),
          N(i) - 1,
          N(i) + 1,
        ]
          .filter((n) => n > 0 && n !== N(i))
          .map((n) => draw(n, F(i)))
          .concat([draw(N(i), flipFill(F(i))), draw(N(i) + 2, F(i)), ...(N(i) > 2 ? [draw(N(i) - 2, F(i))] : [])]),
      rules: [
        `From the third figure on, the number of dots is the last two figures added together (${N(0)}, ${N(1)}, ${N(2)}, ${N(3)} and so on).`,
        `The dots alternate between ${FILL_WORD[first]} and ${FILL_WORD[flipFill(first)]}.`,
      ],
      answerNote: (i) => `So the figure needed has ${N(i)} ${N(i) === 1 ? 'dot' : 'dots'}.`,
    };
  },
};

const quickeningArrow: Family = {
  id: 'abs-quickening-arrow',
  tier: 3,
  make(rng) {
    const dir = rng.pick([1, -1]);
    const r0 = rng.pick(ALL_ROTATIONS);
    const n0 = rng.int(6, 7);
    const first = rng.pick<Fill>(['solid', 'none']);
    const draw = (rot: number, n: number, f: Fill) => fig(shape('circle', 50, 40, 35, 'none'), shape('arrow', 50, 40, 25, f, { rotate: rot }), row('square', n, 90, 5, 13));
    const R = (i: number) => r0 + dir * 45 * tri(i);
    const N = (i: number) => Math.max(0, n0 - i);
    const F = (i: number) => (i % 2 === 0 ? first : flipFill(first));
    return {
      frame: (i) => draw(R(i), N(i), F(i)),
      wrong: (i) => [
        draw(R(i) - dir * 45, N(i), F(i)),
        draw(R(i), N(i) + 1, F(i)),
        draw(R(i), N(i), flipFill(F(i))),
        draw(R(i) + 180, N(i), F(i)),
        draw(R(i) + dir * 45, N(i), F(i)),
        ...(N(i) > 0 ? [draw(R(i), N(i) - 1, F(i))] : []),
      ],
      rules: [
        `The arrow turns ${dir > 0 ? 'clockwise' : 'anticlockwise'}, by 45° more each time: 45°, then 90°, then 135°, and so on.`,
        'One small square is taken away each time.',
        `The arrow alternates between ${FILL_WORD[first]} and ${FILL_WORD[flipFill(first)]}.`,
      ],
    };
  },
};

const zigzagSides: Family = {
  id: 'abs-zigzag-sides',
  tier: 3,
  make(rng) {
    const s0 = rng.int(3, 4);
    const less = rng.pick([1, 2]);
    const fills = rng.sample<Fill>(['none', 'grey', 'solid', 'hatched'], 3);
    const draw = (sides: number, n: number, f: Fill) => fig(shape('polygon', 50, 40, 33, f, { sides }), row('circle', n, 89, 4, 12.5));
    // Up two, down one, up two, down one.
    const S = (i: number) => Math.min(8, s0 + Math.floor(i / 2) + (i % 2) * 2);
    const F = (i: number) => fills[mod(i, 3)];
    return {
      frame: (i) => draw(S(i), S(i) - less, F(i)),
      wrong: (i) => [
        draw(S(i), S(i) - less + 1, F(i)),
        draw(S(i), S(i) - less, F(i + 1)),
        ...(S(i) > 3 ? [draw(S(i) - 1, S(i) - less - 1, F(i))] : []),
        ...(S(i) < 8 ? [draw(S(i) + 1, S(i) - less + 1, F(i))] : []),
        draw(S(i), S(i) - less, F(i + 2)),
        ...(S(i) > 3 ? [draw(S(i) - 1, S(i) - less, F(i))] : []),
      ],
      rules: [
        `The number of sides goes up by two, then down by one, and repeats (${S(0)}, ${S(1)}, ${S(2)}, ${S(3)} and so on).`,
        `There ${less === 1 ? 'is always one fewer dot' : 'are always two fewer dots'} than the shape has sides.`,
        `The shading repeats in a cycle of three: ${fillCycleWords(fills)}.`,
      ],
      answerNote: (i) => `So the figure needed has ${S(i)} sides and ${S(i) - less} ${S(i) - less === 1 ? 'dot' : 'dots'}.`,
    };
  },
};

const cornerFour: Family = {
  id: 'abs-corner-four',
  tier: 2,
  make(rng) {
    const kinds = rng.shuffle<ShapeKind>(['circle', 'square', 'triangle', 'star']);
    const dir = rng.pick([1, -1]);
    const jump = rng.pick([-dir, 2]);
    const c0 = rng.int(0, 3);
    const draw = (turned: number, black: number, order = kinds) =>
      fig(
        order.map((k, j) => {
          const at = mod(j + turned, 4);
          return shape(k, ...CORNERS[at], 17, at === mod(black, 4) ? 'solid' : 'none');
        }),
      );
    const T = (i: number) => dir * i;
    const B = (i: number) => c0 + jump * i;
    const swapped = [kinds[1], kinds[0], kinds[2], kinds[3]];
    return {
      frame: (i) => draw(T(i), B(i)),
      wrong: (i) => [draw(T(i), B(i) + 1), draw(T(i) - dir, B(i)), draw(T(i), B(i) - 1), draw(T(i), B(i), swapped), draw(T(i) + dir, B(i)), draw(T(i), B(i) + 2)],
      rules: [
        `All four shapes move one corner ${dir > 0 ? 'clockwise' : 'anticlockwise'} each time.`,
        jump === 2
          ? 'The black shading jumps to the opposite corner each time, whichever shape is there.'
          : `The black shading moves one corner ${jump > 0 ? 'clockwise' : 'anticlockwise'} each time, whichever shape is there.`,
      ],
    };
  },
};

const PIPS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [[-1, -1], [1, 1]],
  3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};

const twoDice: Family = {
  id: 'abs-two-dice',
  tier: 3,
  make(rng) {
    const fast = rng.pick([2, -2]);
    const slow = rng.pick([1, -1]);
    const f0 = rng.int(1, 6);
    // Starting here would hide the moment the slow die passes six or one until the answer itself.
    const hidden = slow > 0 ? 2 : 5;
    const s0 = rng.pick([1, 2, 3, 4, 5, 6].filter((n) => n !== hidden));
    const fastLeft = rng.chance(0.5);
    const greyLeftFirst = rng.chance(0.5);
    const face = (n: number) => mod(n - 1, 6) + 1;
    const die = (x: number, n: number, fill: Fill) => [
      shape('square', x, 50, 24, fill),
      ...PIPS[n].map(([dx, dy]) => shape('circle', x + dx * 11.5, 50 + dy * 11.5, 3.7, 'solid')),
    ];
    const draw = (quick: number, steady: number, greyLeft: boolean) =>
      fig(die(26, face(fastLeft ? quick : steady), greyLeft ? 'grey' : 'none'), die(74, face(fastLeft ? steady : quick), greyLeft ? 'none' : 'grey'));
    const Q = (i: number) => f0 + fast * i;
    const S = (i: number) => s0 + slow * i;
    const G = (i: number) => (i % 2 === 0) === greyLeftFirst;
    const words = (step: number) => {
      const by = Math.abs(step) === 1 ? 'one' : 'two';
      return step > 0 ? `goes up by ${by} each time, starting again from one after six` : `goes down by ${by} each time, starting again from six after one`;
    };
    return {
      frame: (i) => draw(Q(i), S(i), G(i)),
      wrong: (i) => [
        draw(Q(i), S(i) - slow, G(i)),
        draw(Q(i) - Math.sign(fast), S(i), G(i)),
        draw(Q(i), S(i), !G(i)),
        draw(Q(i), S(i) + slow, G(i)),
        draw(Q(i) + Math.sign(fast), S(i), G(i)),
      ],
      rules: [
        `The ${fastLeft ? 'left' : 'right'} die ${words(fast)}.`,
        `The ${fastLeft ? 'right' : 'left'} die ${words(slow)}.`,
        'The two dice take turns to be grey.',
      ],
      answerNote: (i) => `So the dice needed show ${face(fastLeft ? Q(i) : S(i))} on the left and ${face(fastLeft ? S(i) : Q(i))} on the right.`,
    };
  },
};

export const NEW_TIER_2: Family[] = [cornerFour];
export const NEW_TIER_3: Family[] = [polygonRing, spokeWheel, blockColumns, dotSums, quickeningArrow, zigzagSides, twoDice];
/** New patterns that stay readable when drawn at half size. */
export const NEW_SMALL: Family[] = [blockColumns, cornerFour];
