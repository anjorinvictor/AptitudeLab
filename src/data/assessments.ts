// The tests on the site and the difficulty levels. Change durations and
// question counts here; everything else adapts.

import type { Attempt, Difficulty, SectionConfig, TestConfig, TestId, Track } from '../types';

export interface TrackConfig {
  id: Track;
  title: string;
  description: string;
  /** Heading of the next step. */
  choose: string;
}

/** The first choice a candidate makes, after entering their name. */
export const TRACKS: TrackConfig[] = [
  {
    id: 'dragnet',
    title: 'Dragnet past-question style',
    description: 'Verbal with True, False or Cannot say, numerical data sets, and abstract figures.',
    choose: 'Choose a subject',
  },
  {
    id: 'last',
    title: 'Last test format',
    description: 'Short passages with four options, quick chart questions, and general knowledge.',
    choose: 'Choose a subject',
  },
  {
    id: 'mock',
    title: 'Full mock test',
    description: 'Three sections in one sitting. Each has its own timer, and the next one opens by itself.',
    choose: 'Choose your mock test',
  },
];

export const trackById = (id: Track) => TRACKS.find((t) => t.id === id)!;

const ALL_LEVELS: Difficulty[] = ['easy', 'normal', 'hard', 'extreme'];
const MOCK_LEVELS: Difficulty[] = ['normal', 'hard', 'extreme'];

// Sections in the format of the last test. The mocks reuse them.
const comprehension: SectionConfig = {
  category: 'verbal',
  bank: 'comprehension',
  title: 'Verbal Reasoning',
  durationMinutes: 20,
  questionCount: 30,
  format: 'Short passages, four options',
};
const quickCharts: SectionConfig = {
  category: 'numerical',
  bank: 'quick',
  title: 'Numerical Reasoning',
  durationMinutes: 20,
  questionCount: 30,
  format: 'Pie, bar and line charts, five options',
};
const generalKnowledge: SectionConfig = {
  category: 'general',
  bank: 'general',
  title: 'General Knowledge',
  durationMinutes: 15,
  questionCount: 20,
  format: 'Nigeria, the world and science, four options',
};
const mixedFigures: SectionConfig = {
  category: 'abstract',
  bank: 'mixed-figures',
  title: 'Abstract Reasoning',
  durationMinutes: 15,
  questionCount: 20,
  format: 'Figure sequences, five options',
};

export const TESTS: TestConfig[] = [
  {
    id: 'verbal',
    track: 'dragnet',
    title: 'Verbal Reasoning',
    description: 'Read a passage, then judge each statement as True, False or Cannot say.',
    sections: [
      {
        category: 'verbal',
        bank: 'statements',
        title: 'Verbal Reasoning',
        durationMinutes: 20,
        questionCount: 20,
        format: 'Passages with True, False or Cannot say statements',
      },
    ],
    levels: ALL_LEVELS,
  },
  {
    id: 'numerical',
    track: 'dragnet',
    title: 'Numerical Reasoning',
    description: 'Work out answers from tables and charts, with several questions on each set of data.',
    sections: [
      {
        category: 'numerical',
        bank: 'sets',
        title: 'Numerical Reasoning',
        durationMinutes: 20,
        questionCount: 20,
        format: 'Tables and charts with multiple-choice answers',
      },
    ],
    levels: ALL_LEVELS,
  },
  {
    id: 'abstract',
    track: 'dragnet',
    title: 'Abstract Reasoning',
    description: 'Find the rules behind a sequence of figures and choose the one that is missing.',
    sections: [
      {
        category: 'abstract',
        bank: 'figures',
        title: 'Abstract Reasoning',
        durationMinutes: 10,
        questionCount: 12,
        format: 'Figure sequences with picture answers',
      },
    ],
    levels: ALL_LEVELS,
  },
  {
    id: 'last-verbal',
    track: 'last',
    title: 'Verbal Reasoning',
    description: 'A short passage and an ordinary question with four options. Nearly every question has a new passage.',
    sections: [comprehension],
    levels: ALL_LEVELS,
  },
  {
    id: 'last-numerical',
    track: 'last',
    title: 'Numerical Reasoning',
    description: 'Quick questions on pie charts, bar charts and line graphs, with five options and a calculator.',
    sections: [quickCharts],
    levels: ALL_LEVELS,
  },
  {
    id: 'last-general',
    track: 'last',
    title: 'General Knowledge',
    description: 'Nigeria, Africa, the world and basic science, with four options.',
    sections: [generalKnowledge],
    levels: ALL_LEVELS,
  },
  {
    id: 'mock-abstract',
    track: 'mock',
    title: 'Verbal, Numerical and Abstract',
    description: 'The three sections named in the test invitation.',
    sections: [comprehension, quickCharts, mixedFigures],
    levels: MOCK_LEVELS,
  },
  {
    id: 'mock-general',
    track: 'mock',
    title: 'Verbal, Numerical and General Knowledge',
    description: 'The three sections that came up in the last test.',
    sections: [comprehension, quickCharts, generalKnowledge],
    levels: MOCK_LEVELS,
  },
];

export const testById = (id: TestId) => TESTS.find((t) => t.id === id)!;
export const testsIn = (track: Track) => TESTS.filter((t) => t.track === track);

export const LEVEL_LABEL: Record<Difficulty, string> = { easy: 'Easy', normal: 'Normal', hard: 'Hard', extreme: 'Extreme' };

const DRAGNET_SUMMARY: Record<Difficulty, string> = {
  easy: 'Shorter passages, one-step calculations and simpler patterns. A good place to start.',
  normal: 'Pitched at the level of the past questions. Percentages, shares and patterns with several rules.',
  hard: 'Subtle wording, multi-step calculations, closer answer options and split figures.',
  extreme: 'Hard questions, 50% more of them, and half the time they would normally get.',
};
const LAST_SUMMARY: Record<Difficulty, string> = {
  easy: 'Mostly easy questions at the real pace. A good place to start.',
  normal: 'Easy and hard questions mixed together, like the last test.',
  hard: 'Mostly hard questions: longer working and closer answer options.',
  extreme: 'The hardest mix, 50% more questions, and half the time they would normally get.',
};
export const levelSummary = (t: TestConfig, d: Difficulty) => (t.track === 'dragnet' ? DRAGNET_SUMMARY : LAST_SUMMARY)[d];

/**
 * Question count and time for a section. Easy, Normal and Hard use the
 * standard length. Extreme adds 50% more questions and allows half the time
 * those questions would get at the standard pace.
 */
export function sectionShape(s: SectionConfig, d: Difficulty): { questionCount: number; durationMs: number } {
  const standardMs = Math.round(s.durationMinutes * 60_000);
  if (d !== 'extreme' || s.exact) return { questionCount: s.questionCount, durationMs: standardMs };
  const questionCount = Math.ceil(s.questionCount * 1.5);
  const perQuestion = standardMs / s.questionCount;
  return { questionCount, durationMs: Math.round((perQuestion * questionCount) / 2) };
}

/** Questions in a practice set on weak topics. */
export const PRACTICE_QUESTIONS = 10;

/**
 * The test an attempt is sitting: one of the tests above, or a practice set
 * on weak topics from one of its sections, at that section's pace.
 */
export function testFor(a: Pick<Attempt, 'testId' | 'difficulty' | 'practice'>): TestConfig {
  const test = testById(a.testId);
  if (!a.practice) return test;
  const from = test.sections[a.practice.section] ?? test.sections[0];
  const shape = sectionShape(from, a.difficulty);
  const msEach = shape.durationMs / shape.questionCount;
  return {
    ...test,
    title: `${from.title} practice`,
    sections: [{ ...from, questionCount: PRACTICE_QUESTIONS, durationMinutes: (msEach * PRACTICE_QUESTIONS) / 60_000, topics: a.practice.topics, exact: true }],
  };
}

/** The same, added up over every section of a test. */
export function testShape(t: TestConfig, d: Difficulty) {
  const shapes = t.sections.map((s) => sectionShape(s, d));
  return {
    questionCount: shapes.reduce((n, s) => n + s.questionCount, 0),
    durationMs: shapes.reduce((n, s) => n + s.durationMs, 0),
  };
}
