// Shared helpers for four-option reading questions, in the format of the last test.

import type { Question, QuestionGroup, Tier } from '../../types';
import { LETTERS } from '../../lib/format';

/**
 * [question, right answer, three wrong answers, sentence from the passage it rests on, why]
 * The right answer is always written first here. The test shuffles the options.
 */
export type ReadingItem = [string, string, [string, string, string], string, string];

const provenance = { kind: 'original' as const, note: 'Original passage and questions written for AptitudeLab.' };

/** A new short passage with its questions. */
export function read(id: string, tier: Tier, title: string, text: string[], items: ReadingItem[]): QuestionGroup {
  const questions: Question[] = items.map(([prompt, right, wrong, evidence, why], i) => ({
    id: `${id}-${i + 1}`,
    category: 'verbal',
    prompt,
    options: [right, ...wrong].map((label, j) => ({ id: LETTERS[j], label })),
    answer: LETTERS[0],
    evidence,
    explanation: why,
    solution: [`Find the relevant part of the passage: "${evidence}"`, why],
    provenance,
  }));
  return { id, category: 'verbal', tier, title, passage: text, questions, provenance };
}

/** New four-option questions on a passage that is already in the bank. */
export const readAgain = (base: QuestionGroup, items: ReadingItem[]): QuestionGroup => read(`c-${base.id}`, base.tier, base.title ?? '', base.passage ?? [], items);
