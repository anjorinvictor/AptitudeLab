// Quick chart questions in the format of the last test: one pie chart, bar
// chart or line graph, and questions that take one to three short steps.
//
// Each context below (a survey, a garage, a farm) is its own template. A seed
// picks fresh figures and two different questions for the level asked for:
// 1 reads one or two values, 2 adds percentages and ratios, 3 works backwards
// or looks ahead.

import type { Exhibit, GroupTemplate, Question, Tier } from '../../types';
import { LETTERS, num, round } from '../../lib/format';
import { notes, numberOptions, setOptionLevel, textOptions, type Built } from '../../lib/options';
import { createRng, type Rng } from '../../lib/rng';
import { composition, numericalQuestion, ratio } from './helpers';
import { NUM, type NumTopic } from '../topicNames';

/* ------------------------------ Shared helpers ------------------------------ */

type Fmt = (n: number) => string;

interface Ask {
  /** The skill it tests, shown on the results page. */
  topic: NumTopic;
  prompt: string;
  steps: string[];
  why: string;
  formula?: string;
  /** Numeric answers: the value, how to print it, and common slips with what went wrong. */
  value?: number;
  fmt?: Fmt;
  slips?: [number, string][];
  /** Text answers: the right one and at least four others, with notes for any of them. */
  answer?: string;
  others?: [string, string?][];
  /** Text answers that have a natural order (days, years): every option, in order. */
  ordered?: string[];
}

const count: Fmt = (n) => num(n, 1);
const pc: Fmt = (n) => `${num(n, 1)}%`;
const sum = (v: number[]) => v.reduce((s, x) => s + x, 0);
const isWhole = (n: number) => Math.abs(n - Math.round(n)) < 1e-9;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const ONE_DP = ' Give your answer to one decimal place.';
/** "On which day", "At which site", "In which month". */
const which = (each: string) => `${each === 'day' ? 'On' : each === 'site' || each === 'farm' ? 'At' : 'In'} which ${each}`;

function toQuestion(id: string, rng: Rng, a: Ask): Question {
  let built: Built;
  let wrong;
  if (a.ordered) {
    const options = a.ordered.map((label, i) => ({ id: LETTERS[i], label }));
    const idOf = (label: string) => options.find((o) => o.label === label)?.id;
    built = { options, answer: idOf(a.answer!)!, idOf };
  } else if (a.answer !== undefined) {
    built = textOptions(rng, a.answer, a.others!.map(([label]) => label), 5);
    if (built.options.length < 5) throw new Error(`Only ${built.options.length} options for "${a.prompt}"`);
    wrong = notes(built, a.others!.flatMap(([label, note]) => (note ? [[label, note] as [string, string]] : [])));
  } else {
    // Wrong values are rounded like the right one, so an odd decimal never gives the answer away.
    const grain = a.value! >= 10_000 && a.value! % 1000 === 0 ? 1000 : isWhole(a.value!) ? 1 : 0;
    const tidy = (v: number) => (grain ? Math.round(v / grain) * grain : v);
    const slips = a.slips!.map(([v, note]) => [tidy(v), note] as [number, string]).filter(([v]) => Number.isFinite(v) && v > 0);
    built = numberOptions(rng, a.value!, slips.map(([v]) => v), a.fmt!, 5);
    wrong = notes(built, slips.map(([v, note]) => [a.fmt!(v), note]));
  }
  // Working that ends on more decimals than the options show says how it was rounded.
  const rounded = a.prompt.endsWith(ONE_DP) && !a.steps.join(' ').includes(num(a.value!, 1)) ? [`To one decimal place: ${a.fmt!(a.value!)}.`] : [];
  return numericalQuestion({ id, prompt: a.prompt, built, explanation: a.why, solution: [...a.steps, ...rounded], formula: a.formula, wrong, topic: NUM[a.topic] });
}

/** Builds a template: `data` makes the figures, `asks` lists the question types for each level. */
function quickTemplate<T>(
  id: string,
  data: (rng: Rng, tier: Tier) => T,
  exhibit: (d: T) => Exhibit,
  asks: Record<Tier, ((d: T, rng: Rng) => Ask | null)[]>,
): GroupTemplate {
  return {
    id,
    category: 'numerical',
    tier: 1,
    build(seed, tier) {
      const rng = createRng(seed);
      setOptionLevel(tier, false);
      try {
        const d = data(rng, tier);
        const questions: Question[] = [];
        for (const ask of rng.shuffle(asks[tier])) {
          if (questions.length === 2) break;
          const a = ask(d, rng);
          if (a) questions.push(toQuestion(`${id}-${tier}-${seed}-${questions.length + 1}`, rng, a));
        }
        if (questions.length < 2) throw new Error('Not enough questions fit this data');
        return { id: `${id}-${tier}-${seed}`, category: 'numerical', tier, exhibits: [exhibit(d)], questions, provenance: questions[0].provenance };
      } finally {
        setOptionLevel(2);
      }
    },
  };
}

/** Distinct values between lo and hi. `ok` adds a condition, such as a whole-number average. */
function values(rng: Rng, n: number, lo: number, hi: number, step: number, ok: (v: number[]) => boolean = () => true): number[] {
  const all = Array.from({ length: Math.floor((hi - lo) / step) + 1 }, (_, i) => lo + i * step);
  for (let i = 0; i < 400; i++) {
    const v = rng.sample(all, n);
    if (ok(v)) return v;
  }
  throw new Error('No suitable values');
}

const pairs = (n: number) => Array.from({ length: n }, (_, a) => Array.from({ length: n }, (_, b) => [a, b] as [number, number]).filter(([x, y]) => x !== y)).flat();

/** Ratio answers with the usual mistakes. */
function ratioAsk(prompt: string, nameX: string, nameY: string, x: number, y: number, show: Fmt): Ask {
  const right = ratio(x, y);
  const [p, q] = right.split(' : ').map(Number);
  return {
    topic: 'ratio',
    prompt,
    answer: right,
    others: [
      [ratio(y, x), 'This is the ratio the wrong way round.'],
      [ratio(x, x + y), `This compares ${nameX} with the two together, not with ${nameY}.`],
      [ratio(y, x + y), `This compares ${nameY} with the two together.`],
      [`${p + 1} : ${q}`],
      [`${p} : ${q + 1}`],
      [`${p + 1} : ${q + 1}`],
      [`${p + 2} : ${q}`],
    ].filter(([label]) => label !== right) as [string, string?][],
    steps: [`Write the two figures in the order asked: ${show(x)} : ${show(y)}.`, `Divide both sides by their highest common factor: ${right}.`],
    why: `In its lowest terms, ${nameX} to ${nameY} is ${right}.`,
  };
}

/* ------------------------------ Pie charts ------------------------------ */

interface PieContext {
  id: string;
  title: string;
  labels: string[];
  fmt: Fmt;
  /** 1 for people and things, 1000 for sums of money. */
  scale: number;
  whole: (t: string) => string;
  how: (x: string) => string;
  both: (x: string, y: string) => string;
  more: (x: string, y: string) => string;
  given: (n: string, x: string) => string;
  total: string;
  neither: (x: string, y: string) => string;
  /** Set for groups of people, to ask about a share of one slice. */
  people?: (x: string) => string;
}

/** Wording for contexts that count things: "How many students chose Tennis?" */
const counting = (things: string, verb: string, whole: (t: string) => string, total: string) => ({
  fmt: count,
  scale: 1,
  whole,
  how: (x: string) => `How many ${things} ${verb} ${x}?`,
  both: (x: string, y: string) => `How many ${things} ${verb} either ${x} or ${y}?`,
  more: (x: string, y: string) => `How many more ${things} ${verb} ${x} than ${y}?`,
  given: (n: string, x: string) => `${n} ${things} ${verb} ${x}.`,
  total,
  neither: (x: string, y: string) => `How many ${things} ${verb} neither ${x} nor ${y}?`,
});

const naira: Fmt = (n) => `₦${num(n, 0)}`;

const PIES: PieContext[] = [
  {
    id: 'films',
    title: 'Favourite type of film among students',
    labels: ['Action', 'Comedy', 'Drama', 'Horror', 'Romance'],
    ...counting('students', 'chose', (t) => `${t} students took part in the survey.`, 'How many students took part in the survey?'),
    people: (x) => `the students who chose ${x}`,
  },
  {
    id: 'travel',
    title: 'How factory workers travel to work',
    labels: ['Bus', 'Car', 'Motorcycle', 'Train', 'Bicycle'],
    ...counting('workers', 'travel by', (t) => `The factory has ${t} workers.`, 'How many workers does the factory have?'),
    people: (x) => `the workers who travel by ${x}`,
  },
  {
    id: 'household',
    title: 'How a family spends its monthly income',
    labels: ['Food', 'Rent', 'School fees', 'Transport', 'Savings'],
    fmt: naira,
    scale: 1000,
    whole: (t) => `The family’s monthly income is ${t}.`,
    how: (x) => `How much goes on ${x}?`,
    both: (x, y) => `How much goes on ${x} and ${y} together?`,
    more: (x, y) => `How much more goes on ${x} than on ${y}?`,
    given: (n, x) => `${n} goes on ${x}.`,
    total: 'What is the family’s monthly income?',
    neither: (x, y) => `How much is left after ${x} and ${y}?`,
  },
  {
    id: 'crops',
    title: 'Land planted with each crop on a farm',
    labels: ['Maize', 'Cassava', 'Yam', 'Rice', 'Beans'],
    ...counting('hectares', 'are planted with', (t) => `The farm covers ${t} hectares.`, 'How many hectares does the farm cover?'),
  },
  {
    id: 'sports',
    title: 'Favourite sport of pupils in a school',
    labels: ['Football', 'Basketball', 'Tennis', 'Athletics', 'Volleyball'],
    ...counting('pupils', 'chose', (t) => `The school has ${t} pupils.`, 'How many pupils does the school have?'),
    people: (x) => `the pupils who chose ${x}`,
  },
  {
    id: 'power',
    title: 'Sources of electricity used by a factory',
    labels: ['Gas', 'Diesel', 'Solar', 'National grid', 'Wind'],
    ...counting('kilowatt-hours', 'came from', (t) => `The factory used ${t} kilowatt-hours in a week.`, 'How many kilowatt-hours did the factory use in the week?'),
  },
  {
    id: 'grades',
    title: 'Grades in a Chemistry examination',
    labels: ['Grade A', 'Grade B', 'Grade C', 'Grade D', 'Grade F'],
    ...counting('candidates', 'got', (t) => `${t} candidates sat the examination.`, 'How many candidates sat the examination?'),
    people: (x) => `the candidates who got ${x}`,
  },
  {
    id: 'water',
    title: 'Water used in a hostel in one day',
    labels: ['Bathing', 'Laundry', 'Cooking', 'Cleaning', 'Drinking'],
    ...counting('litres', 'were used for', (t) => `The hostel used ${t} litres of water.`, 'How many litres of water did the hostel use?'),
  },
  {
    id: 'languages',
    title: 'Languages studied at an evening school',
    labels: ['French', 'Arabic', 'Spanish', 'German', 'Mandarin'],
    ...counting('learners', 'study', (t) => `The school has ${t} learners, and each studies one language.`, 'How many learners does the school have?'),
    people: (x) => `the learners who study ${x}`,
  },
  {
    id: 'waste',
    title: 'Waste collected from an estate in a year',
    labels: ['Food', 'Plastic', 'Paper', 'Glass', 'Metal'],
    fmt: count,
    scale: 1,
    whole: (t) => `${t} tonnes of waste were collected.`,
    how: (x) => `How many tonnes of ${x.toLowerCase()} waste were collected?`,
    both: (x, y) => `How many tonnes of ${x.toLowerCase()} and ${y.toLowerCase()} waste were collected altogether?`,
    more: (x, y) => `How many more tonnes of ${x.toLowerCase()} waste than ${y.toLowerCase()} waste were collected?`,
    given: (n, x) => `${n} tonnes of ${x.toLowerCase()} waste were collected.`,
    total: 'How many tonnes of waste were collected in all?',
    neither: (x, y) => `How many tonnes of waste were neither ${x.toLowerCase()} nor ${y.toLowerCase()}?`,
  },
  {
    id: 'supermarket',
    title: 'Daily sales at a supermarket, by department',
    labels: ['Groceries', 'Drinks', 'Toiletries', 'Electronics', 'Clothing'],
    fmt: naira,
    scale: 1000,
    whole: (t) => `The supermarket took ${t} in the day.`,
    how: (x) => `How much came from ${x}?`,
    both: (x, y) => `How much came from ${x} and ${y} together?`,
    more: (x, y) => `How much more came from ${x} than from ${y}?`,
    given: (n, x) => `${n} came from ${x}.`,
    total: 'How much did the supermarket take in the day?',
    neither: (x, y) => `How much came from departments other than ${x} and ${y}?`,
  },
  {
    id: 'library',
    title: 'Books borrowed from a library in a month',
    labels: ['Fiction', 'Science', 'History', 'Business', 'Biography'],
    fmt: count,
    scale: 1,
    whole: (t) => `${t} books were borrowed.`,
    how: (x) => `How many ${x} books were borrowed?`,
    both: (x, y) => `How many ${x} and ${y} books were borrowed altogether?`,
    more: (x, y) => `How many more ${x} books than ${y} books were borrowed?`,
    given: (n, x) => `${n} ${x} books were borrowed.`,
    total: 'How many books were borrowed in all?',
    neither: (x, y) => `How many of the books were neither ${x} nor ${y}?`,
  },
  {
    id: 'downtime',
    title: 'Causes of lost production time at a plant',
    labels: ['Power failure', 'Worn parts', 'Lack of materials', 'Operator error', 'Planned service'],
    ...counting('hours', 'were lost to', (t) => `The plant lost ${t} hours in the year.`, 'How many hours did the plant lose in the year?'),
  },
  {
    id: 'payments',
    title: 'How customers paid at a shop',
    labels: ['Transfer', 'Card', 'Cash', 'USSD', 'Voucher'],
    ...counting('customers', 'paid by', (t) => `The shop served ${t} customers.`, 'How many customers did the shop serve?'),
    people: (x) => `the customers who paid by ${x}`,
  },
  {
    id: 'refinery',
    title: 'Products made by a small refinery in a day',
    labels: ['Petrol', 'Diesel', 'Kerosene', 'Jet fuel', 'Fuel oil'],
    ...counting('barrels', 'were', (t) => `The refinery made ${t} barrels of products.`, 'How many barrels of products did the refinery make?'),
  },
  {
    id: 'radio',
    title: 'What listeners want to hear more of on a radio station',
    labels: ['News', 'Music', 'Sport', 'Comedy', 'Talk shows'],
    ...counting('listeners', 'asked for', (t) => `${t} listeners replied.`, 'How many listeners replied?'),
    people: (x) => `the listeners who asked for ${x}`,
  },
  {
    id: 'blood',
    title: 'Blood groups of donors at a hospital',
    labels: ['Group O', 'Group A', 'Group B', 'Group AB'],
    ...counting('donors', 'are in', (t) => `The hospital has ${t} donors.`, 'How many donors does the hospital have?'),
    people: (x) => `the donors in ${x}`,
  },
  {
    id: 'election',
    title: 'Votes in a students’ union election',
    labels: ['Adaeze', 'Bello', 'Chidi', 'Dayo', 'Ebiere'],
    ...counting('voters', 'chose', (t) => `${t} students voted.`, 'How many students voted?'),
    people: (x) => `the voters who chose ${x}`,
  },
];

interface PieData {
  c: PieContext;
  T: number;
  p: number[];
  /** Three different slices; p[a] is larger than p[b]. */
  a: number;
  b: number;
  d: number;
}

function pieData(c: PieContext, rng: Rng, tier: Tier): PieData {
  const n = c.labels.length;
  const step = tier === 3 ? 1 : 5;
  let p: number[] = [];
  do p = composition(rng.next, 100, n, step, tier === 3 ? 7 : 5);
  while (new Set(p).size < n);
  const [x, y, d] = rng.sample(p.map((_, i) => i), 3);
  const [a, b] = p[x] > p[y] ? [x, y] : [y, x];
  // Every slice comes to a whole number.
  const T = c.scale * (tier === 3 ? rng.step(300, 1500, 100) : rng.step(160, 960, 20));
  return { c, T, p, a, b, d };
}

const PIE_ASKS: Record<Tier, ((k: PieData, rng: Rng) => Ask | null)[]> = {
  1: [
    ({ c, T, p, a, b, d }) => {
      const v = (T * p[a]) / 100;
      return {
        topic: 'percent',
        prompt: `${c.whole(c.fmt(T))} ${c.how(c.labels[a])}`,
        value: v,
        fmt: c.fmt,
        slips: [
          [(T * p[b]) / 100, `This uses the ${c.labels[b]} slice (${p[b]}%) instead of ${c.labels[a]} (${p[a]}%).`],
          [T - v, `This is everything except ${c.labels[a]}.`],
          [(T * p[d]) / 100, `This uses the ${c.labels[d]} slice (${p[d]}%).`],
        ],
        steps: [`${c.labels[a]} is ${p[a]}% of the total.`, `${c.fmt(T)} × ${p[a]} ÷ 100 = ${c.fmt(v)}.`],
        why: `${p[a]}% of ${c.fmt(T)} is ${c.fmt(v)}.`,
        formula: 'Share = total × percentage ÷ 100',
      };
    },
    ({ c, T, p, a, b }) => {
      const v = (T * (p[a] + p[b])) / 100;
      return {
        topic: 'percent',
        prompt: `${c.whole(c.fmt(T))} ${c.both(c.labels[a], c.labels[b])}`,
        value: v,
        fmt: c.fmt,
        slips: [
          [(T * p[a]) / 100, `This counts ${c.labels[a]} only.`],
          [(T * (p[a] - p[b])) / 100, 'This subtracts the two slices instead of adding them.'],
          [T - v, 'This is all the other slices.'],
        ],
        steps: [`Add the two slices: ${p[a]}% + ${p[b]}% = ${p[a] + p[b]}%.`, `${c.fmt(T)} × ${p[a] + p[b]} ÷ 100 = ${c.fmt(v)}.`],
        why: `Together the two slices are ${p[a] + p[b]}% of ${c.fmt(T)}, which is ${c.fmt(v)}.`,
        formula: 'Share = total × percentage ÷ 100',
      };
    },
    ({ c, T, p, a, b }) => {
      const v = (T * (p[a] - p[b])) / 100;
      return {
        topic: 'percent',
        prompt: `${c.whole(c.fmt(T))} ${c.more(c.labels[a], c.labels[b])}`,
        value: v,
        fmt: c.fmt,
        slips: [
          [(T * (p[a] + p[b])) / 100, 'This adds the two slices instead of finding the difference.'],
          [(T * p[a]) / 100, `This is ${c.labels[a]} alone.`],
          [(T * p[b]) / 100, `This is ${c.labels[b]} alone.`],
        ],
        steps: [`The slices differ by ${p[a]}% − ${p[b]}% = ${p[a] - p[b]}%.`, `${c.fmt(T)} × ${p[a] - p[b]} ÷ 100 = ${c.fmt(v)}.`],
        why: `The difference is ${p[a] - p[b]}% of ${c.fmt(T)}, which is ${c.fmt(v)}.`,
      };
    },
    ({ c, p, a, b }) => {
      const v = p[a] * 3.6;
      const deg: Fmt = (n) => `${num(n, 1)}°`;
      return {
        topic: 'percent',
        prompt: `What angle does the ${c.labels[a]} slice make at the centre of the pie chart?`,
        value: v,
        fmt: deg,
        slips: [
          [p[a] * 1.8, 'This takes the percentage of 180° instead of 360°.'],
          [p[a], 'This is the percentage, not the angle.'],
          [360 - v, 'This is the angle of the other slices together.'],
          [p[b] * 3.6, `This is the angle of the ${c.labels[b]} slice.`],
        ],
        steps: [`The whole circle is 360°, and ${c.labels[a]} is ${p[a]}% of it.`, `360 × ${p[a]} ÷ 100 = ${deg(v)}.`],
        why: `${p[a]}% of 360° is ${deg(v)}.`,
        formula: 'Angle = percentage ÷ 100 × 360°',
      };
    },
  ],
  2: [
    ({ c, T, p, a, b }) => {
      const v = (T * p[a]) / 100;
      return {
        topic: 'percent',
        prompt: `${c.given(c.fmt(v), c.labels[a])} ${c.total}`,
        value: T,
        fmt: c.fmt,
        slips: [
          [T - v, `This leaves out ${c.labels[a]} itself.`],
          [(v * 100) / p[b], `This divides by the ${c.labels[b]} percentage.`],
          [v * (1 + p[a] / 100), `This adds ${p[a]}% to the figure. The figure is ${p[a]}% of the total, so divide by ${p[a]} and multiply by 100.`],
        ],
        steps: [`${c.fmt(v)} is ${p[a]}% of the total.`, `${c.fmt(v)} ÷ ${p[a]} × 100 = ${c.fmt(T)}.`],
        why: `If ${p[a]}% is ${c.fmt(v)}, then 100% is ${c.fmt(T)}.`,
        formula: 'Total = part ÷ percentage × 100',
      };
    },
    ({ c, T, p, a, b, d }) => {
      const va = (T * p[a]) / 100;
      const vb = (T * p[b]) / 100;
      return {
        topic: 'percent',
        prompt: `${c.given(c.fmt(va), c.labels[a])} ${c.how(c.labels[b])}`,
        value: vb,
        fmt: c.fmt,
        slips: [
          [T, 'This is the total, not the slice asked for.'],
          [(va * p[b]) / 100, `This takes ${p[b]}% of ${c.labels[a]} instead of ${p[b]}% of the total.`],
          [(T * p[d]) / 100, `This is ${c.labels[d]}.`],
          [va - (p[a] - p[b]) * c.scale, 'This subtracts percentage points from an amount.'],
        ],
        steps: [`${p[a]}% of the total is ${c.fmt(va)}, so 1% is ${num(va / p[a], 2)}.`, `${c.labels[b]} is ${p[b]}%: ${num(va / p[a], 2)} × ${p[b]} = ${c.fmt(vb)}.`],
        why: `Find 1% first, then multiply by ${p[b]}.`,
      };
    },
    ({ c, p, a, b }) => ratioAsk(`What is the ratio of ${c.labels[a]} to ${c.labels[b]} in its lowest terms?`, c.labels[a], c.labels[b], p[a], p[b], (n) => `${n}%`),
    ({ c, T, p, a, b }) => {
      const rest = 100 - p[a] - p[b];
      const v = (T * rest) / 100;
      return {
        topic: 'percent',
        prompt: `${c.whole(c.fmt(T))} ${c.neither(c.labels[a], c.labels[b])}`,
        value: v,
        fmt: c.fmt,
        slips: [
          [T - v, `This is ${c.labels[a]} and ${c.labels[b]} themselves.`],
          [(T * (100 - p[a])) / 100, `This still includes ${c.labels[b]}.`],
          [(T * (100 - p[b])) / 100, `This still includes ${c.labels[a]}.`],
        ],
        steps: [`The other slices add up to 100% − ${p[a]}% − ${p[b]}% = ${rest}%.`, `${c.fmt(T)} × ${rest} ÷ 100 = ${c.fmt(v)}.`],
        why: `${rest}% of ${c.fmt(T)} is ${c.fmt(v)}.`,
      };
    },
    ({ c, T, p, a }, rng) => {
      if (!c.people) return null;
      const slice = (T * p[a]) / 100;
      const w = rng.shuffle([20, 25, 30, 40, 45, 60, 75]).find((x) => isWhole((slice * x) / 100));
      if (!w) return null;
      const v = (slice * (100 - w)) / 100;
      return {
        topic: 'percent',
        prompt: `${c.whole(c.fmt(T))} ${w}% of ${c.people(c.labels[a])} are women. How many of them are men?`,
        value: v,
        fmt: c.fmt,
        slips: [
          [slice - v, 'This is the number of women.'],
          [slice, `This is everyone in the ${c.labels[a]} slice, men and women.`],
          [(T * (100 - w)) / 100, `This takes ${100 - w}% of the whole total, not of the ${c.labels[a]} slice.`],
        ],
        steps: [`${c.labels[a]}: ${c.fmt(T)} × ${p[a]} ÷ 100 = ${c.fmt(slice)}.`, `Men are 100% − ${w}% = ${100 - w}% of these: ${c.fmt(slice)} × ${100 - w} ÷ 100 = ${c.fmt(v)}.`],
        why: `${100 - w}% of ${c.fmt(slice)} is ${c.fmt(v)}.`,
      };
    },
  ],
  3: [
    ({ c, T, p, a, b }) => {
      const gap = (T * (p[a] - p[b])) / 100;
      return {
        topic: 'percent',
        prompt: `The difference between ${c.labels[a]} and ${c.labels[b]} is ${c.fmt(gap)}. ${c.total}`,
        value: T,
        fmt: c.fmt,
        slips: [
          [(gap * 100) / p[a], `This divides by the ${c.labels[a]} percentage instead of the gap between the two slices.`],
          [(gap * 100) / p[b], `This divides by the ${c.labels[b]} percentage instead of the gap between the two slices.`],
          [(gap * 100) / (p[a] + p[b]), 'This divides by the sum of the two percentages instead of their difference.'],
        ],
        steps: [`The slices differ by ${p[a]}% − ${p[b]}% = ${p[a] - p[b]}%.`, `${p[a] - p[b]}% of the total is ${c.fmt(gap)}.`, `${c.fmt(gap)} ÷ ${p[a] - p[b]} × 100 = ${c.fmt(T)}.`],
        why: `If ${p[a] - p[b]}% is ${c.fmt(gap)}, the total is ${c.fmt(T)}.`,
      };
    },
    ({ c, T, p, a }, rng) => {
      for (let i = 0; i < 60; i++) {
        const g = rng.pick([10, 20, 25, 50]);
        const q = p[a] + rng.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 8, 10]);
        const next = T * (1 + g / 100);
        const v = (next * q) / 100;
        if (q < 4 || q === p[a] || !isWhole(next / c.scale) || !isWhole(v / c.scale)) continue;
        return {
          topic: 'change',
          prompt: `${c.whole(c.fmt(T))} Next time the total is expected to be ${g}% higher, and the share for ${c.labels[a]} is expected to change from ${p[a]}% to ${q}%. What will the figure for ${c.labels[a]} be?`,
          value: v,
          fmt: c.fmt,
          slips: [
            [(T * q) / 100, `This uses the new share but leaves out the ${g}% rise in the total.`],
            [(next * p[a]) / 100, `This uses the old share of ${p[a]}%.`],
            [(T * p[a]) / 100, 'This is the figure now, not the new one.'],
          ],
          steps: [`New total: ${c.fmt(T)} × ${num(1 + g / 100, 2)} = ${c.fmt(next)}.`, `${c.labels[a]} will be ${q}% of it: ${c.fmt(next)} × ${q} ÷ 100 = ${c.fmt(v)}.`],
          why: `Raise the total first, then take ${q}% of it.`,
        };
      }
      return null;
    },
    ({ c, p, a, b }) => {
      const v = (p[a] / (100 - p[b])) * 100;
      return {
        topic: 'percent',
        prompt: `If ${c.labels[b]} is left out, what percentage of the rest is ${c.labels[a]}?${isWhole(v) ? '' : ONE_DP}`,
        value: v,
        fmt: pc,
        slips: [
          [p[a], `This is the share of the whole, with ${c.labels[b]} still included.`],
          [p[a] + p[b], 'This adds the two percentages.'],
          [(p[a] / (100 + p[b])) * 100, `This adds ${p[b]}% to the total instead of taking it away.`],
          [(p[a] * (100 - p[b])) / 100, `This multiplies by ${100 - p[b]}% instead of dividing by it.`],
        ],
        steps: [`Without ${c.labels[b]}, the rest is 100% − ${p[b]}% = ${100 - p[b]}%.`, `${p[a]} ÷ ${100 - p[b]} × 100 = ${pc(v)}.`],
        why: `${c.labels[a]} is ${p[a]} out of the remaining ${100 - p[b]}.`,
      };
    },
    ({ c, T, p, a }) => {
      if (!c.people || !isWhole(T / 4)) return null;
      const extra = T / 4;
      const now = (T * p[a]) / 100;
      const v = ((now + extra) / (T + extra)) * 100;
      return {
        topic: 'percent',
        prompt: `${c.whole(c.fmt(T))} If ${c.fmt(extra)} more people were added, all of them under ${c.labels[a]}, what percentage of the new total would ${c.labels[a]} be?${isWhole(v) ? '' : ONE_DP}`,
        value: v,
        fmt: pc,
        slips: [
          [p[a] + 25, 'This adds 25 percentage points but keeps the old total.'],
          [(now / (T + extra)) * 100, `This leaves the new people out of ${c.labels[a]}.`],
          [p[a], 'This is the share before anyone was added.'],
        ],
        steps: [
          `${c.labels[a]} now: ${c.fmt(T)} × ${p[a]} ÷ 100 = ${c.fmt(now)}.`,
          `After: ${c.fmt(now)} + ${c.fmt(extra)} = ${c.fmt(now + extra)}, out of ${c.fmt(T)} + ${c.fmt(extra)} = ${c.fmt(T + extra)}.`,
          `${c.fmt(now + extra)} ÷ ${c.fmt(T + extra)} × 100 = ${pc(v)}.`,
        ],
        why: 'Both the slice and the total grow, so work out both before dividing.',
      };
    },
    ({ c, T, p, a, b }, rng) => {
      const va = (T * p[a]) / 100;
      const vb = (T * p[b]) / 100;
      const cut = rng.shuffle([10, 20, 25, 50]).find((x) => isWhole((va * x) / 100 / c.scale));
      if (!cut) return null;
      const moved = (va * cut) / 100;
      return {
        topic: 'percent',
        prompt: `${c.whole(c.fmt(T))} If ${cut}% of the figure for ${c.labels[a]} moved to ${c.labels[b]}, what would the figure for ${c.labels[b]} become?`,
        value: vb + moved,
        fmt: c.fmt,
        slips: [
          [vb * (1 + cut / 100), `This raises ${c.labels[b]} by ${cut}% of itself, not by ${cut}% of ${c.labels[a]}.`],
          [va - moved, `This is what is left in ${c.labels[a]}.`],
          [vb + (T * cut) / 100, `This moves ${cut}% of the whole total.`],
          [moved, 'This is only the amount that moved.'],
        ],
        steps: [
          `${c.labels[a]}: ${p[a]}% of ${c.fmt(T)} = ${c.fmt(va)}. ${c.labels[b]}: ${p[b]}% of ${c.fmt(T)} = ${c.fmt(vb)}.`,
          `${cut}% of ${c.fmt(va)} = ${c.fmt(moved)}.`,
          `${c.fmt(vb)} + ${c.fmt(moved)} = ${c.fmt(vb + moved)}.`,
        ],
        why: `${c.fmt(moved)} moves across, which takes ${c.labels[b]} to ${c.fmt(vb + moved)}.`,
      };
    },
  ],
};

const pieChart = (k: PieData): Exhibit => ({ type: 'pie', title: k.c.title, slices: k.c.labels.map((label, i) => ({ label, value: k.p[i] })) });

const pieTemplates = PIES.map((c) => quickTemplate(`quick-pie-${c.id}`, (rng, tier) => pieData(c, rng, tier), pieChart, PIE_ASKS));

/* ------------------------------ Bar charts ------------------------------ */

interface BarContext {
  id: string;
  title: string;
  /** Axis label. */
  unit: string;
  cats: string[];
  /** "the rainfall", "the number of cars serviced". */
  noun: string;
  /** "in May", "on Monday", "by Eagles". */
  at: (c: string) => string;
  /** What one bar stands for: "month", "day", "team". */
  each: string;
  lo: number;
  hi: number;
  step: number;
  fmt: Fmt;
  /** A price per unit, for "how much was earned" questions. */
  price?: { prompt: (at: string, price: string) => string; amounts: number[] };
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const on = (d: string) => `on ${d}`;
const inn = (d: string) => `in ${d}`;
const of = (d: string) => `at ${d}`;
const unitFmt = (unit: string): Fmt => (n) => `${num(n, 1)} ${unit}`;

const BARS: BarContext[] = [
  { id: 'rainfall', title: 'Rainfall in a town', unit: 'Rainfall (mm)', cats: ['April', 'May', 'June', 'July', 'August'], noun: 'the rainfall', at: inn, each: 'month', lo: 80, hi: 320, step: 10, fmt: unitFmt('mm') },
  {
    id: 'garage', title: 'Cars washed at a garage', unit: 'Cars', cats: DAYS, noun: 'the number of cars washed', at: on, each: 'day', lo: 15, hi: 75, step: 5, fmt: count,
    price: { prompt: (at, p) => `Each car wash costs ${p}. How much did the garage take ${at}?`, amounts: [1500, 2000, 2500, 3000] },
  },
  { id: 'goals', title: 'Goals scored by five teams in a season', unit: 'Goals', cats: ['Eagles', 'Lions', 'Rovers', 'Stars', 'United'], noun: 'the number of goals scored', at: (c) => `by ${c}`, each: 'team', lo: 20, hi: 80, step: 4, fmt: count },
  {
    id: 'bakery', title: 'Loaves sold by a bakery', unit: 'Loaves', cats: DAYS, noun: 'the number of loaves sold', at: on, each: 'day', lo: 200, hi: 800, step: 20, fmt: count,
    price: { prompt: (at, p) => `Each loaf costs ${p}. How much did the bakery take ${at}?`, amounts: [800, 900, 1200, 1500] },
  },
  { id: 'departments', title: 'Final-year students in five departments', unit: 'Students', cats: ['Biology', 'Chemistry', 'Geology', 'Maths', 'Physics'], noun: 'the number of students', at: inn, each: 'department', lo: 40, hi: 200, step: 10, fmt: count },
  {
    id: 'museum', title: 'Visitors to a museum', unit: 'Visitors', cats: DAYS, noun: 'the number of visitors', at: on, each: 'day', lo: 100, hi: 900, step: 20, fmt: count,
    price: { prompt: (at, p) => `Entry costs ${p} for each visitor. How much did the museum take ${at}?`, amounts: [500, 700, 1000, 1500] },
  },
  {
    id: 'bookshop', title: 'Textbooks sold by a bookshop', unit: 'Books', cats: ['January', 'February', 'March', 'April', 'May'], noun: 'the number of textbooks sold', at: inn, each: 'month', lo: 100, hi: 600, step: 20, fmt: count,
    price: { prompt: (at, p) => `Each textbook costs ${p}. How much did the bookshop take ${at}?`, amounts: [3500, 4000, 4500, 6000] },
  },
  {
    id: 'office-power', title: 'Electricity used on each floor of an office', unit: 'Electricity (kWh)', cats: ['Floor 1', 'Floor 2', 'Floor 3', 'Floor 4', 'Floor 5'], noun: 'the electricity used', at: (c) => `on ${c}`, each: 'floor', lo: 120, hi: 480, step: 20, fmt: unitFmt('kWh'),
    price: { prompt: (at, p) => `Electricity costs ${p} per kWh. What was the cost of the electricity used ${at}?`, amounts: [150, 200, 210, 220] },
  },
  {
    id: 'driver', title: 'Distance covered by a delivery driver', unit: 'Distance (km)', cats: DAYS, noun: 'the distance covered', at: on, each: 'day', lo: 60, hi: 260, step: 10, fmt: unitFmt('km'),
    price: { prompt: (at, p) => `The van costs ${p} per kilometre to run. How much did it cost to run ${at}?`, amounts: [90, 120, 150, 180] },
  },
  {
    id: 'cement', title: 'Bags of cement used at five sites', unit: 'Bags', cats: ['Site A', 'Site B', 'Site C', 'Site D', 'Site E'], noun: 'the number of bags used', at: of, each: 'site', lo: 100, hi: 600, step: 20, fmt: count,
    price: { prompt: (at, p) => `Each bag costs ${p}. How much was the cement used ${at} worth?`, amounts: [7000, 8000, 8500, 9000] },
  },
  {
    id: 'clinic', title: 'Patients seen at a clinic', unit: 'Patients', cats: DAYS, noun: 'the number of patients seen', at: on, each: 'day', lo: 30, hi: 150, step: 6, fmt: count,
    price: { prompt: (at, p) => `Each patient pays a fee of ${p}. How much did the clinic collect ${at}?`, amounts: [1000, 1500, 2000, 2500] },
  },
  { id: 'calls', title: 'Calls answered by five agents in a day', unit: 'Calls', cats: ['Aisha', 'Bola', 'Chika', 'Efe', 'Musa'], noun: 'the number of calls answered', at: (c) => `by ${c}`, each: 'agent', lo: 40, hi: 120, step: 4, fmt: count },
  {
    id: 'eggs', title: 'Crates of eggs sold by a farm', unit: 'Crates', cats: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5'], noun: 'the number of crates sold', at: inn, each: 'week', lo: 60, hi: 300, step: 10, fmt: count,
    price: { prompt: (at, p) => `Each crate sells for ${p}. How much did the farm take ${at}?`, amounts: [4000, 4500, 5000, 5500] },
  },
  { id: 'steel', title: 'Steel produced by five plants in a week', unit: 'Steel (tonnes)', cats: ['Plant P', 'Plant Q', 'Plant R', 'Plant S', 'Plant T'], noun: 'the steel produced', at: of, each: 'plant', lo: 120, hi: 720, step: 20, fmt: unitFmt('tonnes') },
];

interface BarData {
  c: BarContext;
  v: number[];
}

const BAR_ASKS: Record<Tier, ((k: BarData, rng: Rng) => Ask | null)[]> = {
  1: [
    ({ c, v }) => {
      const t = sum(v);
      return {
        topic: 'read',
        prompt: `What is the total for the five ${c.each}s?`,
        value: t,
        fmt: c.fmt,
        slips: [
          [t - v[4], `This leaves out the last ${c.each}.`],
          [t / 5, 'This is the average, not the total.'],
          [t - Math.min(...v), 'This leaves out the smallest bar.'],
        ],
        steps: [`Add the five bars: ${v.map((x) => num(x)).join(' + ')} = ${num(t)}.`],
        why: `The five figures add up to ${c.fmt(t)}.`,
      };
    },
    ({ c, v }) => {
      const s = [...v].sort((x, y) => y - x);
      return {
        topic: 'read',
        prompt: 'What is the difference between the highest and the lowest bar?',
        value: s[0] - s[4],
        fmt: c.fmt,
        slips: [
          [s[0] - s[3], 'This uses the second lowest bar.'],
          [s[1] - s[4], 'This uses the second highest bar.'],
          [s[0] + s[4], 'This adds the two figures.'],
          [s[0], 'This is the highest figure itself.'],
        ],
        steps: [`Highest: ${c.fmt(s[0])}. Lowest: ${c.fmt(s[4])}.`, `${num(s[0])} − ${num(s[4])} = ${num(s[0] - s[4])}.`],
        why: `${c.fmt(s[0])} less ${c.fmt(s[4])} is ${c.fmt(s[0] - s[4])}.`,
      };
    },
    ({ c, v }) => {
      const t = sum(v);
      const s = [...v].sort((x, y) => y - x);
      return {
        topic: 'average',
        prompt: `What is the average per ${c.each}?`,
        value: t / 5,
        fmt: c.fmt,
        slips: [
          [(s[0] + s[4]) / 2, 'This averages only the highest and lowest bars.'],
          [s[2], 'This is the middle value (the median), not the average.'],
          [t / 4, 'This divides by 4. There are five bars.'],
          [t, 'This is the total, before dividing by 5.'],
        ],
        steps: [`Total: ${v.map((x) => num(x)).join(' + ')} = ${num(t)}.`, `Divide by the number of ${c.each}s: ${num(t)} ÷ 5 = ${num(t / 5)}.`],
        why: `${num(t)} shared over five ${c.each}s is ${c.fmt(t / 5)}.`,
        formula: 'Average = total ÷ number of values',
      };
    },
    ({ c, v }, rng) => {
      const [a, b] = rng.pick(pairs(5).filter(([x, y]) => v[x] > v[y]));
      const other = [0, 1, 2, 3, 4].find((i) => i !== a && i !== b)!;
      return {
        topic: 'read',
        prompt: `How much higher was ${c.noun} ${c.at(c.cats[a])} than ${c.at(c.cats[b])}?`,
        value: v[a] - v[b],
        fmt: c.fmt,
        slips: [
          [v[a] + v[b], 'This adds the two figures instead of subtracting.'],
          [Math.abs(v[a] - v[other]), `This compares ${c.cats[a]} with ${c.cats[other]}.`],
          [v[b], `This is the figure for ${c.cats[b]} itself.`],
        ],
        steps: [`${c.cats[a]}: ${c.fmt(v[a])}. ${c.cats[b]}: ${c.fmt(v[b])}.`, `${num(v[a])} − ${num(v[b])} = ${num(v[a] - v[b])}.`],
        why: `The difference is ${c.fmt(v[a] - v[b])}.`,
      };
    },
  ],
  2: [
    ({ c, v }, rng) => {
      const up = pairs(5).filter(([x, y]) => v[x] > v[y] && v[x] <= 3 * v[y]);
      const neat = up.filter(([x, y]) => isWhole(((v[x] - v[y]) / v[y]) * 100));
      if (!up.length) return null;
      const [a, b] = rng.pick(neat.length ? neat : up);
      const r = ((v[a] - v[b]) / v[b]) * 100;
      return {
        topic: 'change',
        prompt: `By what percentage was ${c.noun} ${c.at(c.cats[a])} higher than ${c.at(c.cats[b])}?${neat.length ? '' : ONE_DP}`,
        value: r,
        fmt: pc,
        slips: [
          [((v[a] - v[b]) / v[a]) * 100, `This divides by the larger figure. The comparison is with ${c.cats[b]}, so divide by ${num(v[b])}.`],
          [(v[a] / v[b]) * 100, `This is one figure as a percentage of the other, not how much higher it is.`],
          [((v[a] - v[b]) / sum(v)) * 100, 'This divides by the total of all five bars.'],
        ],
        steps: [`Difference: ${num(v[a])} − ${num(v[b])} = ${num(v[a] - v[b])}.`, `Divide by the figure you are comparing with: ${num(v[a] - v[b])} ÷ ${num(v[b])} × 100 = ${pc(r)}.`],
        why: `The difference is ${pc(r)} of the ${c.cats[b]} figure.`,
        formula: 'Percentage increase = difference ÷ original × 100',
      };
    },
    ({ c, v }, rng) => {
      const t = sum(v);
      const a = rng.int(0, 4);
      const r = (v[a] / t) * 100;
      return {
        topic: 'percent',
        prompt: `${cap(c.noun)} ${c.at(c.cats[a])} is what percentage of the total for all five ${c.each}s?${isWhole(r) ? '' : ONE_DP}`,
        value: r,
        fmt: pc,
        slips: [
          [(v[a] / (t - v[a])) * 100, `This compares ${c.cats[a]} with the other four only, not with the total.`],
          [(v[a] / Math.max(...v)) * 100, 'This compares it with the tallest bar.'],
          [(Math.max(...v) / t) * 100, 'This is the share of the tallest bar.'],
          [20, `This would be right only if all five ${c.each}s were equal.`],
        ],
        steps: [`Total: ${v.map((x) => num(x)).join(' + ')} = ${num(t)}.`, `${num(v[a])} ÷ ${num(t)} × 100 = ${pc(r)}.`],
        why: `${num(v[a])} out of ${num(t)} is ${pc(r)}.`,
        formula: 'Percentage = part ÷ total × 100',
      };
    },
    ({ c, v }, rng) => {
      const [a, b] = rng.pick(pairs(5));
      return ratioAsk(`What is the ratio of ${c.noun} ${c.at(c.cats[a])} to that ${c.at(c.cats[b])}, in its lowest terms?`, c.cats[a], c.cats[b], v[a], v[b], (n) => num(n));
    },
    ({ c, v }, rng) => {
      if (!c.price) return null;
      const a = rng.int(0, 4);
      const b = (a + rng.int(1, 4)) % 5;
      const p = rng.pick(c.price.amounts);
      return {
        topic: 'money',
        prompt: c.price.prompt(c.at(c.cats[a]), naira(p)),
        value: v[a] * p,
        fmt: naira,
        slips: [
          [v[b] * p, `This uses the bar for ${c.cats[b]}.`],
          [(sum(v) / 5) * p, `This uses the average for all five ${c.each}s.`],
          [v[a] * p * 10, 'This has one zero too many.'],
        ],
        steps: [`${cap(c.noun)} ${c.at(c.cats[a])}: ${c.fmt(v[a])}.`, `${num(v[a])} × ${naira(p)} = ${naira(v[a] * p)}.`],
        why: `${num(v[a])} at ${naira(p)} each comes to ${naira(v[a] * p)}.`,
      };
    },
    ({ c, v }) => {
      const mean = sum(v) / 5;
      const n = v.filter((x) => x > mean).length;
      return {
        topic: 'average',
        prompt: `How many of the five ${c.each}s are above the average?`,
        answer: String(n),
        ordered: ['1', '2', '3', '4', '5'],
        steps: [`Average: ${num(sum(v))} ÷ 5 = ${num(mean)}.`, `Bars above ${num(mean)}: ${c.cats.filter((_, i) => v[i] > mean).join(', ')}.`],
        why: `The average is ${c.fmt(mean)}, and ${n === 1 ? 'one bar is' : `${n} bars are`} above it.`,
      };
    },
  ],
  3: [
    ({ c, v }, rng) => {
      const mean = sum(v) / 5;
      const d = c.step * rng.int(1, 3);
      const target = mean + d;
      const need = 6 * target - sum(v);
      return {
        topic: 'average',
        prompt: `A sixth ${c.each} is added to the chart. What must its figure be to bring the average of all six up to ${c.fmt(target)}?`,
        value: need,
        fmt: c.fmt,
        slips: [
          [target, 'This is the average you want. A figure equal to it would not raise the average far enough.'],
          [target + d, `This raises the figure by the same amount as the average, but the rise has to cover all six ${c.each}s.`],
          [5 * target - mean * 4, 'This works with five values instead of six.'],
        ],
        steps: [
          `Total now: ${v.map((x) => num(x)).join(' + ')} = ${num(sum(v))}.`,
          `Total needed for six: 6 × ${num(target)} = ${num(6 * target)}.`,
          `${num(6 * target)} − ${num(sum(v))} = ${num(need)}.`,
        ],
        why: `The sixth figure has to make the total up to ${num(6 * target)}, so it must be ${c.fmt(need)}.`,
      };
    },
    ({ c, v }, rng) => {
      const options = [5, 10, 20, 25, 50, 60].flatMap((g) => v.map((x, i) => ({ g, i, was: x / (1 + g / 100) }))).filter((o) => isWhole(o.was));
      if (!options.length) return null;
      const { g, i, was } = rng.pick(options);
      return {
        topic: 'change',
        prompt: `${cap(c.noun)} ${c.at(c.cats[i])} was ${g}% higher than the year before. What was it the year before?`,
        value: was,
        fmt: c.fmt,
        slips: [
          [v[i] * (1 - g / 100), `This takes ${g}% off the new figure. The ${g}% was worked out on the old one.`],
          [v[i] * (1 + g / 100), `This adds ${g}% again.`],
          [(v[i] * g) / 100, `This is ${g}% of the new figure.`],
        ],
        steps: [`The figure now, ${c.fmt(v[i])}, is ${100 + g}% of last year’s.`, `${num(v[i])} ÷ ${num(1 + g / 100, 2)} = ${num(was)}.`],
        why: `Divide by ${num(1 + g / 100, 2)} to undo a ${g}% rise.`,
        formula: 'Original = new ÷ (1 + percentage ÷ 100)',
      };
    },
    ({ c, v }, rng) => {
      const i = rng.int(0, 4);
      const g = rng.pick([10, 20, 40]);
      const t = sum(v);
      const next = t * (1 + g / 100);
      if (!isWhole(next)) return null;
      return {
        topic: 'change',
        prompt: `Next time the total is expected to be ${g}% higher, with the figure for ${c.cats[i]} unchanged. What will the other four come to together?`,
        value: next - v[i],
        fmt: c.fmt,
        slips: [
          [(t - v[i]) * (1 + g / 100), `This raises the other four by ${g}%. It is the total that rises by ${g}%.`],
          [next, `This still includes ${c.cats[i]}.`],
          [t - v[i], 'This is the figure for the other four now.'],
        ],
        steps: [`Total now: ${num(t)}. New total: ${num(t)} × ${num(1 + g / 100, 2)} = ${num(next)}.`, `Take away ${c.cats[i]}: ${num(next)} − ${num(v[i])} = ${num(next - v[i])}.`],
        why: `The new total is ${c.fmt(next)}, and ${c.cats[i]} is ${c.fmt(v[i])} of it.`,
      };
    },
    ({ c, v }) => {
      const mean = sum(v) / 5;
      const low = v.indexOf(Math.min(...v));
      const r = ((mean - v[low]) / v[low]) * 100;
      return {
        topic: 'change',
        prompt: `By what percentage would the lowest figure have to rise to reach the average of the five ${c.each}s?${isWhole(r) ? '' : ONE_DP}`,
        value: r,
        fmt: pc,
        slips: [
          [((mean - v[low]) / mean) * 100, `This divides by the average. The rise is measured from the lowest figure, ${num(v[low])}.`],
          [(mean / v[low]) * 100, 'This is the average as a percentage of the lowest figure, not the rise.'],
          [(v[low] / mean) * 100, 'This is the lowest figure as a percentage of the average.'],
        ],
        steps: [`Average: ${num(sum(v))} ÷ 5 = ${num(mean)}.`, `The lowest is ${c.cats[low]}, ${num(v[low])}. It needs ${num(mean)} − ${num(v[low])} = ${num(mean - v[low])} more.`, `${num(mean - v[low])} ÷ ${num(v[low])} × 100 = ${pc(r)}.`],
        why: `A rise of ${num(mean - v[low])} on ${num(v[low])} is ${pc(r)}.`,
      };
    },
  ],
};

// A whole-number average keeps the working short.
const barData = (c: BarContext, rng: Rng): BarData => ({ c, v: values(rng, 5, c.lo, c.hi, c.step, (v) => sum(v) % 5 === 0) });
const barChart = ({ c, v }: BarData): Exhibit => ({ type: 'bar', title: c.title, unit: c.unit, categories: c.cats, series: [{ name: c.unit, values: v }] });

const barTemplates = BARS.map((c) => quickTemplate(`quick-bar-${c.id}`, (rng) => barData(c, rng), barChart, BAR_ASKS));

/* ------------------------------ Grouped bars ------------------------------ */

interface PairContext {
  id: string;
  title: string;
  unit: string;
  cats: string[];
  /** Series names as they read in a sentence. */
  x: string;
  y: string;
  at: (c: string) => string;
  each: string;
  lo: number;
  hi: number;
  step: number;
  fmt: Fmt;
  /** Set when the two series are years: "admissions". */
  yearly?: string;
}

const PAIRS: PairContext[] = [
  { id: 'staff', title: 'Men and women in five departments', unit: 'Staff', cats: ['Finance', 'Legal', 'Logistics', 'Sales', 'Stores'], x: 'men', y: 'women', at: inn, each: 'department', lo: 12, hi: 96, step: 4, fmt: count },
  { id: 'phones', title: 'Phones sold in store and online', unit: 'Phones', cats: ['January', 'February', 'March', 'April', 'May'], x: 'in-store sales', y: 'online sales', at: inn, each: 'month', lo: 40, hi: 280, step: 10, fmt: count },
  { id: 'shifts', title: 'Units made by the day and night shifts', unit: 'Units', cats: DAYS, x: 'the day shift', y: 'the night shift', at: on, each: 'day', lo: 120, hi: 480, step: 20, fmt: count },
  { id: 'passes', title: 'Candidates who passed and failed', unit: 'Candidates', cats: ['Biology', 'Chemistry', 'English', 'Maths', 'Physics'], x: 'passes', y: 'failures', at: inn, each: 'subject', lo: 20, hi: 180, step: 5, fmt: count },
  { id: 'fuel', title: 'Petrol and diesel sold by a filling station', unit: 'Litres (thousand)', cats: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5'], x: 'petrol', y: 'diesel', at: inn, each: 'week', lo: 10, hi: 60, step: 2, fmt: unitFmt('thousand litres') },
  { id: 'tickets', title: 'Adult and child tickets sold at a zoo', unit: 'Tickets', cats: DAYS, x: 'adult tickets', y: 'child tickets', at: on, each: 'day', lo: 60, hi: 360, step: 10, fmt: count },
  { id: 'admissions', title: 'Students admitted by five colleges of a university', unit: 'Students', cats: ['Arts', 'Education', 'Law', 'Medicine', 'Science'], x: '2024', y: '2025', at: (c) => `for ${c}`, each: 'college', lo: 80, hi: 400, step: 10, fmt: count, yearly: 'admissions' },
  { id: 'harvest', title: 'Harvest from five farms', unit: 'Harvest (tonnes)', cats: ['Farm A', 'Farm B', 'Farm C', 'Farm D', 'Farm E'], x: '2024', y: '2025', at: of, each: 'farm', lo: 40, hi: 300, step: 10, fmt: unitFmt('tonnes'), yearly: 'the harvest' },
  { id: 'reports', title: 'Safety reports made at five sites', unit: 'Reports', cats: ['Site 1', 'Site 2', 'Site 3', 'Site 4', 'Site 5'], x: '2024', y: '2025', at: of, each: 'site', lo: 20, hi: 120, step: 4, fmt: count, yearly: 'the number of reports' },
];

interface PairData {
  c: PairContext;
  x: number[];
  y: number[];
}

const largestGap = (x: number[], y: number[]) => {
  const g = x.map((v, i) => Math.abs(v - y[i]));
  const top = Math.max(...g);
  return { at: g.indexOf(top), unique: g.filter((v) => v === top).length === 1, gaps: g };
};

const PAIR_ASKS: Record<Tier, ((k: PairData, rng: Rng) => Ask | null)[]> = {
  1: [
    ({ c, x, y }, rng) => {
      const i = rng.int(0, 4);
      return {
        topic: 'read',
        prompt: `What is the total ${c.at(c.cats[i])}, with ${c.x} and ${c.y} added together?`,
        value: x[i] + y[i],
        fmt: c.fmt,
        slips: [
          [x[i], `This is ${c.x} only.`],
          [y[i], `This is ${c.y} only.`],
          [Math.abs(x[i] - y[i]), 'This subtracts the two bars.'],
        ],
        steps: [`${cap(c.x)}: ${c.fmt(x[i])}. ${cap(c.y)}: ${c.fmt(y[i])}.`, `${num(x[i])} + ${num(y[i])} = ${num(x[i] + y[i])}.`],
        why: `The two bars add up to ${c.fmt(x[i] + y[i])}.`,
      };
    },
    ({ c, x, y }, rng) => {
      const useX = rng.chance(0.5);
      const v = useX ? x : y;
      const name = useX ? c.x : c.y;
      const t = sum(v);
      return {
        topic: 'read',
        prompt: `What is the total for ${name} across the five ${c.each}s?`,
        value: t,
        fmt: c.fmt,
        slips: [
          [sum(useX ? y : x), `This is the total for ${useX ? c.y : c.x}.`],
          [sum(x) + sum(y), 'This adds both sets of bars.'],
          [t - v[4], `This leaves out ${c.cats[4]}.`],
        ],
        steps: [`Add the bars for ${name}: ${v.map((n) => num(n)).join(' + ')} = ${num(t)}.`],
        why: `The five bars for ${name} come to ${c.fmt(t)}.`,
      };
    },
    ({ c, x, y }, rng) => {
      const i = rng.int(0, 4);
      const j = (i + rng.int(1, 4)) % 5;
      return {
        topic: 'read',
        prompt: `What is the difference between ${c.x} and ${c.y} ${c.at(c.cats[i])}?`,
        value: Math.abs(x[i] - y[i]),
        fmt: c.fmt,
        slips: [
          [x[i] + y[i], 'This adds the two bars.'],
          [Math.abs(x[j] - y[j]), `This is the difference ${c.at(c.cats[j])}.`],
          [Math.min(x[i], y[i]), 'This is the smaller bar itself.'],
        ],
        steps: [`${num(Math.max(x[i], y[i]))} − ${num(Math.min(x[i], y[i]))} = ${num(Math.abs(x[i] - y[i]))}.`],
        why: `The two bars differ by ${c.fmt(Math.abs(x[i] - y[i]))}.`,
      };
    },
    ({ c, x, y }) => {
      const { at, unique, gaps } = largestGap(x, y);
      if (!unique) return null;
      return {
        topic: 'read',
        prompt: `${which(c.each)} is the difference between ${c.x} and ${c.y} the largest?`,
        answer: c.cats[at],
        ordered: c.cats,
        steps: [`Find the difference for each ${c.each}: ${c.cats.map((n, i) => `${n} ${num(gaps[i])}`).join(', ')}.`, `The largest is ${num(gaps[at])}.`],
        why: `${c.cats[at]} has the largest difference, ${c.fmt(gaps[at])}.`,
      };
    },
  ],
  2: [
    ({ c, x, y }, rng) => {
      if (c.yearly) return null;
      const i = rng.int(0, 4);
      const r = (x[i] / (x[i] + y[i])) * 100;
      return {
        topic: 'percent',
        prompt: `What percentage of the total ${c.at(c.cats[i])} is made up of ${c.x}?${isWhole(r) ? '' : ONE_DP}`,
        value: r,
        fmt: pc,
        slips: [
          [(x[i] / y[i]) * 100, `This compares ${c.x} with ${c.y}, not with the total.`],
          [100 - r, `This is the share of ${c.y}.`],
          [(x[i] / sum(x)) * 100, `This compares it with ${c.x} in all five ${c.each}s.`],
        ],
        steps: [`Total ${c.at(c.cats[i])}: ${num(x[i])} + ${num(y[i])} = ${num(x[i] + y[i])}.`, `${num(x[i])} ÷ ${num(x[i] + y[i])} × 100 = ${pc(r)}.`],
        why: `${num(x[i])} out of ${num(x[i] + y[i])} is ${pc(r)}.`,
      };
    },
    ({ c, x, y }, rng) => {
      const i = rng.int(0, 4);
      return ratioAsk(`What is the ratio of ${c.x} to ${c.y} ${c.at(c.cats[i])}, in its lowest terms?`, c.x, c.y, x[i], y[i], (n) => num(n));
    },
    ({ c, x, y }) => {
      const d = Math.abs(sum(x) - sum(y));
      if (d === 0) return null;
      const { gaps } = largestGap(x, y);
      return {
        topic: 'read',
        prompt: `Over all five ${c.each}s, what is the difference between the total for ${c.x} and the total for ${c.y}?`,
        value: d,
        fmt: c.fmt,
        slips: [
          [sum(gaps), `This adds up the gaps without noticing that ${c.x} is higher in some ${c.each}s and ${c.y} in others.`],
          [sum(x) + sum(y), 'This adds the two totals.'],
          [d / 5, `This is the average difference per ${c.each}.`],
        ],
        steps: [`${cap(c.x)}: ${num(sum(x))}. ${cap(c.y)}: ${num(sum(y))}.`, `${num(Math.max(sum(x), sum(y)))} − ${num(Math.min(sum(x), sum(y)))} = ${num(d)}.`],
        why: `The two totals differ by ${c.fmt(d)}.`,
      };
    },
    ({ c, x, y }, rng) => {
      if (!c.yearly) return null;
      const up = x.map((_, i) => i).filter((i) => y[i] > x[i]);
      if (!up.length) return null;
      const neat = up.filter((i) => isWhole(((y[i] - x[i]) / x[i]) * 100));
      const i = rng.pick(neat.length ? neat : up);
      const r = ((y[i] - x[i]) / x[i]) * 100;
      return {
        topic: 'change',
        prompt: `By what percentage did ${c.yearly} ${c.at(c.cats[i])} rise from 2024 to 2025?${isWhole(r) ? '' : ONE_DP}`,
        value: r,
        fmt: pc,
        slips: [
          [((y[i] - x[i]) / y[i]) * 100, 'This divides by the 2025 figure. A rise is measured from the earlier year.'],
          [(y[i] / x[i]) * 100, 'This is the new figure as a percentage of the old one.'],
          [((y[i] - x[i]) / sum(x)) * 100, 'This divides by the total for 2024.'],
        ],
        steps: [`Rise: ${num(y[i])} − ${num(x[i])} = ${num(y[i] - x[i])}.`, `${num(y[i] - x[i])} ÷ ${num(x[i])} × 100 = ${pc(r)}.`],
        why: `A rise of ${num(y[i] - x[i])} on ${num(x[i])} is ${pc(r)}.`,
        formula: 'Percentage increase = rise ÷ original × 100',
      };
    },
  ],
  3: [
    ({ c, x, y }) => {
      const [sx, sy] = [sum(x), sum(y)];
      if (sx === sy) return null;
      if (c.yearly) {
        const r = (Math.abs(sy - sx) / sx) * 100;
        const word = sy > sx ? 'rise' : 'fall';
        return {
          topic: 'change',
          prompt: `By what percentage did the total for all five ${c.each}s ${word} from 2024 to 2025?${isWhole(r) ? '' : ONE_DP}`,
          value: r,
          fmt: pc,
          slips: [
            [(Math.abs(sy - sx) / sy) * 100, 'This divides by the 2025 total. Measure the change from 2024.'],
            [(sy / sx) * 100, 'This is the 2025 total as a percentage of the 2024 total.'],
            [r / 5, `This divides the change by the number of ${c.each}s.`],
          ],
          steps: [`2024: ${num(sx)}. 2025: ${num(sy)}.`, `Change: ${num(Math.abs(sy - sx))}.`, `${num(Math.abs(sy - sx))} ÷ ${num(sx)} × 100 = ${pc(r)}.`],
          why: `The total went from ${num(sx)} to ${num(sy)}, a ${word} of ${pc(r)}.`,
        };
      }
      const r = (sy / (sx + sy)) * 100;
      return {
        topic: 'percent',
        prompt: `Over all five ${c.each}s, what percentage of the total is made up of ${c.y}?${isWhole(r) ? '' : ONE_DP}`,
        value: r,
        fmt: pc,
        slips: [
          [100 - r, `This is the share of ${c.x}.`],
          [(sy / sx) * 100, `This compares ${c.y} with ${c.x}, not with the whole total.`],
          [sum(y.map((v, i) => (v / (v + x[i])) * 100)) / 5, `This averages the five percentages, which is not the same as the overall share.`],
        ],
        steps: [`${cap(c.x)}: ${num(sx)}. ${cap(c.y)}: ${num(sy)}. Together: ${num(sx + sy)}.`, `${num(sy)} ÷ ${num(sx + sy)} × 100 = ${pc(r)}.`],
        why: `${num(sy)} out of ${num(sx + sy)} is ${pc(r)}.`,
      };
    },
    ({ c, x, y }, rng) => {
      if (c.yearly) return null;
      const i = rng.int(0, 4);
      for (let k = 0; k < 40; k++) {
        const up = rng.pick([5, 10, 15, 20, 25, 30, 50]);
        const down = rng.pick([5, 10, 15, 20, 25, 30, 50]);
        const nx = x[i] * (1 - down / 100);
        const ny = y[i] * (1 + up / 100);
        if (up === down || !isWhole(nx) || !isWhole(ny)) continue;
        return {
          topic: 'change',
          prompt: `Take the figures ${c.at(c.cats[i])}. If the bar for ${c.x} fell by ${down}% and the bar for ${c.y} rose by ${up}%, what would the two add up to?`,
          value: nx + ny,
          fmt: c.fmt,
          slips: [
            [(x[i] + y[i]) * (1 + (up - down) / 100), 'This combines the two percentages and applies them to the total. Each one applies to its own bar.'],
            [x[i] * (1 + up / 100) + y[i] * (1 - down / 100), 'This applies the percentages to the wrong bars.'],
            [x[i] + y[i], 'This is the total before the changes.'],
          ],
          steps: [`${cap(c.x)}: ${num(x[i])} × ${num(1 - down / 100, 2)} = ${num(nx)}.`, `${cap(c.y)}: ${num(y[i])} × ${num(1 + up / 100, 2)} = ${num(ny)}.`, `${num(nx)} + ${num(ny)} = ${num(nx + ny)}.`],
          why: `Change each bar separately, then add: ${c.fmt(nx + ny)}.`,
        };
      }
      return null;
    },
    ({ c, x, y }) => {
      if (c.yearly) return null;
      const low = sum(x) < sum(y) ? 'x' : 'y';
      const [small, big] = low === 'x' ? [sum(x), sum(y)] : [sum(y), sum(x)];
      const name = low === 'x' ? c.x : c.y;
      const other = low === 'x' ? c.y : c.x;
      if (small === big) return null;
      const r = ((big - small) / small) * 100;
      return {
        topic: 'change',
        prompt: `By what percentage would the five-${c.each} total for ${name} have to rise to equal the total for ${other}?${isWhole(r) ? '' : ONE_DP}`,
        value: r,
        fmt: pc,
        slips: [
          [((big - small) / big) * 100, `This divides by the total for ${other}. The rise is measured from ${name}.`],
          [(big / small) * 100, 'This is one total as a percentage of the other, not the rise needed.'],
          [((big - small) / (big + small)) * 100, 'This divides by the two totals together.'],
        ],
        steps: [`Totals: ${name} ${num(small)}, ${other} ${num(big)}.`, `Rise needed: ${num(big - small)}.`, `${num(big - small)} ÷ ${num(small)} × 100 = ${pc(r)}.`],
        why: `A rise of ${num(big - small)} on ${num(small)} is ${pc(r)}.`,
      };
    },
    ({ c, x, y }) => {
      // The biggest percentage, which is often not the biggest difference.
      const r = c.yearly ? x.map((v, i) => ((y[i] - v) / v) * 100) : x.map((v, i) => (y[i] / (v + y[i])) * 100);
      const at = r.indexOf(Math.max(...r));
      return {
        topic: 'percent',
        prompt: c.yearly
          ? `Which ${c.each} had the largest percentage rise from 2024 to 2025?`
          : `${which(c.each)} did ${c.y} make up the largest percentage of the total?`,
        answer: c.cats[at],
        ordered: c.cats,
        steps: [
          c.yearly ? 'For each one, divide the change by the 2024 figure.' : `For each one, divide ${c.y} by the two bars added together.`,
          `${c.cats.map((n, i) => `${n}: ${r[i] < 0 ? '−' : ''}${pc(Math.abs(r[i]))}`).join('; ')}.`,
        ],
        why: `${c.cats[at]} has the largest percentage, ${pc(r[at])}. Compare percentages here, not the heights of the bars.`,
      };
    },
  ],
};

function pairData(c: PairContext, rng: Rng): PairData {
  for (let i = 0; i < 200; i++) {
    const x = values(rng, 5, c.lo, c.hi, c.step);
    const y = values(rng, 5, c.lo, c.hi, c.step);
    const share = x.map((v, j) => y[j] / v);
    const top = Math.max(...share);
    // No equal bars, different totals, and one clear winner on percentages.
    if (share.every((r) => r !== 1) && top > 1 && share.filter((r) => r === top).length === 1 && sum(x) !== sum(y)) return { c, x, y };
  }
  throw new Error('No suitable values');
}
const pairChart = ({ c, x, y }: PairData): Exhibit => ({
  type: 'bar',
  title: c.title,
  unit: c.unit,
  categories: c.cats,
  series: [{ name: cap(c.x), values: x }, { name: cap(c.y), values: y }],
});

const pairTemplates = PAIRS.map((c) => quickTemplate(`quick-pair-${c.id}`, (rng) => pairData(c, rng), pairChart, PAIR_ASKS));

/* ------------------------------ Line graphs ------------------------------ */

interface LineContext {
  id: string;
  title: string;
  unit: string;
  cats: string[];
  noun: string;
  each: string;
  lo: number;
  hi: number;
  step: number;
  fmt: Fmt;
}

const YEARS = ['2020', '2021', '2022', '2023', '2024', '2025'];
const SIX_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June'];
const nairaK: Fmt = (n) => `₦${num(n, 1)} thousand`;

const LINES: LineContext[] = [
  { id: 'subscribers', title: 'Subscribers to a mobile service', unit: 'Subscribers (thousand)', cats: YEARS, noun: 'the number of subscribers', each: 'year', lo: 80, hi: 480, step: 10, fmt: unitFmt('thousand') },
  { id: 'shares', title: 'Price of a company’s shares', unit: 'Price (₦)', cats: SIX_MONTHS, noun: 'the share price', each: 'month', lo: 20, hi: 120, step: 4, fmt: (n) => `₦${num(n, 1)}` },
  { id: 'output', title: 'Cement produced by a plant', unit: 'Cement (thousand tonnes)', cats: YEARS, noun: 'cement production', each: 'year', lo: 100, hi: 600, step: 10, fmt: unitFmt('thousand tonnes') },
  { id: 'website', title: 'Visits to a website', unit: 'Visits (thousand)', cats: SIX_MONTHS, noun: 'the number of visits', each: 'month', lo: 20, hi: 160, step: 4, fmt: unitFmt('thousand') },
  { id: 'ferry', title: 'Passengers carried by a ferry service', unit: 'Passengers (thousand)', cats: SIX_MONTHS, noun: 'the number of passengers', each: 'month', lo: 30, hi: 180, step: 5, fmt: unitFmt('thousand') },
  { id: 'savings', title: 'Money in a savings account', unit: 'Balance (₦ thousand)', cats: SIX_MONTHS, noun: 'the balance', each: 'month', lo: 40, hi: 400, step: 10, fmt: nairaK },
  { id: 'malaria', title: 'Malaria cases treated at a clinic', unit: 'Cases', cats: SIX_MONTHS, noun: 'the number of cases', each: 'month', lo: 40, hi: 280, step: 8, fmt: count },
  { id: 'graduates', title: 'Students graduating from a college', unit: 'Graduates', cats: YEARS, noun: 'the number of graduates', each: 'year', lo: 200, hi: 900, step: 20, fmt: count },
  { id: 'oil', title: 'Daily oil output of a field', unit: 'Output (thousand barrels)', cats: YEARS, noun: 'daily output', each: 'year', lo: 40, hi: 240, step: 5, fmt: unitFmt('thousand barrels') },
  { id: 'delivery', title: 'Average delivery time of a courier', unit: 'Time (minutes)', cats: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'], noun: 'the average delivery time', each: 'week', lo: 20, hi: 90, step: 2, fmt: unitFmt('minutes') },
  { id: 'rent', title: 'Monthly rent of a shop', unit: 'Rent (₦ thousand)', cats: YEARS, noun: 'the rent', each: 'year', lo: 60, hi: 300, step: 10, fmt: nairaK },
];

interface LineData {
  c: LineContext;
  v: number[];
}

const spans = (c: LineContext) => c.cats.slice(1).map((n, i) => `${c.cats[i]} to ${n}`);

const LINE_ASKS: Record<Tier, ((k: LineData, rng: Rng) => Ask | null)[]> = {
  1: [
    ({ c, v }) => {
      const s = [...v].sort((a, b) => b - a);
      return {
        topic: 'read',
        prompt: `What is the difference between the highest and lowest points on the graph?`,
        value: s[0] - s[5],
        fmt: c.fmt,
        slips: [
          [Math.abs(v[5] - v[0]), 'This compares the first and last points, which are not the highest and lowest.'],
          [s[0] - s[4], 'This uses the second lowest point.'],
          [s[1] - s[5], 'This uses the second highest point.'],
        ],
        steps: [`Highest: ${c.fmt(s[0])}. Lowest: ${c.fmt(s[5])}.`, `${num(s[0])} − ${num(s[5])} = ${num(s[0] - s[5])}.`],
        why: `The highest and lowest points are ${c.fmt(s[0] - s[5])} apart.`,
      };
    },
    ({ c, v }, rng) => {
      const d = v.slice(1).map((x, i) => x - v[i]);
      const rises = d.filter((x) => x > 0);
      const falls = d.filter((x) => x < 0);
      const up = rises.length > 0 && (falls.length === 0 || rng.chance(0.5));
      const best = up ? Math.max(...d) : Math.min(...d);
      if ((up ? rises : falls).length === 0 || d.filter((x) => x === best).length > 1) return null;
      const at = d.indexOf(best);
      return {
        topic: 'read',
        prompt: `Between which two ${c.each}s did ${c.noun} ${up ? 'rise' : 'fall'} the most?`,
        answer: spans(c)[at],
        ordered: spans(c),
        steps: [`Find the change over each step: ${d.map((x, i) => `${spans(c)[i]} ${x > 0 ? '+' : x < 0 ? '−' : ''}${num(Math.abs(x))}`).join('; ')}.`, `The largest ${up ? 'rise' : 'fall'} is ${num(Math.abs(best))}.`],
        why: `The biggest ${up ? 'rise' : 'fall'}, ${c.fmt(Math.abs(best))}, came from ${spans(c)[at]}.`,
      };
    },
    ({ c, v }, rng) => {
      const i = rng.int(0, 4);
      const j = rng.int(i + 1, 5);
      if (v[i] === v[j]) return null;
      const d = Math.abs(v[j] - v[i]);
      const word = v[j] > v[i] ? 'rise' : 'fall';
      const other = [0, 1, 2, 3, 4, 5].find((k) => k !== i && k !== j && v[k] !== v[i])!;
      return {
        topic: 'read',
        prompt: `By how much did ${c.noun} ${word} between ${c.cats[i]} and ${c.cats[j]}?`,
        value: d,
        fmt: c.fmt,
        slips: [
          [Math.abs(v[other] - v[i]), `This compares ${c.cats[i]} with ${c.cats[other]}.`],
          [v[i] + v[j], 'This adds the two figures.'],
          [v[j], `This is the figure for ${c.cats[j]} itself.`],
        ],
        steps: [`${c.cats[i]}: ${c.fmt(v[i])}. ${c.cats[j]}: ${c.fmt(v[j])}.`, `The difference is ${num(d)}.`],
        why: `It went from ${num(v[i])} to ${num(v[j])}, a ${word} of ${c.fmt(d)}.`,
      };
    },
    ({ c, v }) => {
      const t = sum(v);
      const s = [...v].sort((a, b) => b - a);
      return {
        topic: 'average',
        prompt: `What is the average of the six figures on the graph?`,
        value: t / 6,
        fmt: c.fmt,
        slips: [
          [t / 5, 'This divides by 5. There are six points.'],
          [(s[0] + s[5]) / 2, 'This averages only the highest and lowest points.'],
          [(v[0] + v[5]) / 2, 'This averages only the first and last points.'],
        ],
        steps: [`Total: ${v.map((x) => num(x)).join(' + ')} = ${num(t)}.`, `${num(t)} ÷ 6 = ${num(t / 6)}.`],
        why: `${num(t)} shared over six ${c.each}s is ${c.fmt(t / 6)}.`,
      };
    },
  ],
  2: [
    ({ c, v }, rng) => {
      const all = pairs(6).filter(([i, j]) => i < j && v[i] !== v[j] && Math.abs(v[j] - v[i]) / v[i] <= 2);
      const neat = all.filter(([i, j]) => isWhole(((v[j] - v[i]) / v[i]) * 100));
      if (!all.length) return null;
      const [i, j] = rng.pick(neat.length ? neat : all);
      const r = (Math.abs(v[j] - v[i]) / v[i]) * 100;
      const word = v[j] > v[i] ? 'rise' : 'fall';
      return {
        topic: 'change',
        prompt: `By what percentage did ${c.noun} ${word} from ${c.cats[i]} to ${c.cats[j]}?${isWhole(r) ? '' : ONE_DP}`,
        value: r,
        fmt: pc,
        slips: [
          [(Math.abs(v[j] - v[i]) / v[j]) * 100, `This divides by the later figure. Measure the change from ${c.cats[i]}.`],
          [(v[j] / v[i]) * 100, `This is the later figure as a percentage of the earlier one, not the ${word}.`],
          [Math.abs(v[j] - v[i]), 'This is the change itself, not a percentage.'],
        ],
        steps: [`Change: ${num(Math.max(v[i], v[j]))} − ${num(Math.min(v[i], v[j]))} = ${num(Math.abs(v[j] - v[i]))}.`, `${num(Math.abs(v[j] - v[i]))} ÷ ${num(v[i])} × 100 = ${pc(r)}.`],
        why: `The change is ${pc(r)} of the ${c.cats[i]} figure.`,
        formula: 'Percentage change = change ÷ original × 100',
      };
    },
    ({ c, v }, rng) => {
      const i = rng.int(0, 5);
      const j = (i + rng.int(1, 5)) % 6;
      if (v[i] === v[j]) return null;
      return ratioAsk(`What is the ratio of the ${c.cats[i]} figure to the ${c.cats[j]} figure, in its lowest terms?`, c.cats[i], c.cats[j], v[i], v[j], (n) => num(n));
    },
    ({ c, v }) => {
      const mean = sum(v) / 6;
      const n = v.filter((x) => x > mean).length;
      return {
        topic: 'average',
        prompt: `In how many of the six ${c.each}s was the figure above the six-${c.each} average?`,
        answer: String(n),
        ordered: ['1', '2', '3', '4', '5'],
        steps: [`Average: ${num(sum(v))} ÷ 6 = ${num(mean, 1)}.`, `Above it: ${c.cats.filter((_, i) => v[i] > mean).join(', ')}.`],
        why: `The average is ${c.fmt(mean)}, and ${n === 1 ? 'one point is' : `${n} points are`} above it.`,
      };
    },
    ({ c, v }, rng) => {
      const i = rng.int(1, 5);
      const g = rng.shuffle([10, 20, 25, 30, 50]).find((x) => isWhole((v[i] * (100 - x)) / 100));
      if (!g) return null;
      const target = (v[i] * (100 - g)) / 100;
      return {
        topic: 'change',
        prompt: `The figure for ${c.cats[i]} had been forecast to be ${g}% lower than it turned out. What was the forecast?`,
        value: target,
        fmt: c.fmt,
        slips: [
          [v[i] * (1 + g / 100), `This adds ${g}% instead of taking it off.`],
          [(v[i] * g) / 100, `This is ${g}% of the figure, not the figure less ${g}%.`],
          [v[i], 'This is the actual figure.'],
        ],
        steps: [`${c.cats[i]}: ${c.fmt(v[i])}.`, `${g}% lower is ${100 - g}% of it: ${num(v[i])} × ${num((100 - g) / 100, 2)} = ${num(target)}.`],
        why: `${100 - g}% of ${num(v[i])} is ${c.fmt(target)}.`,
      };
    },
  ],
  3: [
    ({ c, v }) => {
      const g = (v[5] - v[4]) / v[4];
      const next = v[5] * (1 + g);
      if (g <= 0 || g > 1 || !isWhole(g * 100) || !isWhole(next * 2)) return null;
      return {
        topic: 'change',
        prompt: `If ${c.noun} grows over the next ${c.each} by the same percentage as it did from ${c.cats[4]} to ${c.cats[5]}, what will it be?`,
        value: next,
        fmt: c.fmt,
        slips: [
          [v[5] + (v[5] - v[4]), 'This adds the same amount again, not the same percentage.'],
          [v[5] * (1 + (v[5] - v[4]) / v[5]), 'This works out the percentage from the later figure.'],
          [v[4] * (1 + 2 * g), `This doubles the percentage and applies it to ${c.cats[4]}.`],
        ],
        steps: [`Growth: (${num(v[5])} − ${num(v[4])}) ÷ ${num(v[4])} × 100 = ${pc(g * 100)}.`, `${num(v[5])} × ${num(1 + g, 2)} = ${num(next, 1)}.`],
        why: `Another ${pc(g * 100)} on ${num(v[5])} gives ${c.fmt(next)}.`,
      };
    },
    ({ c, v }) => {
      const d = v[5] - v[0];
      if (d <= 0) return null;
      const yearly = d / 5;
      return {
        topic: 'average',
        prompt: `On average, how much did ${c.noun} rise each ${c.each} from ${c.cats[0]} to ${c.cats[5]}?`,
        value: yearly,
        fmt: c.fmt,
        slips: [
          [d / 6, `This divides by the six points. There are only five steps between them.`],
          [d, 'This is the whole rise, not the average for each step.'],
          [sum(v) / 6, 'This is the average of the figures, not of the rises.'],
        ],
        steps: [`Whole rise: ${num(v[5])} − ${num(v[0])} = ${num(d)}.`, `From ${c.cats[0]} to ${c.cats[5]} there are five steps: ${num(d)} ÷ 5 = ${num(yearly, 1)}.`],
        why: `A rise of ${num(d)} over five steps is ${c.fmt(yearly)} each time.`,
      };
    },
    ({ c, v }, rng) => {
      const d = v[5] - v[0];
      if (d <= 0) return null;
      const ahead = rng.pick([2, 3]);
      const next = v[5] + (ahead * d) / 5;
      return {
        topic: 'average',
        prompt: `${cap(c.noun)} has risen by a certain amount per ${c.each}, on average, since ${c.cats[0]}. If it keeps rising at that rate, what will it be ${ahead} ${c.each}s after ${c.cats[5]}?`,
        value: next,
        fmt: c.fmt,
        slips: [
          [v[5] + d / 5, `This goes only one ${c.each} ahead.`],
          [v[5] + (ahead * d) / 6, 'This divides the rise by six points instead of five steps.'],
          [v[5] + ahead * Math.abs(v[5] - v[4]), `This uses the change from ${c.cats[4]} to ${c.cats[5]} only, not the average.`],
        ],
        steps: [`Average rise: (${num(v[5])} − ${num(v[0])}) ÷ 5 = ${num(d / 5, 1)} per ${c.each}.`, `${num(v[5])} + ${ahead} × ${num(d / 5, 1)} = ${num(next, 1)}.`],
        why: `${ahead} more ${c.each}s at ${num(d / 5, 1)} each takes it to ${c.fmt(next)}.`,
      };
    },
    ({ c, v }, rng) => {
      const mean = sum(v) / 6;
      const up = c.step * rng.int(1, 2);
      const target = mean + up;
      const need = 7 * target - sum(v);
      return {
        topic: 'average',
        prompt: `What figure is needed in the next ${c.each} for the average of all seven to be ${c.fmt(target)}?`,
        value: need,
        fmt: c.fmt,
        slips: [
          [target, 'This is the average you want, not the figure that produces it.'],
          [6 * target - sum(v) + mean, 'This works with six values instead of seven.'],
          [target + up, `The extra has to cover all seven ${c.each}s, not just the new one.`],
        ],
        steps: [`Total of the six: ${num(sum(v))}.`, `Total needed for seven: 7 × ${num(target, 1)} = ${num(7 * target)}.`, `${num(7 * target)} − ${num(sum(v))} = ${num(need)}.`],
        why: `The seventh figure must bring the total to ${num(7 * target)}.`,
      };
    },
  ],
};

function lineData(c: LineContext, rng: Rng, tier: Tier): LineData {
  const neat = (v: number[]) => sum(v) % 6 === 0;
  // Harder questions look ahead, so the last step is a clean percentage rise.
  const rising = (v: number[]) => neat(v) && v[5] > v[0] && v[5] > v[4] && isWhole(((v[5] - v[4]) / v[4]) * 100) && v[5] <= 2 * v[4];
  for (let i = 0; i < 40; i++) {
    try {
      return { c, v: values(rng, 6, c.lo, c.hi, c.step, tier === 3 ? rising : neat) };
    } catch {
      // Try again; a clean rise is less common.
    }
  }
  throw new Error('No suitable values');
}
const lineChart = ({ c, v }: LineData): Exhibit => ({ type: 'line', title: c.title, unit: c.unit, categories: c.cats, series: [{ name: c.unit, values: v }] });

const lineTemplates = LINES.map((c) => quickTemplate(`quick-line-${c.id}`, (rng, tier) => lineData(c, rng, tier), lineChart, LINE_ASKS));

/* ------------------------------ Two lines ------------------------------ */

interface TwoLineContext {
  id: string;
  title: string;
  unit: string;
  cats: string[];
  top: string;
  bottom: string;
  /** The gap between the lines: "profit". */
  gap: string;
  each: string;
  lo: number;
  hi: number;
  step: number;
  fmt: Fmt;
}

const millions: Fmt = (n) => `₦${num(n, 1)} million`;

const TWO_LINES: TwoLineContext[] = [
  { id: 'profit', title: 'Income and costs of a company', unit: '₦ million', cats: YEARS.slice(1), top: 'income', bottom: 'costs', gap: 'profit', each: 'year', lo: 40, hi: 200, step: 5, fmt: millions },
  { id: 'trade', title: 'Exports and imports of a trading firm', unit: '₦ million', cats: YEARS.slice(1), top: 'exports', bottom: 'imports', gap: 'trade surplus', each: 'year', lo: 30, hi: 180, step: 5, fmt: millions },
  { id: 'stock', title: 'Units made and sold by a factory', unit: 'Units', cats: ['January', 'February', 'March', 'April', 'May'], top: 'units made', bottom: 'units sold', gap: 'number left unsold', each: 'month', lo: 200, hi: 800, step: 20, fmt: count },
  { id: 'budget', title: 'Money received and spent by a club', unit: '₦ thousand', cats: ['January', 'February', 'March', 'April', 'May'], top: 'money received', bottom: 'money spent', gap: 'amount saved', each: 'month', lo: 60, hi: 320, step: 10, fmt: nairaK },
];

interface TwoLineData {
  c: TwoLineContext;
  x: number[];
  y: number[];
}

const TWO_LINE_ASKS: Record<Tier, ((k: TwoLineData, rng: Rng) => Ask | null)[]> = {
  1: [
    ({ c, x, y }, rng) => {
      const i = rng.int(0, 4);
      const j = (i + rng.int(1, 4)) % 5;
      return {
        topic: 'read',
        prompt: `What was the ${c.gap} in ${c.cats[i]}?`,
        value: x[i] - y[i],
        fmt: c.fmt,
        slips: [
          [x[i] + y[i], 'This adds the two lines instead of subtracting.'],
          [x[j] - y[j], `This is the ${c.gap} in ${c.cats[j]}.`],
          [x[i], `This is the figure for ${c.top} alone.`],
        ],
        steps: [`${cap(c.gap)} = ${c.top} − ${c.bottom}.`, `${num(x[i])} − ${num(y[i])} = ${num(x[i] - y[i])}.`],
        why: `The gap between the lines in ${c.cats[i]} is ${c.fmt(x[i] - y[i])}.`,
      };
    },
    ({ c, x, y }) => {
      const { at, unique, gaps } = largestGap(x, y);
      if (!unique) return null;
      return {
        topic: 'read',
        prompt: `${which(c.each)} was the ${c.gap} the highest?`,
        answer: c.cats[at],
        ordered: c.cats,
        steps: [`Find the gap for each ${c.each}: ${c.cats.map((n, i) => `${n} ${num(gaps[i])}`).join(', ')}.`],
        why: `The lines are furthest apart in ${c.cats[at]}, by ${c.fmt(gaps[at])}.`,
      };
    },
    ({ c, x }) => {
      const t = sum(x);
      return {
        topic: 'read',
        prompt: `What is the total for ${c.top} over the five ${c.each}s?`,
        value: t,
        fmt: c.fmt,
        slips: [
          [t - x[4], `This leaves out ${c.cats[4]}.`],
          [t - x[0], `This leaves out ${c.cats[0]}.`],
          [t / 5, 'This is the average, not the total.'],
        ],
        steps: [`${x.map((n) => num(n)).join(' + ')} = ${num(t)}.`],
        why: `The five points on the ${c.top} line add up to ${c.fmt(t)}.`,
      };
    },
  ],
  2: [
    ({ c, x, y }) => {
      const t = sum(x) - sum(y);
      const gaps = x.map((v, i) => v - y[i]);
      return {
        topic: 'read',
        prompt: `What was the total ${c.gap} over the five ${c.each}s?`,
        value: t,
        fmt: c.fmt,
        slips: [
          [t - gaps[4], `This leaves out ${c.cats[4]}.`],
          [t / 5, `This is the average per ${c.each}.`],
          [Math.max(...gaps), `This is the figure for the best ${c.each} only.`],
        ],
        steps: [`Total ${c.top}: ${num(sum(x))}. Total ${c.bottom}: ${num(sum(y))}.`, `${num(sum(x))} − ${num(sum(y))} = ${num(t)}.`],
        why: `The difference between the two totals is ${c.fmt(t)}.`,
      };
    },
    ({ c, x, y }, rng) => {
      const i = rng.int(0, 4);
      const r = (y[i] / x[i]) * 100;
      return {
        topic: 'percent',
        prompt: `In ${c.cats[i]}, what percentage of ${c.top} did ${c.bottom} come to?${isWhole(r) ? '' : ONE_DP}`,
        value: r,
        fmt: pc,
        slips: [
          [(x[i] / y[i]) * 100, 'This divides the wrong way round.'],
          [100 - r, `This is the ${c.gap} as a percentage of ${c.top}.`],
          [(y[i] / (x[i] + y[i])) * 100, 'This divides by the two figures added together.'],
        ],
        steps: [`${cap(c.bottom)}: ${num(y[i])}. ${cap(c.top)}: ${num(x[i])}.`, `${num(y[i])} ÷ ${num(x[i])} × 100 = ${pc(r)}.`],
        why: `${num(y[i])} is ${pc(r)} of ${num(x[i])}.`,
      };
    },
    ({ c, x, y }, rng) => {
      const i = rng.int(0, 4);
      return ratioAsk(`What is the ratio of ${c.top} to ${c.bottom} in ${c.cats[i]}, in its lowest terms?`, c.top, c.bottom, x[i], y[i], (n) => num(n));
    },
  ],
  3: [
    ({ c, x, y }, rng) => {
      const i = rng.int(0, 4);
      const r = ((x[i] - y[i]) / x[i]) * 100;
      return {
        topic: 'percent',
        prompt: `What was the ${c.gap} in ${c.cats[i]} as a percentage of ${c.top}?${isWhole(r) ? '' : ONE_DP}`,
        value: r,
        fmt: pc,
        slips: [
          [((x[i] - y[i]) / y[i]) * 100, `This divides by ${c.bottom} instead of ${c.top}.`],
          [(y[i] / x[i]) * 100, `This is ${c.bottom} as a percentage of ${c.top}.`],
          [((x[i] - y[i]) / (sum(x) - sum(y))) * 100, `This compares it with the total ${c.gap} for all five ${c.each}s.`],
        ],
        steps: [`${cap(c.gap)}: ${num(x[i])} − ${num(y[i])} = ${num(x[i] - y[i])}.`, `${num(x[i] - y[i])} ÷ ${num(x[i])} × 100 = ${pc(r)}.`],
        why: `${num(x[i] - y[i])} out of ${num(x[i])} is ${pc(r)}.`,
      };
    },
    ({ c, x, y }, rng) => {
      for (let k = 0; k < 60; k++) {
        const up = rng.pick([5, 10, 20, 25, 30]);
        const down = rng.pick([5, 10, 20, 25]);
        const nx = x[4] * (1 + up / 100);
        const ny = y[4] * (1 - down / 100);
        if (!isWhole(nx * 2) || !isWhole(ny * 2)) continue;
        return {
          topic: 'change',
          prompt: `In the ${c.each} after ${c.cats[4]}, ${c.top} ${/^(units|exports)/.test(c.top) ? 'are' : 'is'} expected to rise by ${up}% and ${c.bottom} to fall by ${down}%. What will the ${c.gap} be?`,
          value: nx - ny,
          fmt: c.fmt,
          slips: [
            [(x[4] - y[4]) * (1 + (up + down) / 100), 'This adds the two percentages and applies them to the gap. Each one applies to its own line.'],
            [x[4] * (1 + up / 100) - y[4] * (1 + down / 100), `This raises ${c.bottom} instead of lowering it.`],
            [x[4] - y[4], `This is the ${c.gap} in ${c.cats[4]}, before the changes.`],
          ],
          steps: [`${cap(c.top)}: ${num(x[4])} × ${num(1 + up / 100, 2)} = ${num(nx, 1)}.`, `${cap(c.bottom)}: ${num(y[4])} × ${num(1 - down / 100, 2)} = ${num(ny, 1)}.`, `${num(nx, 1)} − ${num(ny, 1)} = ${num(nx - ny, 1)}.`],
          why: `Change each line separately, then subtract: ${c.fmt(nx - ny)}.`,
        };
      }
      return null;
    },
    ({ c, x, y }) => {
      const a = x[0] - y[0];
      const b = x[4] - y[4];
      if (a === b) return null;
      const r = (Math.abs(b - a) / a) * 100;
      const word = b > a ? 'rise' : 'fall';
      return {
        topic: 'change',
        prompt: `By what percentage did the ${c.gap} ${word} from ${c.cats[0]} to ${c.cats[4]}?${isWhole(r) ? '' : ONE_DP}`,
        value: r,
        fmt: pc,
        slips: [
          [(Math.abs(b - a) / b) * 100, `This divides by the ${c.cats[4]} figure. Measure the change from ${c.cats[0]}.`],
          [(Math.abs(x[4] - x[0]) / x[0]) * 100, `This is the change in ${c.top}, not in the ${c.gap}.`],
          [(b / a) * 100, `This is the later figure as a percentage of the earlier one.`],
        ],
        steps: [`${c.cats[0]}: ${num(x[0])} − ${num(y[0])} = ${num(a)}. ${c.cats[4]}: ${num(x[4])} − ${num(y[4])} = ${num(b)}.`, `Change: ${num(Math.abs(b - a))}.`, `${num(Math.abs(b - a))} ÷ ${num(a)} × 100 = ${pc(r)}.`],
        why: `The ${c.gap} went from ${num(a)} to ${num(b)}, a ${word} of ${pc(r)}.`,
      };
    },
  ],
};

function twoLineData(c: TwoLineContext, rng: Rng): TwoLineData {
  for (let i = 0; i < 400; i++) {
    const x = values(rng, 5, c.lo + 8 * c.step, c.hi, c.step);
    const y = values(rng, 5, c.lo, c.hi, c.step);
    // The top line stays clearly above the bottom one.
    if (x.every((v, j) => v - y[j] >= 2 * c.step)) return { c, x, y };
  }
  throw new Error('No suitable values');
}
const twoLineChart = ({ c, x, y }: TwoLineData): Exhibit => ({
  type: 'line',
  title: c.title,
  unit: c.unit,
  categories: c.cats,
  series: [{ name: cap(c.top), values: x }, { name: cap(c.bottom), values: y }],
});

const twoLineTemplates = TWO_LINES.map((c) => quickTemplate(`quick-lines-${c.id}`, (rng) => twoLineData(c, rng), twoLineChart, TWO_LINE_ASKS));

/* ------------------------------ Harder maths: Hard and Extreme only ------------------------------ */
// Three or four steps each, on the same charts: a percentage of a percentage,
// a rise followed by a fall, working backwards, growth over two periods,
// ratios, and money changed into another currency. Only Hard and Extreme
// tests use these (see planQuick in lib/engine).

const dollars: Fmt = (n) => `$${num(n, 2, true)}`;
/** Answers that need rounding say so. */
const dpNote = (v: number) => (isWhole(v) ? '' : ONE_DP);
/** People, cars and goals come in whole numbers; tonnes and naira need not. */
const possible = (c: { fmt: Fmt }, v: number) => c.fmt !== count || isWhole(v);
/** Weeks, months and years can be followed forward in time; teams, sites and school days cannot. */
const inTime = (each: string) => ['week', 'month', 'year'].includes(each);

const PIE_HARD: ((k: PieData, rng: Rng) => Ask | null)[] = [
  ({ c, p, a, b }) => {
    const r = ((p[a] - p[b]) / p[b]) * 100;
    return {
      topic: 'change',
      prompt: `By what percentage is the figure for ${c.labels[a]} higher than the figure for ${c.labels[b]}?${dpNote(r)}`,
      value: r,
      fmt: pc,
      slips: [
        [p[a] - p[b], `This is the gap in percentage points. Divide it by the ${c.labels[b]} share to turn it into a percentage.`],
        [((p[a] - p[b]) / p[a]) * 100, `This divides by ${c.labels[a]}. The comparison is with ${c.labels[b]}, so divide by ${c.labels[b]}.`],
        [(p[a] / p[b]) * 100, `This is ${c.labels[a]} as a percentage of ${c.labels[b]}, not how much higher it is.`],
      ],
      steps: [
        `Both slices are shares of the same total, so the total cancels out: compare ${p[a]}% with ${p[b]}%.`,
        `The gap is ${p[a]} − ${p[b]} = ${p[a] - p[b]} percentage points.`,
        `${p[a] - p[b]} ÷ ${p[b]} × 100 = ${pc(r)}.`,
      ],
      why: `A gap of ${p[a] - p[b]} points, measured against ${c.labels[b]}’s ${p[b]}, is ${pc(r)}.`,
      formula: 'Percentage difference = (A − B) ÷ B × 100',
    };
  },
  ({ c, T, p, a }, rng) => {
    const va = (T * p[a]) / 100;
    const targets = Array.from({ length: 75 - p[a] }, (_, i) => p[a] + 3 + i).filter((q) => q <= 75);
    for (const q of rng.shuffle(targets)) {
      const x = (q * T - 100 * va) / (100 - q);
      if (x <= 0 || !isWhole(x / c.scale)) continue;
      return {
        topic: 'percent',
        prompt: `${c.whole(c.fmt(T))} By how much would the figure for ${c.labels[a]} have to grow, with every other slice unchanged, for ${c.labels[a]} to make up ${q}% of the new total?`,
        value: x,
        fmt: c.fmt,
        slips: [
          [((q - p[a]) * T) / 100, `This adds ${q - p[a]} percentage points of the old total. The total grows as well, so more is needed.`],
          [(q * T) / 100, `This is ${q}% of the old total, not the amount to add.`],
          [va + x, `This is the new figure for ${c.labels[a]}, not the amount added.`],
          [(q * T - 100 * va) / q, `This divides by ${q} instead of by 100 − ${q}.`],
        ],
        steps: [
          `${c.labels[a]} now: ${p[a]}% of ${c.fmt(T)} = ${c.fmt(va)}.`,
          `After adding x, ${c.labels[a]} is ${num(va)} + x out of a total of ${num(T)} + x, and that must be ${q}%.`,
          `100 × (${num(va)} + x) = ${q} × (${num(T)} + x), so x = (${q} × ${num(T)} − 100 × ${num(va)}) ÷ (100 − ${q}) = ${num(x)}.`,
          `Check: ${num(va + x)} ÷ ${num(T + x)} × 100 = ${q}%.`,
        ],
        why: `Adding ${c.fmt(x)} takes ${c.labels[a]} to ${c.fmt(va + x)} out of ${c.fmt(T + x)}, which is ${q}%.`,
        formula: 'Amount to add = (target % × total − 100 × part) ÷ (100 − target %)',
      };
    }
    return null;
  },
  ({ c, T, p, a, b }, rng) => {
    const vb = (T * p[b]) / 100;
    for (let i = 0; i < 40; i++) {
      const g = rng.pick([10, 20, 25, 50]);
      const k = rng.int(2, 6);
      if (p[a] - k < 1) continue;
      const next = T * (1 + g / 100);
      const nb = (next * (p[b] + k)) / 100;
      if (!isWhole(next / c.scale) || !isWhole(nb / c.scale)) continue;
      return {
        topic: 'change',
        prompt: `${c.whole(c.fmt(T))} Next time the total is expected to be ${g}% higher. The share for ${c.labels[a]} is expected to fall by ${k} percentage points and the share for ${c.labels[b]} to rise by ${k} points. By how much will the figure for ${c.labels[b]} rise?`,
        value: nb - vb,
        fmt: c.fmt,
        slips: [
          [(next * p[b]) / 100 - vb, `This leaves ${c.labels[b]}’s share at ${p[b]}%.`],
          [(T * (p[b] + k)) / 100 - vb, `This takes the new share of the old total. The total rises by ${g}% as well.`],
          [nb, `This is the new figure for ${c.labels[b]}, not the rise.`],
          [(vb * (g + k)) / 100, `This adds ${k} to the ${g}% rise. Percentage points of a share are not a percentage rise.`],
        ],
        steps: [
          `${c.labels[b]} now: ${p[b]}% of ${c.fmt(T)} = ${c.fmt(vb)}.`,
          `New total: ${c.fmt(T)} × ${num(1 + g / 100, 2)} = ${c.fmt(next)}.`,
          `New share for ${c.labels[b]}: ${p[b]}% + ${k} = ${p[b] + k}%, so ${c.fmt(next)} × ${p[b] + k} ÷ 100 = ${c.fmt(nb)}.`,
          `Rise: ${c.fmt(nb)} − ${c.fmt(vb)} = ${c.fmt(nb - vb)}.`,
        ],
        why: 'Raise the total, apply the new share, then compare with the figure now.',
      };
    }
    return null;
  },
  ({ c, T, p, a, b, d }, rng) => {
    const va = (T * p[a]) / 100;
    const vd = (T * p[d]) / 100;
    const split = rng.shuffle([[1, 2], [2, 3], [1, 3], [3, 2], [3, 5], [1, 4], [2, 1], [3, 1]]).find(([m, n]) => isWhole((va * n) / (m + n) / c.scale));
    if (!split) return null;
    const [m, n] = split;
    const part = (va * n) / (m + n);
    return {
      topic: 'ratio',
      prompt: `${c.whole(c.fmt(T))} Suppose the figure for ${c.labels[a]} were shared between ${c.labels[b]} and ${c.labels[d]} in the ratio ${m} : ${n}. What would the figure for ${c.labels[d]} become?`,
      value: vd + part,
      fmt: c.fmt,
      slips: [
        [vd + (va * m) / (m + n), `This gives ${c.labels[d]} the ${c.labels[b]} part of the ratio.`],
        [vd + va / 2, 'This shares the figure equally and ignores the ratio.'],
        [part, `This is only the part that moves to ${c.labels[d]}.`],
        [vd + (va * n) / 10, `This takes ${n} tenths instead of ${n} parts out of ${m + n}.`],
      ],
      steps: [
        `${c.labels[a]}: ${p[a]}% of ${c.fmt(T)} = ${c.fmt(va)}. ${c.labels[d]}: ${p[d]}% of ${c.fmt(T)} = ${c.fmt(vd)}.`,
        `The ratio has ${m} + ${n} = ${m + n} parts, and ${c.labels[d]} gets ${n} of them: ${c.fmt(va)} × ${n} ÷ ${m + n} = ${c.fmt(part)}.`,
        `${c.fmt(vd)} + ${c.fmt(part)} = ${c.fmt(vd + part)}.`,
      ],
      why: `${c.labels[d]} gains ${n} parts out of ${m + n} of ${c.fmt(va)}, which takes it to ${c.fmt(vd + part)}.`,
    };
  },
  ({ c, T, p, a, b }, rng) => {
    if (!c.people) return null;
    const va = (T * p[a]) / 100;
    const vb = (T * p[b]) / 100;
    const shares = [20, 25, 30, 40, 50, 60, 75];
    const wa = rng.shuffle(shares).find((w) => isWhole((va * w) / 100));
    const wb = rng.shuffle(shares).find((w) => w !== wa && isWhole((vb * w) / 100));
    if (!wa || !wb) return null;
    const na = (va * wa) / 100;
    const nb = (vb * wb) / 100;
    const r = ((na + nb) / (va + vb)) * 100;
    return {
      topic: 'percent',
      prompt: `${c.whole(c.fmt(T))} ${wa}% of ${c.people(c.labels[a])} and ${wb}% of ${c.people(c.labels[b])} are female. What percentage of the two groups together are female?${dpNote(r)}`,
      value: r,
      fmt: pc,
      slips: [
        [(wa + wb) / 2, 'This averages the two percentages, but the two groups are not the same size.'],
        [((na + nb) / T) * 100, 'This divides by the whole total instead of by the two groups.'],
        [((na + nb) / va) * 100, `This divides by ${c.labels[a]} alone.`],
      ],
      steps: [
        `${c.labels[a]}: ${c.fmt(va)}, and ${wa}% of them is ${num(na)}.`,
        `${c.labels[b]}: ${c.fmt(vb)}, and ${wb}% of them is ${num(nb)}.`,
        `Female: ${num(na)} + ${num(nb)} = ${num(na + nb)}, out of ${num(va)} + ${num(vb)} = ${num(va + vb)}.`,
        `${num(na + nb)} ÷ ${num(va + vb)} × 100 = ${pc(r)}.`,
      ],
      why: 'Count the females in each group first. Averaging the two percentages only works when the groups are the same size.',
    };
  },
];

const BAR_HARD: ((k: BarData, rng: Rng) => Ask | null)[] = [
  ({ c, v }, rng) => {
    for (let t = 0; t < 40; t++) {
      const i = rng.int(0, 4);
      const g = rng.pick([10, 20, 25, 30, 40, 50]);
      const k = rng.pick([10, 20, 25, 30, 40]);
      const after = v[i] * (1 + g / 100) * (1 - k / 100);
      if (g === k || !isWhole(after * 10) || !possible(c, after)) continue;
      const mid = v[i] * (1 + g / 100);
      return {
        topic: 'change',
        prompt: `Suppose ${c.noun} ${c.at(c.cats[i])} rose by ${g}%, and the new figure then fell by ${k}%. What would it be after both changes?${dpNote(after)}`,
        value: after,
        fmt: c.fmt,
        slips: [
          [v[i] * (1 + (g - k) / 100), `This nets the two changes to ${g - k}%. The ${k}% fall is worked out on the higher figure.`],
          [mid - (v[i] * k) / 100, `This takes ${k}% of the original figure off, not ${k}% of the raised one.`],
          [mid, 'This stops after the rise.'],
        ],
        steps: [
          `Start: ${c.fmt(v[i])}.`,
          `After the rise: ${num(v[i])} × ${num(1 + g / 100, 2)} = ${num(mid, 2)}.`,
          `After the fall: ${num(mid, 2)} × ${num(1 - k / 100, 2)} = ${num(after, 2)}.`,
        ],
        why: `Each change works on the figure left by the one before, so multiply by ${num(1 + g / 100, 2)} and then by ${num(1 - k / 100, 2)}.`,
        formula: 'New = original × (1 + rise ÷ 100) × (1 − fall ÷ 100)',
      };
    }
    return null;
  },
  ({ c, v }, rng) => {
    const found: { i: number; g: number; k: number; f: number }[] = [];
    for (const g of [10, 20, 25, 50]) {
      for (const k of [10, 20, 25, 40, 50]) {
        const f = (1 + g / 100) * (1 - k / 100);
        if (Math.abs(f - 1) < 0.02) continue;
        v.forEach((x, i) => {
          if (isWhole(x / f)) found.push({ i, g, k, f });
        });
      }
    }
    if (!found.length) return null;
    const { i, g, k, f } = rng.pick(found);
    const was = Math.round(v[i] / f);
    return {
      topic: 'change',
      prompt: `The figure shown for ${c.cats[i]} is the result of a ${g}% rise followed by a ${k}% fall. What was it before the two changes?`,
      value: was,
      fmt: c.fmt,
      slips: [
        [v[i] / (1 + (g - k) / 100), `This treats the two changes as one change of ${g - k}%.`],
        [v[i] * (1 - g / 100) * (1 + k / 100), `This takes ${g}% off and adds ${k}% back on. Percentages of different figures do not undo each other.`],
        [v[i] / (1 + g / 100), `This undoes the ${g}% rise only.`],
      ],
      steps: [
        `Together the two changes multiply the figure by ${num(1 + g / 100, 2)} × ${num(1 - k / 100, 2)} = ${num(f, 4)}.`,
        `Undo that by dividing: ${num(v[i])} ÷ ${num(f, 4)} = ${num(was)}.`,
      ],
      why: `${c.fmt(was)} × ${num(f, 4)} = ${c.fmt(v[i])}, so ${c.fmt(was)} is where it started.`,
      formula: 'Original = new ÷ ((1 + rise ÷ 100) × (1 − fall ÷ 100))',
    };
  },
  ({ c, v }, rng) => {
    if (!c.price || !/take|collect/.test(c.price.prompt('', ''))) return null;
    const i = rng.int(0, 4);
    const price = rng.pick(c.price.amounts);
    const takings = v[i] * price;
    for (const rate of rng.shuffle([1250, 1500, 1600, 2000])) {
      for (const fee of rng.shuffle([1, 2, 4, 5])) {
        const usd = (takings / rate) * (1 - fee / 100);
        if (!isWhole(usd * 100)) continue;
        const first = c.price.prompt(c.at(c.cats[i]), naira(price)).split('. ')[0];
        return {
          topic: 'money',
          prompt: `${first}. The money taken ${c.at(c.cats[i])} is changed into US dollars at ₦${num(rate, 0)} to $1, and the bank keeps ${fee}% as a charge. How many dollars are paid out?`,
          value: usd,
          fmt: dollars,
          slips: [
            [takings / rate, 'This leaves out the bank charge.'],
            [(takings / rate) * (1 + fee / 100), 'This adds the charge instead of taking it off.'],
            [takings / rate - fee, `This takes off ${fee} dollars instead of ${fee}%.`],
          ],
          steps: [
            `Money taken: ${num(v[i])} × ${naira(price)} = ${naira(takings)}.`,
            `In dollars: ${num(takings)} ÷ ${num(rate)} = ${dollars(takings / rate)}.`,
            `Less the ${fee}% charge: ${dollars(takings / rate)} × ${num(1 - fee / 100, 2)} = ${dollars(usd)}.`,
          ],
          why: `The bank pays out ${100 - fee}% of ${dollars(takings / rate)}, which is ${dollars(usd)}.`,
          formula: 'Dollars = naira ÷ rate × (1 − charge ÷ 100)',
        };
      }
    }
    return null;
  },
  ({ c, v }) => {
    const s = [...v].sort((x, y) => y - x);
    const t = sum(v);
    const r = ((s[0] + s[1]) / t) * 100;
    return {
      topic: 'percent',
      prompt: `What percentage of the total for all five ${c.each}s comes from the two ${c.each}s with the highest figures?${dpNote(r)}`,
      value: r,
      fmt: pc,
      slips: [
        [((s[0] + s[1]) / (t - s[0] - s[1])) * 100, 'This compares the two with the other three, not with the total.'],
        [(s[0] / t) * 100, 'This counts the highest only.'],
        [((s[0] + s[4]) / t) * 100, 'This uses the highest and the lowest.'],
      ],
      steps: [
        `The two highest are ${c.cats[v.indexOf(s[0])]} (${num(s[0])}) and ${c.cats[v.indexOf(s[1])]} (${num(s[1])}): together ${num(s[0] + s[1])}.`,
        `The total for all five is ${num(t)}.`,
        `${num(s[0] + s[1])} ÷ ${num(t)} × 100 = ${pc(r)}.`,
      ],
      why: `${num(s[0] + s[1])} out of ${num(t)} is ${pc(r)}.`,
    };
  },
  ({ c, v }, rng) => {
    if (!inTime(c.each)) return null;
    const base = v[4];
    const g = rng.shuffle([5, 10, 20, 25, 30, 50]).find((x) => possible(c, base * (1 + x / 100) ** 2));
    if (!g) return null;
    const one = base * (1 + g / 100);
    const out = base * (1 + g / 100) ** 2;
    return {
      topic: 'change',
      prompt: `If ${c.noun} grows by ${g}% each ${c.each} after ${c.cats[4]}, what will it be two ${c.each}s after ${c.cats[4]}?${dpNote(out)}`,
      value: out,
      fmt: c.fmt,
      slips: [
        [base * (1 + (2 * g) / 100), `This adds ${2 * g}% in one go. The second rise is worked out on the higher figure.`],
        [one, `This is only one ${c.each} ahead.`],
        [one * (1 + g / 100) ** 2, `This goes three ${c.each}s ahead.`],
      ],
      steps: [
        `${c.cats[4]}: ${c.fmt(base)}.`,
        `One ${c.each} later: ${num(base)} × ${num(1 + g / 100, 2)} = ${num(one, 2)}.`,
        `Two ${c.each}s later: ${num(one, 2)} × ${num(1 + g / 100, 2)} = ${num(out, 2)}.`,
      ],
      why: `Growing by ${g}% twice multiplies by ${num(1 + g / 100, 2)} twice, which is ${num((1 + g / 100) ** 2, 4)}.`,
      formula: 'Value after n steps = value × (1 + rate ÷ 100)ⁿ',
    };
  },
  ({ c, v }, rng) => {
    const s = [...v].sort((x, y) => x - y);
    const g = rng.shuffle([10, 20, 25, 50]).find((k) => isWhole(((sum(v) + ((s[0] + s[1]) * k) / 100) / 5) * 10));
    if (!g) return null;
    const extra = ((s[0] + s[1]) * g) / 100;
    const mean = sum(v) / 5;
    const out = (sum(v) + extra) / 5;
    return {
      topic: 'average',
      prompt: `If the two lowest figures each rose by ${g}%, what would the new average of the five ${c.each}s be?${dpNote(out)}`,
      value: out,
      fmt: c.fmt,
      slips: [
        [mean * (1 + g / 100), `This raises all five figures by ${g}%.`],
        [mean + extra, 'This adds the whole increase to the average without sharing it over five.'],
        [((s[0] + s[1]) * (1 + g / 100)) / 2, 'This is the average of the two raised figures only.'],
      ],
      steps: [
        `The two lowest are ${num(s[0])} and ${num(s[1])}. ${g}% of their total, ${num(s[0] + s[1])}, is ${num(extra, 2)}.`,
        `New total: ${num(sum(v))} + ${num(extra, 2)} = ${num(sum(v) + extra, 2)}.`,
        `New average: ${num(sum(v) + extra, 2)} ÷ 5 = ${num(out, 2)}.`,
      ],
      why: `Only the two lowest change, so the total rises by ${num(extra, 2)} and the average by a fifth of that.`,
    };
  },
];

const PAIR_HARD: ((k: PairData, rng: Rng) => Ask | null)[] = [
  ({ c, x, y }) => {
    const [sx, sy] = [sum(x), sum(y)];
    const [p, q] = ratio(sx, sy).split(' : ').map(Number);
    if (p > 40 || q > 40) return null;
    const nx = c.yearly ? `${c.yearly} in ${c.x}` : c.x;
    const ny = c.yearly ? `${c.yearly} in ${c.y}` : c.y;
    const base = ratioAsk(`Over the five ${c.each}s together, what is the ratio of ${nx} to ${ny}, in its lowest terms?`, nx, ny, sx, sy, c.fmt);
    return { ...base, steps: [`Add up each series: ${nx} ${num(sx)}, ${ny} ${num(sy)}.`, ...base.steps] };
  },
  ({ c, x, y }, rng) => {
    if (c.yearly) return null;
    const share = x.map((v, j) => (v / (v + y[j])) * 100);
    const options = pairs(5).filter(([i, j]) => i < j && Math.abs(share[j] - share[i]) >= 3);
    if (!options.length) return null;
    const [m, n] = rng.pick(options);
    const [i, j] = share[m] < share[n] ? [m, n] : [n, m];
    const d = share[j] - share[i];
    // Someone working from shares rounded to two places must reach the same answer.
    if (round(round(share[j], 2) - round(share[i], 2), 1) !== round(d, 1)) return null;
    return {
      topic: 'percent',
      prompt: `By how many percentage points is the share of ${c.x} in the ${c.each}’s total higher ${c.at(c.cats[j])} than ${c.at(c.cats[i])}?${ONE_DP}`,
      value: Math.abs(d),
      fmt: (n) => `${num(n, 1)} points`,
      slips: [
        [(Math.abs(d) / share[i]) * 100, 'This is the percentage change in the share, not the change in percentage points.'],
        [Math.abs((x[j] - x[i]) / x[i]) * 100, `This is the change in ${c.x} itself, not in its share of the total.`],
        [Math.abs(x[j] / y[j] - x[i] / y[i]) * 100, `This compares ${c.x} with ${c.y}, not with the total.`],
      ],
      steps: [
        `${c.cats[i]}: ${num(x[i])} ÷ (${num(x[i])} + ${num(y[i])}) × 100 = ${num(share[i], 2)}%.`,
        `${c.cats[j]}: ${num(x[j])} ÷ (${num(x[j])} + ${num(y[j])}) × 100 = ${num(share[j], 2)}%.`,
        `${num(share[j], 2)} − ${num(share[i], 2)} ≈ ${num(d, 1)} percentage points.`,
      ],
      why: `The share is ${num(share[j], 1)}% ${c.at(c.cats[j])} and ${num(share[i], 1)}% ${c.at(c.cats[i])}: ${num(d, 1)} percentage points apart. A change in a share is measured in points.`,
    };
  },
  ({ c, x, y }) => {
    if (!c.yearly) return null;
    const [a, b] = [sum(x), sum(y)];
    if (b <= a) return null;
    const m = b / a;
    const out = b * m * m;
    if (Math.abs((out % 1) - 0.5) < 0.05) return null;
    return {
      topic: 'change',
      prompt: `If the five-${c.each} total keeps growing by the same percentage each year as it did from 2024 to 2025, what will it be in 2027? Give your answer to the nearest whole number.`,
      value: Math.round(out),
      fmt: c.fmt,
      slips: [
        [b + 2 * (b - a), 'This adds the same amount each year, not the same percentage.'],
        [b * m, 'This is the figure for 2026.'],
        [b * (1 + 2 * (m - 1)), 'This adds twice the percentage in one go. The second rise is worked out on the 2026 figure.'],
      ],
      steps: [
        `Totals: 2024 ${num(a)}, 2025 ${num(b)}.`,
        `Each year the total is multiplied by ${num(b)} ÷ ${num(a)}, a rise of ${num((m - 1) * 100, 2)}%.`,
        `2026: ${num(b)} × ${num(b)} ÷ ${num(a)} = ${num(b * m, 2)}.`,
        `2027: ${num(b * m, 2)} × ${num(b)} ÷ ${num(a)} = ${num(out, 2)}, which is ${num(Math.round(out), 0)} to the nearest whole number.`,
      ],
      why: `Two more years of the same growth multiply the 2025 total by ${num(b)} ÷ ${num(a)} twice.`,
      formula: 'Value after n years = value × (1 + growth)ⁿ',
    };
  },
  ({ c, x, y }, rng) => {
    const i = rng.int(0, 4);
    const t = sum(x) + sum(y);
    const r = ((x[i] + y[i]) / t) * 100;
    const both = c.yearly ? 'both years' : `${c.x} and ${c.y}`;
    return {
      topic: 'percent',
      prompt: `Counting ${both} together, what percentage of the overall total comes from ${c.cats[i]}?${dpNote(r)}`,
      value: r,
      fmt: pc,
      slips: [
        [(x[i] / sum(x)) * 100, `This uses ${c.x} only.`],
        [((x[i] + y[i]) / sum(x)) * 100, `This divides by the total for ${c.x} only.`],
        [((x[i] + y[i]) / (t - x[i] - y[i])) * 100, `This compares ${c.cats[i]} with the other ${c.each}s, not with the overall total.`],
      ],
      steps: [
        `${c.cats[i]}: ${num(x[i])} + ${num(y[i])} = ${num(x[i] + y[i])}.`,
        `Overall: ${num(sum(x))} + ${num(sum(y))} = ${num(t)}.`,
        `${num(x[i] + y[i])} ÷ ${num(t)} × 100 = ${pc(r)}.`,
      ],
      why: `${num(x[i] + y[i])} out of ${num(t)} is ${pc(r)}.`,
    };
  },
  ({ c, x, y }) => {
    if (c.yearly) return null;
    const idx = x.flatMap((v, j) => (v > y[j] ? [j] : []));
    if (idx.length < 2 || idx.length > 4) return null;
    const tot = idx.reduce((s, j) => s + x[j], 0);
    const out = tot / idx.length;
    return {
      topic: 'average',
      prompt: `What is the average for ${c.x} over the ${c.each}s in which the bar for ${c.x} is taller than the bar for ${c.y}?${dpNote(out)}`,
      value: out,
      fmt: c.fmt,
      slips: [
        [sum(x) / 5, `This averages all five ${c.each}s.`],
        [tot / 5, `This divides by five instead of by the ${idx.length} ${c.each}s counted.`],
        [idx.reduce((s, j) => s + y[j], 0) / idx.length, `This averages ${c.y} in those ${c.each}s.`],
      ],
      steps: [
        `The bar for ${c.x} is taller in ${idx.map((j) => c.cats[j]).join(', ')}.`,
        `Their figures for ${c.x}: ${idx.map((j) => num(x[j])).join(' + ')} = ${num(tot)}.`,
        `${num(tot)} ÷ ${idx.length} = ${num(out, 2)}.`,
      ],
      why: `The average over those ${idx.length} ${c.each}s is ${c.fmt(out)}.`,
    };
  },
];

PAIR_HARD.push(
  ({ c, x, y }) => {
    if (!c.yearly) return null;
    const [a, b] = [sum(x), sum(y)];
    const r = ((b - a) / a) * 100;
    const mean = x.reduce((s, v, j) => s + ((y[j] - v) / v) * 100, 0) / 5;
    const rose = r > 0;
    return {
      topic: 'change',
      prompt: `Taking all five ${c.each}s together, by what percentage did ${c.yearly} ${rose ? 'rise' : 'fall'} from 2024 to 2025?${dpNote(Math.abs(r))}`,
      value: Math.abs(r),
      fmt: pc,
      slips: [
        [Math.abs(mean), `This averages the five percentage changes. The ${c.each}s are different sizes, so add up the figures first.`],
        [Math.abs((b - a) / b) * 100, 'This divides by the 2025 total. The change is measured from 2024.'],
        [(b / a) * 100, 'This is the 2025 total as a percentage of the 2024 total, not the change.'],
      ],
      steps: [
        `2024 total: ${num(a)}. 2025 total: ${num(b)}.`,
        `Change: ${num(b)} − ${num(a)} = ${num(b - a)}.`,
        `${num(Math.abs(b - a))} ÷ ${num(a)} × 100 = ${pc(Math.abs(r))}.`,
      ],
      why: `Across the five ${c.each}s together, ${c.yearly} ${rose ? 'rose' : 'fell'} by ${pc(Math.abs(r))}. Averaging the five separate percentages gives the wrong answer.`,
      formula: 'Percentage change = (new − old) ÷ old × 100',
    };
  },
  ({ c, x, y }) => {
    if (!c.yearly) return null;
    const rises = x.map((v, j) => (y[j] > v ? ((y[j] - v) / v) * 100 : -1));
    const top = Math.max(...rises);
    if (top <= 0 || rises.filter((r) => Math.abs(r - top) < 0.05).length > 1) return null;
    const at = rises.indexOf(top);
    const amounts = x.map((v, j) => y[j] - v);
    const big = amounts.indexOf(Math.max(...amounts));
    // Only worth asking when the biggest rise in amount is not the answer.
    if (big === at) return null;
    return {
      topic: 'change',
      prompt: `${which(c.each)} did ${c.yearly} rise by the largest percentage from 2024 to 2025?`,
      answer: c.cats[at],
      ordered: c.cats,
      steps: [
        'Work out each rise as a percentage of the 2024 figure.',
        `${c.cats[at]}: (${num(y[at])} − ${num(x[at])}) ÷ ${num(x[at])} × 100 = ${pc(top)}, the largest.`,
        `${c.cats[big]} rose by more in amount, but from a higher start: (${num(y[big])} − ${num(x[big])}) ÷ ${num(x[big])} × 100 = ${pc(rises[big])}.`,
      ],
      why: `${c.cats[at]} had the largest percentage rise, ${pc(top)}. The largest rise in amount is not always the largest percentage.`,
    };
  },
  ({ c, x, y }, rng) => {
    if (c.yearly) return null;
    const g = rng.pick([10, 20, 25, 50]);
    const [sx, sy] = [sum(x), sum(y)];
    const nx = sx * (1 + g / 100);
    const before = (sx / (sx + sy)) * 100;
    const r = (nx / (nx + sy)) * 100;
    return {
      topic: 'percent',
      prompt: `If the figure for ${c.x} rose by ${g}% ${c.each === 'day' ? 'on' : 'in'} every ${c.each} and the figure for ${c.y} stayed the same, what percentage of the new overall total would ${c.x} make up?${dpNote(r)}`,
      value: r,
      fmt: pc,
      slips: [
        [before + g, `This adds ${g} percentage points to the share. A ${g}% rise does not add ${g} points.`],
        [before * (1 + g / 100), `This raises the share itself by ${g}%, but the total grows as well.`],
        [(nx / (sx + sy)) * 100, 'This divides by the old total, which leaves out the rise.'],
        [before, 'This is the share before the rise.'],
      ],
      steps: [
        `${cap(c.x)} now: ${num(sx)}. After a ${g}% rise: ${num(sx)} × ${num(1 + g / 100, 2)} = ${num(nx, 2)}.`,
        `New overall total: ${num(nx, 2)} + ${num(sy)} = ${num(nx + sy, 2)}.`,
        `${num(nx, 2)} ÷ ${num(nx + sy, 2)} × 100 = ${pc(r)}.`,
      ],
      why: `Raise ${c.x} first, then divide by the new total, which includes the rise.`,
    };
  },
);

const LINE_HARD: ((k: LineData, rng: Rng) => Ask | null)[] = [
  ({ c, v }, rng) => {
    const g = rng.shuffle([5, 10, 15, 20, 25, 50]).find((x) => possible(c, v[5] * (1 + x / 100) ** 2));
    if (!g) return null;
    const one = v[5] * (1 + g / 100);
    const out = one * (1 + g / 100);
    return {
      topic: 'change',
      prompt: `If ${c.noun} grows by ${g}% in each of the next two ${c.each}s, what will it be two ${c.each}s after ${c.cats[5]}?${dpNote(out)}`,
      value: out,
      fmt: c.fmt,
      slips: [
        [v[5] * (1 + (2 * g) / 100), `This adds ${2 * g}% in one go. The second rise is worked out on the higher figure.`],
        [one, `This covers one ${c.each} only.`],
        [v[5] + 2 * (v[5] - v[4]), `This adds the last ${c.each}’s rise twice instead of growing by ${g}%.`],
      ],
      steps: [
        `${c.cats[5]}: ${c.fmt(v[5])}.`,
        `After one ${c.each}: ${num(v[5])} × ${num(1 + g / 100, 2)} = ${num(one, 2)}.`,
        `After two: ${num(one, 2)} × ${num(1 + g / 100, 2)} = ${num(out, 2)}.`,
      ],
      why: `Two rises of ${g}% multiply by ${num(1 + g / 100, 2)} twice, which is ${num((1 + g / 100) ** 2, 4)}.`,
      formula: 'Value after n steps = value × (1 + rate ÷ 100)ⁿ',
    };
  },
  ({ c, v }) => {
    const a1 = (v[0] + v[1] + v[2]) / 3;
    const a2 = (v[3] + v[4] + v[5]) / 3;
    if (a2 <= a1) return null;
    const r = ((a2 - a1) / a1) * 100;
    return {
      topic: 'change',
      prompt: `By what percentage was the average of the last three ${c.each}s higher than the average of the first three?${dpNote(r)}`,
      value: r,
      fmt: pc,
      slips: [
        [((a2 - a1) / a2) * 100, 'This divides by the later average. The rise is measured from the earlier one.'],
        [((v[5] - v[0]) / v[0]) * 100, `This compares ${c.cats[0]} with ${c.cats[5]} only.`],
        [(a2 / a1) * 100, 'This is the later average as a percentage of the earlier one, not the rise.'],
      ],
      steps: [
        `First three: (${num(v[0])} + ${num(v[1])} + ${num(v[2])}) ÷ 3 = ${num(a1, 2)}.`,
        `Last three: (${num(v[3])} + ${num(v[4])} + ${num(v[5])}) ÷ 3 = ${num(a2, 2)}.`,
        `(${num(a2, 2)} − ${num(a1, 2)}) ÷ ${num(a1, 2)} × 100 = ${pc(r)}.`,
      ],
      why: `The later average is ${pc(r)} above the earlier one.`,
    };
  },
  ({ c, v }, rng) => {
    const mean = sum(v) / 6;
    for (const d of rng.shuffle([1, 2, 3, 4]).map((k) => k * c.step)) {
      const target = mean + d;
      const need = 7 * target - sum(v);
      if (need <= v[5]) continue;
      const r = ((need - v[5]) / v[5]) * 100;
      return {
        topic: 'change',
        prompt: `By what percentage must ${c.noun} rise in the next ${c.each}, compared with ${c.cats[5]}, for the average of all seven ${c.each}s to be ${c.fmt(target)}?${dpNote(r)}`,
        value: r,
        fmt: pc,
        slips: [
          [((need - v[5]) / need) * 100, `This divides by the figure needed. The rise is measured from ${c.cats[5]}.`],
          [(d / mean) * 100, 'This is the rise in the average, not in the next figure.'],
          [(need / v[5]) * 100, `This is the figure needed as a percentage of ${c.cats[5]}, not the rise.`],
        ],
        steps: [
          `Total of the six: ${num(sum(v))}. Total needed for seven: 7 × ${num(target)} = ${num(7 * target)}.`,
          `Next figure needed: ${num(7 * target)} − ${num(sum(v))} = ${num(need)}.`,
          `Rise from ${c.cats[5]}: (${num(need)} − ${num(v[5])}) ÷ ${num(v[5])} × 100 = ${pc(r)}.`,
        ],
        why: `The next figure must be ${c.fmt(need)}, which is ${pc(r)} above ${c.cats[5]}.`,
      };
    }
    return null;
  },
  ({ c, v }) => {
    const rises = v.slice(1).map((n, i) => (n > v[i] ? ((n - v[i]) / v[i]) * 100 : -1));
    const top = Math.max(...rises);
    if (top <= 0 || rises.filter((r) => Math.abs(r - top) < 0.05).length > 1) return null;
    const at = rises.indexOf(top);
    const amounts = v.slice(1).map((n, i) => n - v[i]);
    const big = amounts.indexOf(Math.max(...amounts));
    // Only worth asking when the biggest jump on the graph is not the answer.
    if (big === at) return null;
    const s = spans(c);
    return {
      topic: 'change',
      prompt: `Between which two ${c.each}s did ${c.noun} rise by the largest percentage?`,
      answer: s[at],
      ordered: s,
      steps: [
        'Work out each rise as a percentage of the figure it starts from.',
        `${s[at]}: (${num(v[at + 1])} − ${num(v[at])}) ÷ ${num(v[at])} × 100 = ${pc(top)}.`,
        `${s[big]} has the largest rise in amount, but from a higher start: (${num(v[big + 1])} − ${num(v[big])}) ÷ ${num(v[big])} × 100 = ${pc(rises[big])}.`,
      ],
      why: `${s[at]} has the largest percentage rise, ${pc(top)}. The biggest jump on the graph is not always the biggest percentage.`,
    };
  },
];

LINE_HARD.push(({ c, v }, rng) => {
  const k = rng.shuffle([10, 20, 25, 30, 40, 50]).find((x) => possible(c, v[5] * (1 - (x / 100) ** 2)));
  if (!k) return null;
  const down = v[5] * (1 - k / 100);
  const out = down * (1 + k / 100);
  return {
    topic: 'change',
    prompt: `Suppose ${c.noun} fell by ${k}% in the ${c.each} after ${c.cats[5]}, then rose by ${k}% in the ${c.each} after that. What would it be then?${dpNote(out)}`,
    value: out,
    fmt: c.fmt,
    slips: [
      [v[5], 'A fall and a rise of the same percentage do not cancel out: the rise is worked out on the lower figure.'],
      [down, 'This stops after the fall.'],
      [v[5] * (1 - k / 100) ** 2, `This takes ${k}% off twice.`],
    ],
    steps: [
      `${c.cats[5]}: ${c.fmt(v[5])}.`,
      `After the fall: ${num(v[5])} × ${num(1 - k / 100, 2)} = ${num(down, 2)}.`,
      `After the rise: ${num(down, 2)} × ${num(1 + k / 100, 2)} = ${num(out, 2)}.`,
    ],
    why: `The ${k}% rise is ${k}% of a smaller figure, so it ends ${pc((k * k) / 100)} below where it started.`,
    formula: 'New = original × (1 − fall ÷ 100) × (1 + rise ÷ 100)',
  };
});

const TWO_LINE_HARD: ((k: TwoLineData, rng: Rng) => Ask | null)[] = [
  ({ c, x, y }) => {
    const [sx, sy] = [sum(x), sum(y)];
    const r = ((sx - sy) / sx) * 100;
    const mean = x.reduce((s, v, j) => s + ((v - y[j]) / v) * 100, 0) / 5;
    return {
      topic: 'percent',
      prompt: `Over the five ${c.each}s together, what was the ${c.gap} as a percentage of ${c.top}?${dpNote(r)}`,
      value: r,
      fmt: pc,
      slips: [
        [((sx - sy) / sy) * 100, `This divides by ${c.bottom} instead of ${c.top}.`],
        [mean, `This averages the five percentages, one for each ${c.each}. The ${c.each}s are different sizes, so add the figures first.`],
        [(sy / sx) * 100, `This is ${c.bottom} as a percentage of ${c.top}.`],
      ],
      steps: [
        `Total ${c.top}: ${num(sx)}. Total ${c.bottom}: ${num(sy)}.`,
        `Total ${c.gap}: ${num(sx)} − ${num(sy)} = ${num(sx - sy)}.`,
        `${num(sx - sy)} ÷ ${num(sx)} × 100 = ${pc(r)}.`,
      ],
      why: `Over the five ${c.each}s the ${c.gap} comes to ${pc(r)} of ${c.top}.`,
    };
  },
  ({ c, x, y }) => {
    const m = x.map((v, j) => ((v - y[j]) / v) * 100);
    const top = Math.max(...m);
    if (m.filter((r) => Math.abs(r - top) < 0.05).length > 1) return null;
    const at = m.indexOf(top);
    const gaps = x.map((v, j) => v - y[j]);
    const big = gaps.indexOf(Math.max(...gaps));
    if (big === at) return null;
    return {
      topic: 'percent',
      prompt: `${which(c.each)} was the ${c.gap} the largest percentage of ${c.top}?`,
      answer: c.cats[at],
      ordered: c.cats,
      steps: [
        `Work out the ${c.gap} as a percentage of ${c.top} for each ${c.each}.`,
        `${c.cats[at]}: (${num(x[at])} − ${num(y[at])}) ÷ ${num(x[at])} × 100 = ${pc(top)}, the largest.`,
        `${c.cats[big]} has the largest ${c.gap} in amount, but it is only ${pc(m[big])} of ${c.top}.`,
      ],
      why: `Compare percentages, not amounts: ${c.cats[at]} has ${pc(top)}.`,
    };
  },
  ({ c, x, y }, rng) => {
    for (let t = 0; t < 40; t++) {
      const up = rng.pick([5, 10, 15, 20]);
      const up2 = rng.pick([5, 10, 15, 20, 25, 30]);
      if (up === up2) continue;
      const g0 = x[4] - y[4];
      const nx = x[4] * (1 + up / 100);
      const ny = y[4] * (1 + up2 / 100);
      const g1 = nx - ny;
      const r = ((g1 - g0) / g0) * 100;
      if (g1 <= 0 || Math.abs(r) < 1) continue;
      const word = r > 0 ? 'rise' : 'fall';
      return {
        topic: 'change',
        prompt: `In the ${c.each} after ${c.cats[4]}, ${c.top} ${/^(units|exports)/.test(c.top) ? 'are' : 'is'} expected to rise by ${up}% and ${c.bottom} by ${up2}%. By what percentage will the ${c.gap} ${word}?${dpNote(r)}`,
        value: Math.abs(r),
        fmt: pc,
        slips: [
          [Math.abs(up - up2), 'This subtracts one percentage from the other. Work out the new figures first.'],
          [Math.abs((g1 - g0) / g1) * 100, `This divides by the new ${c.gap}. The change is measured from ${c.cats[4]}.`],
          [Math.abs((nx - x[4]) / g0) * 100, `This counts the rise in ${c.top} only.`],
        ],
        steps: [
          `${c.cats[4]}: ${num(x[4])} − ${num(y[4])} = ${num(g0)}.`,
          `Next ${c.each}: ${num(x[4])} × ${num(1 + up / 100, 2)} = ${num(nx, 2)}, and ${num(y[4])} × ${num(1 + up2 / 100, 2)} = ${num(ny, 2)}, leaving ${num(g1, 2)}.`,
          `(${num(g1, 2)} − ${num(g0)}) ÷ ${num(g0)} × 100 = ${r < 0 ? '−' : ''}${pc(Math.abs(r))}.`,
        ],
        why: `The ${c.gap} goes from ${num(g0)} to ${num(g1, 2)}, a ${word} of ${pc(Math.abs(r))}.`,
      };
    }
    return null;
  },
  ({ c, x, y }, rng) => {
    const i = rng.int(0, 4);
    const r = ((x[i] - y[i]) / y[i]) * 100;
    return {
      topic: 'change',
      prompt: `By what percentage would ${c.bottom} in ${c.cats[i]} have had to rise for the ${c.gap} to fall to zero?${dpNote(r)}`,
      value: r,
      fmt: pc,
      slips: [
        [((x[i] - y[i]) / x[i]) * 100, `This divides by ${c.top}. The rise is measured from ${c.bottom}.`],
        [(x[i] / y[i]) * 100, `This is ${c.top} as a percentage of ${c.bottom}, not the rise needed.`],
        [((x[i] - y[i]) / ((x[i] + y[i]) / 2)) * 100, 'This measures the gap against the average of the two lines.'],
      ],
      steps: [
        `${c.cats[i]}: ${c.top} ${num(x[i])}, ${c.bottom} ${num(y[i])}, so the ${c.gap} is ${num(x[i] - y[i])}.`,
        `${cap(c.bottom)} must rise by ${num(x[i] - y[i])} to match ${c.top}.`,
        `${num(x[i] - y[i])} ÷ ${num(y[i])} × 100 = ${pc(r)}.`,
      ],
      why: `A rise of ${num(x[i] - y[i])} on ${num(y[i])} is ${pc(r)}.`,
    };
  },
];

/** The same list at every level: these templates are only ever built at the Hard level. */
function every<K>(list: ((k: K, rng: Rng) => Ask | null)[]): Record<Tier, ((k: K, rng: Rng) => Ask | null)[]> {
  return { 1: list, 2: list, 3: list };
}

/** Multi-step questions on the same charts, for Hard and Extreme tests only. */
export const hardQuickTemplates: GroupTemplate[] = [
  ...PIES.map((c) => quickTemplate(`hard-pie-${c.id}`, (rng) => pieData(c, rng, 3), pieChart, every(PIE_HARD))),
  ...BARS.map((c) => quickTemplate(`hard-bar-${c.id}`, (rng) => barData(c, rng), barChart, every(BAR_HARD))),
  ...PAIRS.map((c) => quickTemplate(`hard-pair-${c.id}`, (rng) => pairData(c, rng), pairChart, every(PAIR_HARD))),
  ...LINES.map((c) => quickTemplate(`hard-line-${c.id}`, (rng) => lineData(c, rng, 3), lineChart, every(LINE_HARD))),
  ...TWO_LINES.map((c) => quickTemplate(`hard-lines-${c.id}`, (rng) => twoLineData(c, rng), twoLineChart, every(TWO_LINE_HARD))),
];

export const quickTemplates: GroupTemplate[] = [...pieTemplates, ...barTemplates, ...pairTemplates, ...lineTemplates, ...twoLineTemplates];
