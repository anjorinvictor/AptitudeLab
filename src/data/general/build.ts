// Shared helper for general knowledge questions.

import type { QuestionGroup, Tier } from '../../types';
import { LETTERS } from '../../lib/format';

/**
 * [tier, question, right answer, three wrong answers, why]
 * The right answer is always written first here. The test shuffles the options.
 */
export type FactRow = [Tier, string, string, [string, string, string], string];

const provenance = { kind: 'original' as const, note: 'Original question written for AptitudeLab.' };

/**
 * One group per question, so a test can mix topics and levels freely. Each id
 * comes from the wording, so adding questions never changes the others.
 */
export const topic = (name: string, rows: FactRow[]): QuestionGroup[] =>
  rows.map(([tier, prompt, right, wrong, why]) => {
    const id = `g-${hash(prompt)}`;
    return {
      id,
      category: 'general',
      tier,
      title: name,
      questions: [
        {
          id: `${id}-1`,
          category: 'general',
          prompt,
          options: [right, ...wrong].map((label, i) => ({ id: LETTERS[i], label })),
          answer: LETTERS[0],
          explanation: why,
          solution: [],
          provenance,
        },
      ],
      provenance,
    };
  });

/** FNV-1a, as a short string. */
function hash(text: string): string {
  let h = 0x811c9dc5;
  for (const ch of text) h = Math.imul(h ^ ch.codePointAt(0)!, 0x01000193);
  return (h >>> 0).toString(36);
}
