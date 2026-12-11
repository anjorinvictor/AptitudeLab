// The three assessments and four difficulty levels. Change durations and
// question counts here; everything else adapts.

import type { AssessmentConfig, Category, Difficulty } from '../types';

export const ASSESSMENTS: AssessmentConfig[] = [
  {
    id: 'verbal',
    title: 'Verbal Reasoning',
    shortTitle: 'Verbal',
    description: 'Test your comprehension, interpretation and logical understanding of written passages.',
    durationMinutes: 20,
    questionCount: 20,
    format: 'Passages with True, False or Cannot say statements',
  },
  {
    id: 'numerical',
    title: 'Numerical Reasoning',
    shortTitle: 'Numerical',
    description: 'Test your mathematical reasoning, calculations and ability to interpret numerical data.',
    durationMinutes: 20,
    questionCount: 20,
    format: 'Tables and charts with multiple-choice answers',
  },
  {
    id: 'abstract',
    title: 'Abstract Reasoning',
    shortTitle: 'Abstract',
    description: 'Test your ability to identify patterns, relationships and sequences.',
    durationMinutes: 10,
    questionCount: 12,
    format: 'Figure sequences with picture answers',
  },
];

export const assessmentById = (id: Category) => ASSESSMENTS.find((a) => a.id === id)!;

export interface DifficultyConfig {
  id: Difficulty;
  label: string;
  summary: string;
}

export const DIFFICULTIES: DifficultyConfig[] = [
  { id: 'easy', label: 'Easy', summary: 'Shorter passages, one-step calculations and single-rule patterns. A good place to start.' },
  { id: 'normal', label: 'Normal', summary: 'Pitched at the level of the real test. Percentages, shares and two-rule patterns.' },
  { id: 'hard', label: 'Hard', summary: 'Subtle wording, multi-step calculations, closer answer options and three-rule patterns.' },
  {
    id: 'extreme',
    label: 'Extreme',
    summary: 'Hard questions, 50% more of them, and half the time they would normally get.',
  },
];

export const difficultyById = (id: Difficulty) => DIFFICULTIES.find((d) => d.id === id)!;

/**
 * Question count and time for a test. Easy, Normal and Hard use the standard
 * length. Extreme adds 50% more questions and allows half the time those
 * questions would get at the standard pace.
 */
export function testShape(a: AssessmentConfig, d: Difficulty): { questionCount: number; durationMs: number } {
  const standardMs = a.durationMinutes * 60_000;
  if (d !== 'extreme') return { questionCount: a.questionCount, durationMs: standardMs };
  const questionCount = Math.ceil(a.questionCount * 1.5);
  const perQuestion = standardMs / a.questionCount;
  return { questionCount, durationMs: Math.round((perQuestion * questionCount) / 2) };
}
