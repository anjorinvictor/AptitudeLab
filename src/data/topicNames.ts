// Topic names shown on the results page, where weak areas are listed and
// practised. Questions carry these in `topic`; lib/topics works out the rest.

/** Numerical skills. Quick chart questions are tagged by hand; data sets are classified. */
export const NUM = {
  read: 'Reading and comparing values',
  percent: 'Percentages of a total',
  change: 'Percentage change',
  ratio: 'Ratios',
  average: 'Averages',
  money: 'Money and rates',
} as const;
export type NumTopic = keyof typeof NUM;

/** True / False / Cannot say passages: the answer a statement needed. */
export const STATEMENT_TOPICS: Record<string, string> = {
  T: 'True statements',
  F: 'False statements',
  C: 'Cannot say statements',
};

/** One-question reading passages: what the question asks the reader to do. */
export const READING = {
  words: 'Word meanings',
  apply: 'Applying what you read',
  purpose: 'Main idea and purpose',
  view: 'The writer’s view',
  infer: 'Reading between the lines',
  reasons: 'Reasons and causes',
  details: 'Facts and details',
} as const;

/** Abstract families by the kind of rule they use. Families not listed turn or move. */
const FIGURE_RULES: [RegExp, string][] = [
  [/^abs-split-/, 'Figures split into two halves'],
  [/^abs-quad-/, 'Figures split into four parts'],
  [/^abs-(nested-cycle|size-flip|swap-shade|invert-cycle|shade-cycle)$/, 'Shading, swapping and size'],
  [/^abs-(dots-alternating|dot-count|polygon-sides|side-sum|building-lines|notch-count|growing-blocks|polygon-ring|dot-sums|zigzag-sides|two-dice|block-columns)$/, 'Counting dots, sides and lines'],
];
export const figureTopic = (familyId: string) => FIGURE_RULES.find(([re]) => re.test(familyId))?.[1] ?? 'Turning and moving';
