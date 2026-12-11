// Builds tests from the question bank, rebuilds them from a saved attempt,
// and marks them.

import type { Attempt, Category, Difficulty, GroupRef, GroupTemplate, QuestionGroup, QuestionStatus, TestItem, Tier } from '../types';
import { verbalGroups } from '../data/verbalQuestions';
import { numericalGroups, numericalTemplates } from '../data/numericalQuestions';
import { abstractGroups, abstractTemplates } from '../data/abstractQuestions';
import { assessmentById, testShape } from '../data/assessments';
import { createRng, newSeed } from './rng';

const STATIC: Record<Category, QuestionGroup[]> = {
  verbal: verbalGroups,
  numerical: numericalGroups,
  abstract: abstractGroups,
};

const TEMPLATES: Record<Category, GroupTemplate[]> = {
  verbal: [],
  numerical: numericalTemplates,
  abstract: abstractTemplates,
};

/** Which tiers a difficulty draws from, in order of preference. */
const TIER_ORDER: Record<Difficulty, Tier[]> = {
  easy: [1, 2, 3],
  normal: [2, 1, 3],
  hard: [3, 2, 1],
  extreme: [3, 2, 1],
};

export const buildTier = (d: Difficulty): Tier => (d === 'easy' ? 1 : d === 'normal' ? 2 : 3);

/** True when a category has any questions at all. */
export function hasQuestions(category: Category): boolean {
  return STATIC[category].length > 0 || TEMPLATES[category].length > 0;
}

function buildGroup(ref: GroupRef, category: Category): QuestionGroup | null {
  if (ref.kind === 'static') return STATIC[category].find((g) => g.id === ref.groupId) ?? null;
  const t = TEMPLATES[category].find((x) => x.id === ref.templateId);
  if (!t) return null;
  try {
    return t.build(ref.seed, ref.tier);
  } catch (e) {
    console.warn(`Could not rebuild ${ref.templateId} (seed ${ref.seed})`, e);
    return null;
  }
}

/**
 * Picks groups for a new test. Fixed groups the candidate has not seen come
 * first, then seen ones; templates are used once each before any repeats
 * (with a new seed, so the numbers still differ).
 */
export function planTest(category: Category, difficulty: Difficulty, seenGroupIds: ReadonlySet<string>): GroupRef[] {
  const { questionCount } = testShape(assessmentById(category), difficulty);
  const rng = createRng(newSeed());
  const tierRank = (t: Tier) => TIER_ORDER[difficulty].indexOf(t);
  const level = buildTier(difficulty);

  const refs: GroupRef[] = [];
  let total = 0;

  // Fixed groups (verbal passages): preferred tier first, unseen before seen.
  const statics = STATIC[category]
    .map((g) => ({ g, rank: [tierRank(g.tier), seenGroupIds.has(g.id) ? 1 : 0, rng.next()] }))
    .sort((a, b) => a.rank[0] - b.rank[0] || a.rank[1] - b.rank[1] || a.rank[2] - b.rank[2]);
  const templates = TEMPLATES[category];

  if (templates.length === 0) {
    for (const { g } of statics) {
      if (total >= questionCount) break;
      refs.push({ kind: 'static', groupId: g.id });
      total += g.questions.length;
    }
    return refs;
  }

  // Generated groups: keep drawing from the difficulty's own tier, with a new
  // seed each time, so a Hard test never falls back to easier questions.
  const tier = TIER_ORDER[difficulty].find((t) => templates.some((x) => x.tier === t))!;
  const pool = templates.filter((x) => x.tier === tier);
  let bag: GroupTemplate[] = [];
  let guard = 0;
  while (total < questionCount && guard++ < 200) {
    if (bag.length === 0) bag = rng.shuffle(pool);
    const t = bag.pop()!;
    const ref = templateRef(t, level);
    const built = t.build(ref.seed, level);
    refs.push(ref);
    total += built.questions.length;
  }
  return refs;
}

/** A template reference whose seed is known to build; retries in the rare case it does not. */
function templateRef(t: GroupTemplate, level: Tier): Extract<GroupRef, { kind: 'template' }> {
  for (let tries = 0; tries < 8; tries++) {
    const seed = newSeed();
    try {
      t.build(seed, level);
      return { kind: 'template', templateId: t.id, seed, tier: level };
    } catch (e) {
      console.warn(`Template ${t.id} failed for seed ${seed}`, e);
    }
  }
  throw new Error(`Template ${t.id} could not build a question.`);
}

/** Rebuilds the questions of an attempt from its saved group references. */
export function resolveItems(attempt: Pick<Attempt, 'assessmentId' | 'difficulty' | 'groupRefs'>): TestItem[] {
  const { questionCount } = testShape(assessmentById(attempt.assessmentId), attempt.difficulty);
  const items: TestItem[] = [];
  for (const ref of attempt.groupRefs) {
    const group = buildGroup(ref, attempt.assessmentId);
    if (!group) continue;
    for (const question of group.questions) {
      if (items.length >= questionCount) break;
      items.push({ number: items.length + 1, question, group });
    }
  }
  return items;
}

export interface ScoreSummary {
  total: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  percentage: number;
  statusById: Record<string, QuestionStatus>;
}

/** One mark per correct answer; nothing deducted for wrong or blank answers. */
export function score(items: TestItem[], answers: Record<string, string>): ScoreSummary {
  const statusById: Record<string, QuestionStatus> = {};
  let correct = 0;
  let incorrect = 0;
  let unanswered = 0;
  for (const { question } of items) {
    const given = answers[question.id];
    if (given === undefined) {
      unanswered++;
      statusById[question.id] = 'unanswered';
    } else if (given === question.answer) {
      correct++;
      statusById[question.id] = 'correct';
    } else {
      incorrect++;
      statusById[question.id] = 'incorrect';
    }
  }
  const total = items.length;
  return { total, correct, incorrect, unanswered, percentage: total === 0 ? 0 : (correct / total) * 100, statusById };
}

/** Ids of fixed groups used by an attempt, for the "seen" list. */
export const staticGroupIds = (refs: GroupRef[]) => refs.flatMap((r) => (r.kind === 'static' ? [r.groupId] : []));
