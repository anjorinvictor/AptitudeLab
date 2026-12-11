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
export function setOptionLevel(tier: Tier) {
  level = tier;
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
 * Text options: the correct label plus distractors, shuffled.
 * Duplicates of the correct label (or of each other) are dropped.
 */
export function textOptions(rng: Rng, correct: string, distractors: string[], count = optionCount(), keepOrder = false): Built {
  const labels = [correct];
  for (const d of distractors) {
    if (labels.length >= count) break;
    if (!labels.includes(d)) labels.push(d);
  }
  if (labels.length < 2) throw new Error(`Not enough distinct options for "${correct}"`);
  const ordered = keepOrder ? labels : rng.shuffle(labels);
  const options = ordered.map((label, i) => ({ id: LETTERS[i], label }));
  const find = (label: string) => options.find((o) => o.label === label)?.id;
  return { options, answer: find(correct)!, idOf: find };
}

/**
 * Numeric options. Distractors come first from the common mistakes given,
 * then from near misses around the correct value, until there are `count`.
 * Options are listed in ascending order, as in printed aptitude tests.
 */
export function numberOptions(
  rng: Rng,
  correct: number,
  mistakes: number[],
  format: (n: number) => string,
  count = optionCount(),
): Built {
  const seen = new Set<string>();
  const values: number[] = [];
  const add = (v: number) => {
    if (!Number.isFinite(v) || v < 0) return;
    const key = format(v);
    if (seen.has(key)) return;
    seen.add(key);
    values.push(v);
  };
  add(correct);
  for (const m of rng.shuffle(mistakes)) {
    if (values.length >= count) break;
    add(m);
  }
  const nudges =
    level === 3
      ? [0.95, 1.05, 0.9, 1.1, 0.97, 1.03, 0.85, 1.15, 0.8, 1.2, 0.7, 1.3]
      : level === 1
        ? [0.8, 1.2, 0.75, 1.25, 0.6, 1.4, 0.5, 1.5, 0.9, 1.1]
        : [0.9, 1.1, 0.8, 1.2, 0.95, 1.05, 0.75, 1.25, 0.85, 1.15, 0.7, 1.3, 0.6, 1.4];
  for (const k of nudges) {
    if (values.length >= count) break;
    add(nudgeNicely(correct * k, correct));
  }
  // Small answers (e.g. 1.5%) can round every near miss to the same label: step outwards instead.
  const unit = Math.abs(correct) < 10 ? 0.5 : Math.abs(correct) < 100 ? 5 : 5 * 10 ** (Math.floor(Math.log10(Math.abs(correct))) - 1);
  for (const k of [1, -1, 2, -2, 3, 4, -3, 5, 6, 8]) {
    if (values.length >= count) break;
    add(correct + k * unit);
  }
  if (values.length < count) throw new Error(`Could not build ${count} options for ${correct}`);
  const correctKey = format(correct);

  // Hard tests, like the printed pack, sometimes end with "None of these",
  // and sometimes that is the right answer.
  if (level === 3 && rng.chance(0.4)) {
    const noneCorrect = rng.chance(0.35);
    const wrong = values.slice(1);
    // Drop either the correct value or the least tempting distractor (the last one added).
    const kept = (noneCorrect ? wrong : [correct, ...wrong.slice(0, -1)]).sort((a, b) => a - b);
    const options = [...kept.map((v, i) => ({ id: LETTERS[i], label: format(v) })), { id: LETTERS[kept.length], label: NONE_OF_THESE }];
    const find = (label: string) => options.find((o) => o.label === label)?.id;
    return {
      options,
      answer: noneCorrect ? LETTERS[kept.length] : find(correctKey)!,
      idOf: (label) => find(label),
      noneCorrect: noneCorrect ? correctKey : undefined,
    };
  }

  values.sort((a, b) => a - b);
  const options = values.map((v, i) => ({ id: LETTERS[i], label: format(v) }));
  const find = (label: string) => options.find((o) => o.label === label)?.id;
  return {
    options,
    answer: find(correctKey)!,
    idOf: (label) => find(label),
  };
}

/** Rounds a near-miss so it looks as tidy as the correct answer does. */
function nudgeNicely(v: number, like: number): number {
  const decimals = (String(like).split('.')[1] ?? '').length;
  if (decimals > 0) return Number(v.toFixed(Math.min(decimals, 2)));
  if (Math.abs(like) >= 1000) return Math.round(v / 10) * 10;
  return Math.round(v);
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
