// Shared helper for writing verbal passages.

import type { Question, QuestionGroup, Tier } from '../../types';

type Answer = 'T' | 'F' | 'C';

/** [statement, answer, evidence from the passage, explanation] */
type Statement = [string, Answer, string, string];

export const VERBAL_OPTIONS = [
  { id: 'T', label: 'True' },
  { id: 'F', label: 'False' },
  { id: 'C', label: 'Cannot say' },
];

const WORD: Record<Answer, string> = { T: 'True', F: 'False', C: 'Cannot say' };

const WHY_WRONG: Record<Answer, Partial<Record<Answer, string>>> = {
  T: {
    F: 'The passage supports this statement, so it cannot be False. False is only right when the passage says the opposite.',
    C: 'There is enough information here: the evidence quoted above confirms the statement.',
  },
  F: {
    T: 'The passage says the opposite of this statement, so it cannot be True.',
    C: 'This is not a case of missing information. The passage directly contradicts the statement, so the answer is False.',
  },
  C: {
    T: 'The passage does not say this. Filling the gap with an assumption or with outside knowledge is the most common mistake in verbal reasoning tests.',
    F: 'The passage does not contradict the statement either. It simply does not give enough information to decide.',
  },
};

const provenance = { kind: 'original' as const, note: 'Original passage written for AptitudeLab in the Dragnet verbal reasoning format.' };

export function passage(id: string, tier: Tier, title: string, text: string[], statements: Statement[]): QuestionGroup {
  const questions: Question[] = statements.map(([prompt, answer, evidence, explanation], i) => ({
    id: `${id}-${i + 1}`,
    category: 'verbal',
    prompt,
    statement: true,
    options: VERBAL_OPTIONS,
    answer,
    evidence,
    explanation,
    solution: [`Find the relevant part of the passage: "${evidence}"`, explanation, `The answer is ${WORD[answer]}.`],
    wrongAnswerNotes: WHY_WRONG[answer],
    provenance,
  }));
  return { id, category: 'verbal', tier, title, passage: text, questions, provenance };
}
