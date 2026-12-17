// Builds multiple-choice options for generated questions. Guarantees the
// correct answer is present exactly once and every option reads differently.

import type { Option, OptionId, Tier } from '../types';
import { LETTERS } from './format';
import type { Rng } from './rng';

/**
 * Difficulty of the options being built. Easy questions get four options
 * spread further apart; Hard questions get five with closer near misses.
 * Set by the assessment builder before a group is generated.
 */
let level: Tier = 2;
let noneAllowed = true;
/** `allowNone` controls whether Hard questions may end with "None of these". */
export function setOptionLevel(tier: Tier, allowNone = true) {
  level = tier;
  noneAllowed = allowNone;
}
export const optionCount = () => (level === 1 ? 4 : 5);

export interface Built {
  options: Option[];
  answer: OptionId;
  /** Option id for each distractor label that made it in, for wrong-answer notes. */
  idOf: (label: string) => OptionId | undefined;
  /** Set when "None of these" is the right answer: the computed value is not listed. */
  noneCorrect?: string;
}

export const NONE_OF_THESE = 'None of these';

/**
 * Text options: the correct label plus distractors, shuffled. Pass `order` to
 * list them the way the chart or table does (days, years, departments) instead.
 * Duplicates of the correct label (or of each other) are dropped.
 */
export function textOptions(rng: Rng, correct: string, distractors: string[], count = optionCount(), order?: string[]): Built {
  const labels = [correct];
  for (const d of distractors) {
    if (labels.length >= count) break;
    if (!labels.includes(d)) labels.push(d);
  }
  if (labels.length < 2) throw new Error(`Not enough distinct options for "${correct}"`);
  const ordered = order ? labels.sort((a, b) => order.indexOf(a) - order.indexOf(b)) : rng.shuffle(labels);
  const options = ordered.map((label, i) => ({ id: LETTERS[i], label }));
  const find = (label: string) => options.find((o) => o.label === label)?.id;
  return { options, answer: find(correct)!, idOf: find };
}

/**
 * Numeric options, listed in ascending order as in printed aptitude tests.
 *
 * The place of the right answer in that list is picked first, so every letter
 * is right equally often. The wrong options on each side of it are the common
 * mistakes given that fit there, then near misses.
 */
export function numberOptions(
  rng: Rng,
  correct: number,
  mistakes: number[],
  format: (n: number) => string,
  count = optionCount(),
): Built {
  const correctKey = format(correct);
  // Hard tests, like the printed pack, sometimes end with "None of these",
  // and sometimes that is the right answer.
  const none = level === 3 && noneAllowed && rng.chance(0.4);
  const noneCorrect = none && rng.chance(0.35);
  const need = count - (none ? 1 : 0) - (noneCorrect ? 0 : 1);
  const wantLower = rng.int(0, need);

  const seen = new Set([correctKey]);
  const lower: number[] = [];
  const upper: number[] = [];
  const add = (v: number, cap = true) => {
    if (!Number.isFinite(v) || v < 0 || v === correct) return;
    const side = v < correct ? lower : upper;
    if (cap && side.length >= (side === lower ? wantLower : need - wantLower)) return;
    const key = format(v);
    if (seen.has(key)) return;
    seen.add(key);
    side.push(v);
  };
  const full = () => lower.length + upper.length >= need;

  for (const m of rng.shuffle(mistakes)) add(m);
  const near = nearMisses(correct);
  for (const v of near) if (v > 0) add(v);
  // Small answers can run out of room below: take the rest from the other side.
  for (const v of near) if (!full()) add(v, false);
  if (!full()) throw new Error(`Could not build ${count} options for ${correct}`);

  const values = [...lower, ...(noneCorrect ? [] : [correct]), ...upper].sort((a, b) => a - b);
  const options = values.map((v, i) => ({ id: LETTERS[i], label: format(v) }));
  if (none) options.push({ id: LETTERS[values.length], label: NONE_OF_THESE });
  const find = (label: string) => options.find((o) => o.label === label)?.id;
  return {
    options,
    answer: noneCorrect ? LETTERS[values.length] : find(correctKey)!,
    idOf: find,
    noneCorrect: noneCorrect ? correctKey : undefined,
  };
}

/** Wrong values close to the right one on both sides, closest in difficulty first, and just as round: 700 gets 600 and 800, not 665. */
function nearMisses(correct: number): number[] {
  // Adding and multiplying can leave 172.00000000000003 behind.
  const right = Number(correct.toPrecision(12));
  const spread = level === 3 ? [0.05, 0.1, 0.03, 0.15, 0.2, 0.3] : level === 1 ? [0.2, 0.25, 0.4, 0.5, 0.1] : [0.1, 0.2, 0.05, 0.25, 0.15, 0.3, 0.4];
  const step = tidyStep(right);
  const decimals = Math.min((String(right).split('.')[1] ?? '').length, 2);
  const tidy = (v: number) => Number(v.toFixed(decimals));
  const out: number[] = [];
  for (const k of spread) {
    // At least one step away, so rounding never lands back on the right answer.
    const gap = Math.max(1, Math.round((right * k) / step)) * step;
    out.push(tidy(right - gap), tidy(right + gap));
  }
  for (let j = 1; j <= 8; j++) out.push(tidy(right - j * step), tidy(right + j * step));
  // Answers shown to fewer places than they are worked out to can still print alike: step further out.
  const unit = Math.abs(right) < 10 ? 0.5 : Math.abs(right) < 100 ? 5 : 5 * 10 ** (Math.floor(Math.log10(Math.abs(right))) - 1);
  for (let j = 1; j <= 8; j++) out.push(right - j * unit, right + j * unit);
  return out;
}

/** The largest round step (1, 2 or 5 and their tens) that divides the value and is small beside it. */
function tidyStep(value: number): number {
  if (!Number.isInteger(value)) return 10 ** -Math.min((String(value).split('.')[1] ?? '').length, 2);
  let best = 1;
  for (let tens = 1; tens <= Math.abs(value); tens *= 10)
    for (const k of [1, 2, 5]) {
      const step = k * tens;
      if (step <= Math.abs(value) * 0.15 && value % step === 0) best = step;
    }
  return best;
}

/** Wrong-answer notes keyed by option id, skipping mistakes that were not used. */
export function notes(built: Built, entries: [string, string][]): Partial<Record<OptionId, string>> {
  const out: Partial<Record<OptionId, string>> = {};
  for (const [label, note] of entries) {
    const id = built.idOf(label);
    if (id && id !== built.answer) out[id] = note;
  }
  return out;
}
