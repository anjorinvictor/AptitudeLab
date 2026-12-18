// Shared types for the question bank, the assessment engine and the screens.

export type Category = 'verbal' | 'numerical' | 'abstract' | 'general';

export type Difficulty = 'easy' | 'normal' | 'hard' | 'extreme';

/** Content tier: 1 easy, 2 normal, 3 hard. Extreme tests draw from tier 3. */
export type Tier = 1 | 2 | 3;

/** Option letters. Statements to judge use T / F / C (True, False, Cannot say). */
export type OptionId = string;

/** Where a question came from. Every question carries one. */
export interface Provenance {
  /** original: written for AptitudeLab. generated: built from a template at runtime. source: taken from a document you have permission to use. */
  kind: 'original' | 'generated' | 'source';
  /** Free text, e.g. "Modelled on the Dragnet study pack, verbal test format". */
  note?: string;
  /** Page in the source document, when kind is 'source'. */
  sourcePage?: number;
}

/* ---------- Abstract figures ---------- */

export type Fill = 'none' | 'solid' | 'grey' | 'hatched' | 'white';

export type ShapeKind =
  | 'circle'
  | 'square'
  | 'triangle'
  | 'diamond'
  | 'polygon'
  | 'star'
  | 'cross'
  | 'arrow'
  | 'quadrant';

export interface AreaShape {
  kind: ShapeKind;
  /** Centre, in a 100 x 100 box. */
  x: number;
  y: number;
  /** Radius-like size, in the same units. */
  size: number;
  fill: Fill;
  /** Degrees, clockwise. 0 means "pointing up" for arrows and triangles. */
  rotate?: number;
  /** Number of sides for 'polygon'. */
  sides?: number;
}

export interface LineShape {
  kind: 'line';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width?: number;
}

export type Shape = AreaShape | LineShape;

/** A figure drawn from shapes (crisp at any size), or a picture kept in /public. */
export type Figure =
  | { type: 'shapes'; shapes: Shape[]; frame?: 'box' | 'none' }
  | { type: 'image'; src: string; alt: string };

/* ---------- Numerical exhibits ---------- */

export interface Series {
  name: string;
  values: number[];
}

export type Exhibit =
  | {
      type: 'table';
      title: string;
      columns: string[];
      rows: (string | number)[][];
      note?: string;
    }
  | {
      type: 'bar';
      title: string;
      /** Axis label, e.g. "Units sold (thousands)". */
      unit: string;
      categories: string[];
      series: Series[];
      note?: string;
      /** Horizontal bars, for long category names. */
      horizontal?: boolean;
      /** Suffix printed after each value label, e.g. "%". */
      valueSuffix?: string;
    }
  | {
      type: 'line';
      title: string;
      unit: string;
      categories: string[];
      series: Series[];
      note?: string;
      valueSuffix?: string;
    }
  | {
      type: 'pie';
      title: string;
      /** Slices in percent; should add up to 100. */
      slices: { label: string; value: number }[];
      note?: string;
    }
  | { type: 'image'; title: string; src: string; alt: string };

/* ---------- Questions ---------- */

export interface Option {
  id: OptionId;
  /** Text shown for the option. For figure options this is used as the accessible name. */
  label: string;
  figure?: Figure;
}

export interface Question {
  id: string;
  category: Category;
  /** The question, or the statement to judge for verbal reasoning. */
  prompt: string;
  /** Verbal: the prompt is a statement to judge True, False or Cannot say. */
  statement?: boolean;
  options: Option[];
  answer: OptionId;
  /** One or two sentences: why the correct answer is correct. */
  explanation: string;
  /** Worked solution, one step per entry. */
  solution: string[];
  /** Verbal: the sentence from the passage the answer rests on. */
  evidence?: string;
  /** Numerical: the formula used. */
  formula?: string;
  /** Abstract: the sequence to complete. A null entry is the question mark. */
  sequence?: (Figure | null)[];
  /** Why a particular wrong option is wrong. Keyed by option id. */
  wrongAnswerNotes?: Partial<Record<OptionId, string>>;
  /** The skill it tests, e.g. "Percentage change". Where it is not set, lib/topics works it out. */
  topic?: string;
  provenance: Provenance;
}

/** Questions that share one stimulus: a passage, a data set, or nothing (abstract). */
export interface QuestionGroup {
  id: string;
  category: Category;
  /** How hard the group is. Used to build Easy, Normal and Hard tests. */
  tier: Tier;
  title?: string;
  /** Verbal reasoning passage, one string per paragraph. */
  passage?: string[];
  /** Numerical reasoning tables and charts. */
  exhibits?: Exhibit[];
  questions: Question[];
  provenance: Provenance;
}

/**
 * A template that builds a fresh group from a seed. The same seed always
 * builds the same group, so a page refresh can rebuild a test exactly.
 */
export interface GroupTemplate {
  id: string;
  category: Category;
  tier: Tier;
  /** Builds the group. `tier` is the difficulty the group is being built for. */
  build: (seed: number, tier: Tier) => QuestionGroup;
}

/* ---------- Tests and attempts ---------- */

/** The three kinds of practice: Dragnet past-question style, the format of the last test, and full mocks. */
export type Track = 'dragnet' | 'last' | 'mock';

export type TestId =
  | 'verbal'
  | 'numerical'
  | 'abstract'
  | 'last-verbal'
  | 'last-numerical'
  | 'last-general'
  | 'mock-abstract'
  | 'mock-general';

/**
 * Which part of the question bank a section draws from.
 * statements: passages with True / False / Cannot say. sets: data sets with four questions each.
 * figures: abstract sequences of one difficulty. comprehension: one question per short passage.
 * quick: short chart questions. general: general knowledge. mixed-figures: abstract, easy and hard together.
 */
export type Bank = 'statements' | 'sets' | 'figures' | 'comprehension' | 'quick' | 'general' | 'mixed-figures';

/** One timed part of a test. Single-subject tests have one; mocks have three. */
export interface SectionConfig {
  category: Category;
  bank: Bank;
  title: string;
  /** Standard length. Extreme is derived from these. */
  durationMinutes: number;
  questionCount: number;
  /** Short description of the questions, e.g. "Short passages, four options". */
  format: string;
  /** Practice sets: only questions on these topics. */
  topics?: string[];
  /** Practice sets: the count and time are used as they are, at every difficulty. */
  exact?: boolean;
}

export interface TestConfig {
  id: TestId;
  track: Track;
  title: string;
  description: string;
  sections: SectionConfig[];
  /** Difficulties offered, in order. */
  levels: Difficulty[];
}

/**
 * How to rebuild one group of a test: a fixed group by id, or a template plus
 * seed. `pick` limits it to some of the group's questions (by position).
 * On a fixed group, `seed` shuffles the answer options.
 */
export type GroupRef =
  | { kind: 'static'; groupId: string; pick?: number[]; seed?: number }
  | { kind: 'template'; templateId: string; seed: number; tier: Tier; pick?: number[] };

/** Progress through one section. Times are epoch milliseconds and are 0 until the section starts. */
export interface SectionAttempt {
  groupRefs: GroupRef[];
  /** The timer is always derived from these, never counted down in state. */
  startedAt: number;
  endsAt: number;
  answers: Record<string, OptionId>;
  flagged: string[];
  currentIndex: number;
  submittedAt?: number;
  autoSubmitted?: boolean;
  /** Milliseconds spent on each question, by position. Missing on attempts started before timing was added. */
  spent?: number[];
  /** When the question on screen was opened. */
  openedAt?: number;
}

/** A short set on a candidate's weak topics, taken from one section of the test they just sat. */
export interface Practice {
  section: number;
  topics: string[];
}

export interface Attempt {
  id: string;
  testId: TestId;
  difficulty: Difficulty;
  candidate: string;
  sections: SectionAttempt[];
  /** Index of the section being answered. */
  current: number;
  status: 'in-progress' | 'submitted';
  practice?: Practice;
  /** Set once the result is in the score history, so clearing the history is never undone by a refresh. */
  recorded?: boolean;
}

/** A question placed in a test, with the group it belongs to. */
export interface TestItem {
  number: number;
  question: Question;
  group: QuestionGroup;
}

export type QuestionStatus = 'correct' | 'incorrect' | 'unanswered';
