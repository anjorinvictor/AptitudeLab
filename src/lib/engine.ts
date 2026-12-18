// Builds test sections from the question bank, rebuilds them from a saved
// attempt, and marks them.

import type { Bank, Difficulty, GroupRef, GroupTemplate, Question, QuestionGroup, QuestionStatus, SectionConfig, TestItem, Tier } from '../types';
import { verbalGroups } from '../data/verbalQuestions';
import { comprehensionGroups } from '../data/comprehensionQuestions';
import { generalGroups } from '../data/generalQuestions';
import { hardQuickTemplates, numericalGroups, numericalTemplates, quickTemplates } from '../data/numericalQuestions';
import { abstractGroups, abstractTemplates } from '../data/abstractQuestions';
import { sectionShape } from '../data/assessments';
import { figureTopic } from '../data/topicNames';
import { LETTERS } from './format';
import { createRng, newSeed, type Rng } from './rng';
import type { Seen } from './storage';
import { topicOf } from './topics';

const GROUP_BY_ID = new Map([...verbalGroups, ...comprehensionGroups, ...generalGroups, ...numericalGroups, ...abstractGroups].map((g) => [g.id, g]));
const TEMPLATE_BY_ID = new Map([...numericalTemplates, ...quickTemplates, ...hardQuickTemplates, ...abstractTemplates].map((t) => [t.id, t]));

const TIERS: Tier[] = [1, 2, 3];

/** Dragnet-style tests: which tiers a difficulty draws from, in order of preference. */
const TIER_ORDER: Record<Difficulty, Tier[]> = {
  easy: [1, 2, 3],
  normal: [2, 1, 3],
  hard: [3, 2, 1],
  extreme: [3, 2, 1],
};

/** Last-test format and mocks: the share of easy, medium and hard questions at each difficulty. */
const MIX: Record<Difficulty, [number, number, number]> = {
  easy: [0.8, 0.2, 0],
  normal: [0.4, 0.4, 0.2],
  hard: [0.1, 0.4, 0.5],
  extreme: [0, 0.3, 0.7],
};

const buildTier = (d: Difficulty): Tier => (d === 'easy' ? 1 : d === 'normal' ? 2 : 3);

/* ------------------------------ Planning ------------------------------ */

/** Picks the questions for one section of a new test. */
export function planSection(section: SectionConfig, difficulty: Difficulty, seen: Seen): GroupRef[] {
  const { questionCount } = sectionShape(section, difficulty);
  const rng = createRng(newSeed());
  if (section.topics?.length) return planPractice(rng, section.bank, section.topics, questionCount, difficulty, seen);
  switch (section.bank) {
    case 'statements':
      return planStatements(rng, questionCount, difficulty, seen);
    case 'sets':
      return planOneTier(rng, numericalTemplates, numericalGroups, questionCount, difficulty, seen);
    case 'figures':
      return planOneTier(rng, abstractTemplates, abstractGroups, questionCount, difficulty, seen);
    case 'comprehension':
      return planComprehension(rng, questionCount, difficulty, seen);
    case 'quick':
      return planQuick(rng, questionCount, difficulty);
    case 'general':
      return planGeneral(rng, questionCount, difficulty, seen);
    case 'mixed-figures':
      return planMixedFigures(rng, questionCount, difficulty);
  }
}

/** Passages with all their statements: preferred tier first, unseen before seen. */
function planStatements(rng: Rng, count: number, difficulty: Difficulty, seen: Seen): GroupRef[] {
  const tierRank = (t: Tier) => TIER_ORDER[difficulty].indexOf(t);
  const sorted = verbalGroups
    .map((g) => ({ g, rank: [tierRank(g.tier), seen.has(g.id) ? 1 : 0, rng.next()] }))
    .sort((a, b) => a.rank[0] - b.rank[0] || a.rank[1] - b.rank[1] || a.rank[2] - b.rank[2]);
  const refs: GroupRef[] = [];
  let total = 0;
  for (const { g } of sorted) {
    if (total >= count) break;
    refs.push({ kind: 'static', groupId: g.id });
    total += g.questions.length;
  }
  return refs;
}

/**
 * Groups from the difficulty's own tier, so a Hard test never falls back to
 * easier questions. Hand-written ones the candidate has not met come first.
 * The rest are generated with a new seed each time, using each template once
 * before any repeats.
 */
function planOneTier(rng: Rng, templates: GroupTemplate[], fixed: QuestionGroup[], count: number, difficulty: Difficulty, seen: Seen): GroupRef[] {
  const level = buildTier(difficulty);
  const tier = TIER_ORDER[difficulty].find((t) => templates.some((x) => x.tier === t))!;
  const refs: GroupRef[] = [];
  let total = 0;
  for (const g of rng.shuffle(fixed.filter((x) => x.tier === tier && !seen.has(x.id)))) {
    if (total >= count) break;
    refs.push({ kind: 'static', groupId: g.id });
    total += g.questions.length;
  }
  const next = bag(rng, templates.filter((x) => x.tier === tier));
  while (total < count) {
    const { ref, group } = templateRef(next(), level);
    refs.push(ref);
    total += group.questions.length;
  }
  return refs;
}

/**
 * One question per short passage, as in the last test, except for a few
 * passages that come back later in the section with a second question.
 * Passages the candidate has not met come first, then those met longest ago.
 */
function planComprehension(rng: Rng, count: number, difficulty: Difficulty, seen: Seen): GroupRef[] {
  const repeats = Math.round(count / 12);
  const want = split(count - repeats, MIX[difficulty]);
  const picked = TIERS.flatMap((tier, t) =>
    comprehensionGroups
      .filter((g) => g.tier === tier)
      .map((g) => ({
        g,
        // This passage's questions, the one seen longest ago (or never) first.
        order: g.questions.map((q, i) => ({ i, at: seenAt(seen, q.id), r: rng.next() })).sort((a, b) => a.at - b.at || a.r - b.r),
        // The same passage may also have been used in a True / False / Cannot say test.
        last: Math.max(seenAt(seen, g.id.replace(/^c-/, '')), ...g.questions.map((q) => seenAt(seen, q.id))),
        r: rng.next(),
      }))
      .sort((a, b) => a.last - b.last || a.r - b.r)
      .slice(0, want[t]),
  );
  const again = rng.sample(picked.filter((p) => p.order.length > 1), repeats);
  const all = [...picked.map((p) => ({ g: p.g, i: p.order[0].i })), ...again.map((p) => ({ g: p.g, i: p.order[1].i }))];
  return scatter(rng, all, (x) => x.g.id, 6).map(({ g, i }) => ({ kind: 'static', groupId: g.id, pick: [i], seed: newSeed() }));
}

/**
 * Short chart questions, one or two per chart. Hard tests add some from the
 * longer data sets, and multi-step questions on the same kinds of chart.
 */
function planQuick(rng: Rng, count: number, difficulty: Difficulty): GroupRef[] {
  const refs: GroupRef[] = [];
  const want = split(count, MIX[difficulty]);

  if (difficulty === 'hard' || difficulty === 'extreme') {
    const tier2 = bag(rng, numericalTemplates.filter((t) => t.tier === 2));
    const tier3 = bag(rng, numericalTemplates.filter((t) => t.tier === 3));
    for (let i = 0; i < Math.round(count * 0.15); i++) {
      const tier: Tier = difficulty === 'hard' && i % 2 === 1 ? 2 : 3;
      const { ref, group } = templateRef((tier === 2 ? tier2 : tier3)(), tier);
      const pick = rng.sample(group.questions.map((_, j) => j), 2).sort((a, b) => a - b);
      refs.push({ ...ref, pick });
      want[tier - 1] -= 2;
    }

    // Multi-step questions: about 3 in 10 at Hard and 4 in 10 at Extreme, in place of the hardest quick ones.
    const nextHard = bag(rng, hardQuickTemplates);
    for (let left = Math.round(count * (difficulty === 'hard' ? 0.3 : 0.4)); left > 0; ) {
      const n = left > 1 && rng.chance(0.5) ? 2 : 1;
      refs.push({ ...templateRef(nextHard(), 3).ref, pick: n === 2 ? [0, 1] : [0] });
      const fromHardest = Math.min(n, Math.max(0, want[2]));
      want[2] -= fromHardest;
      want[1] -= n - fromHardest;
      left -= n;
    }
  }

  const next = bag(rng, quickTemplates);
  TIERS.forEach((tier, t) => {
    let left = want[t];
    while (left > 0) {
      const both = left > 1 && rng.chance(0.5);
      refs.push({ ...templateRef(next(), tier).ref, pick: both ? [0, 1] : [0] });
      left -= both ? 2 : 1;
    }
  });
  return rng.shuffle(refs);
}

/** General knowledge: unseen questions first, with neighbours from different topics where possible. */
function planGeneral(rng: Rng, count: number, difficulty: Difficulty, seen: Seen): GroupRef[] {
  const want = split(count, MIX[difficulty]);
  const picked = TIERS.flatMap((tier, t) =>
    generalGroups
      .filter((g) => g.tier === tier)
      .map((g) => ({ g, at: seenAt(seen, g.questions[0].id), r: rng.next() }))
      .sort((a, b) => a.at - b.at || a.r - b.r)
      .slice(0, want[t]),
  );
  return scatter(rng, picked, (x) => x.g.title ?? '', 1).map(({ g }) => ({ kind: 'static', groupId: g.id, seed: newSeed() }));
}

function planMixedFigures(rng: Rng, count: number, difficulty: Difficulty): GroupRef[] {
  const want = split(count, MIX[difficulty]);
  const refs = TIERS.flatMap((tier, t) => {
    const next = bag(rng, abstractTemplates.filter((x) => x.tier === tier));
    return Array.from({ length: want[t] }, () => templateRef(next(), tier).ref);
  });
  return rng.shuffle(refs);
}

/* ------------------------------ Practice sets ------------------------------ */

/**
 * A short set on chosen topics, at the level of the test they came from.
 * Fixed questions are filtered; generated ones are built until enough match.
 * The questions are shared between the topics as evenly as the bank allows.
 */
function planPractice(rng: Rng, bank: Bank, topics: string[], count: number, difficulty: Difficulty, seen: Seen): GroupRef[] {
  const level = buildTier(difficulty);
  switch (bank) {
    case 'statements':
      return practicePassages(rng, topics, count, difficulty, seen);
    case 'comprehension':
      return practiceSingles(rng, comprehensionGroups, topics, count, difficulty, seen, 6);
    case 'general':
      return practiceSingles(rng, generalGroups, topics, count, difficulty, seen, 1);
    case 'quick': {
      const nextQuick = bag(rng, quickTemplates);
      const nextHard = bag(rng, hardQuickTemplates);
      const hardShare = difficulty === 'hard' ? 0.3 : difficulty === 'extreme' ? 0.4 : 0;
      const draw = () => (rng.chance(hardShare) ? { t: nextHard(), tier: 3 as Tier } : { t: nextQuick(), tier: drawTier(rng, MIX[difficulty]) });
      return practiceBuilt([draw], topics, count, 600);
    }
    case 'sets': {
      const tier = TIER_ORDER[difficulty].find((t) => numericalTemplates.some((x) => x.tier === t))!;
      const own = bag(rng, numericalTemplates.filter((x) => x.tier === tier));
      const any = bag(rng, numericalTemplates);
      return practiceBuilt([() => ({ t: own(), tier: level }), () => ({ t: any(), tier: level })], topics, count, 150);
    }
    case 'figures':
    case 'mixed-figures': {
      const families = abstractTemplates.filter((t) => topics.includes(figureTopic(t.id)));
      if (!families.length) return [];
      if (bank === 'figures') {
        const tier = TIER_ORDER[difficulty].find((t) => families.some((x) => x.tier === t))!;
        const own = bag(rng, families.filter((x) => x.tier === tier));
        return practiceBuilt([() => ({ t: own(), tier: level })], topics, count, 120);
      }
      const inMix = families.filter((t) => MIX[difficulty][t.tier - 1] > 0);
      const next = bag(rng, inMix.length ? inMix : families);
      return practiceBuilt([() => { const t = next(); return { t, tier: t.tier }; }], topics, count, 120);
    }
  }
}

/** How many questions each topic should get: as equal as possible, earlier topics first. */
function shares(topics: string[], count: number): Map<string, number> {
  return new Map(topics.map((t, i) => [t, Math.floor(count / topics.length) + (i < count % topics.length ? 1 : 0)]));
}

/** A tier drawn at random in the proportions of a test's mix. */
function drawTier(rng: Rng, mix: [number, number, number]): Tier {
  let r = rng.next();
  for (const t of TIERS) {
    r -= mix[t - 1];
    if (r < 0) return t;
  }
  return 3;
}

/**
 * Builds groups from templates until enough of their questions are on the
 * topics: first keeping to each topic's share, then letting any topic fill
 * what is left. Each draw is tried in turn, the preferred one first. A topic
 * only a few templates ask about is finished from those that gave a match.
 */
function practiceBuilt(draws: (() => { t: GroupTemplate; tier: Tier })[], topics: string[], count: number, budget: number): GroupRef[] {
  const left = shares(topics, count);
  const refs: GroupRef[] = [];
  const matched: { t: GroupTemplate; tier: Tier }[] = [];
  let total = 0;
  const run = (draw: () => { t: GroupTemplate; tier: Tier }, strict: boolean, builds: number) => {
    for (let b = 0; total < count && b < builds; b++) {
      const { t, tier } = draw();
      const seed = newSeed();
      let group: QuestionGroup;
      try {
        group = t.build(seed, tier);
      } catch {
        continue;
      }
      const pick: number[] = [];
      group.questions.forEach((q, i) => {
        const topic = topicOf(q, group);
        if (total + pick.length >= count || !left.has(topic) || (strict && left.get(topic)! <= 0)) return;
        left.set(topic, left.get(topic)! - 1);
        pick.push(i);
      });
      if (pick.length) {
        refs.push({ kind: 'template', templateId: t.id, seed, tier, pick });
        matched.push({ t, tier });
        total += pick.length;
      }
    }
  };
  for (const draw of draws) run(draw, true, budget);
  for (const draw of draws) run(draw, false, Math.ceil(budget / 3));
  let next = 0;
  if (matched.length) run(() => matched[next++ % matched.length], false, budget);
  return refs;
}

/**
 * Single questions from fixed passages or general knowledge: unseen first, in
 * the levels the test mixes, each topic's share first, and one question per
 * passage where possible, kept `gap` places apart.
 */
function practiceSingles(rng: Rng, groups: QuestionGroup[], topics: string[], count: number, difficulty: Difficulty, seen: Seen, gap: number): GroupRef[] {
  const mix = MIX[difficulty];
  const pool = groups
    .flatMap((g) =>
      g.questions.flatMap((q, i) => {
        const topic = topicOf(q, g);
        if (!topics.includes(topic)) return [];
        // A random key weighted by how much of the test comes from this level.
        const w = mix[g.tier - 1];
        return [{ g, i, topic, at: seenAt(seen, q.id), key: w > 0 ? rng.next() ** (1 / w) : -1 }];
      }),
    )
    .sort((a, b) => a.at - b.at || b.key - a.key);
  const left = shares(topics, count);
  const picked: typeof pool = [];
  const passages = new Set<string>();
  const take = (ok: (x: (typeof pool)[number]) => boolean) => {
    for (const x of pool) {
      if (picked.length >= count) return;
      if (picked.includes(x) || !ok(x)) continue;
      picked.push(x);
      passages.add(x.g.id);
      left.set(x.topic, left.get(x.topic)! - 1);
    }
  };
  take((x) => left.get(x.topic)! > 0 && !passages.has(x.g.id));
  take((x) => !passages.has(x.g.id));
  take(() => true);
  return scatter(rng, picked, (x) => x.g.id, gap).map(({ g, i }) => ({ kind: 'static', groupId: g.id, pick: [i], seed: newSeed() }));
}

/**
 * True / False / Cannot say: whole passages, so the answers stay mixed.
 * Unseen passages of the test's level come first, those with the most
 * statements of the weak kinds before the rest.
 */
function practicePassages(rng: Rng, topics: string[], count: number, difficulty: Difficulty, seen: Seen): GroupRef[] {
  const tierRank = (t: Tier) => TIER_ORDER[difficulty].indexOf(t);
  const ranked = verbalGroups
    .map((g) => ({ g, hits: g.questions.filter((q) => topics.includes(topicOf(q, g))).length, old: seen.has(g.id) ? 1 : 0, r: rng.next() }))
    .filter((x) => x.hits > 0)
    .sort((a, b) => a.old - b.old || tierRank(a.g.tier) - tierRank(b.g.tier) || b.hits - a.hits || a.r - b.r);
  const refs: GroupRef[] = [];
  let total = 0;
  for (const { g } of ranked) {
    if (total >= count) break;
    refs.push({ kind: 'static', groupId: g.id });
    total += g.questions.length;
  }
  return refs;
}

/** Splits a count by shares so that the parts add up exactly. */
function split(count: number, shares: [number, number, number]): [number, number, number] {
  const parts = shares.map((s) => Math.floor(count * s)) as [number, number, number];
  const order = shares.map((s, i) => ({ i, rest: count * s - parts[i] })).sort((a, b) => b.rest - a.rest);
  for (let k = 0; parts[0] + parts[1] + parts[2] < count; k++) parts[order[k % 3].i]++;
  return parts;
}

/** -1 for something never seen; otherwise higher means more recent. */
const seenAt = (seen: Seen, id: string) => seen.get(id) ?? -1;

/** Draws items in random order, using every one before any repeats. */
function bag<T>(rng: Rng, items: T[]): () => T {
  let left: T[] = [];
  return () => {
    if (left.length === 0) left = rng.shuffle(items);
    return left.pop()!;
  };
}

/** Shuffles, keeping items with the same key more than `gap` places apart where possible. */
function scatter<T>(rng: Rng, items: T[], key: (item: T) => string, gap: number): T[] {
  let best = items;
  let fewest = Infinity;
  for (let tries = 0; tries < 60 && fewest > 0; tries++) {
    const order = rng.shuffle(items);
    let clashes = 0;
    order.forEach((x, i) => {
      for (let j = Math.max(0, i - gap); j < i; j++) if (key(order[j]) === key(x)) clashes++;
    });
    if (clashes < fewest) [best, fewest] = [order, clashes];
  }
  return best;
}

/** A template reference whose seed is known to build; retries in the rare case it does not. */
function templateRef(t: GroupTemplate, tier: Tier): { ref: Extract<GroupRef, { kind: 'template' }>; group: QuestionGroup } {
  for (let tries = 0; tries < 8; tries++) {
    const seed = newSeed();
    try {
      return { group: t.build(seed, tier), ref: { kind: 'template', templateId: t.id, seed, tier } };
    } catch (e) {
      console.warn(`Template ${t.id} failed for seed ${seed}`, e);
    }
  }
  throw new Error(`Template ${t.id} could not build a question.`);
}

/* ------------------------------ Rebuilding ------------------------------ */

function buildGroup(ref: GroupRef): QuestionGroup | null {
  if (ref.kind === 'static') return GROUP_BY_ID.get(ref.groupId) ?? null;
  const t = TEMPLATE_BY_ID.get(ref.templateId);
  if (!t) return null;
  try {
    return t.build(ref.seed, ref.tier);
  } catch (e) {
    console.warn(`Could not rebuild ${ref.templateId} (seed ${ref.seed})`, e);
    return null;
  }
}

/** Puts the options in a new order and gives them fresh letters. */
function shuffleOptions(q: Question, seed: number): Question {
  const order = createRng(seed).shuffle(q.options);
  const letter = new Map(order.map((o, i) => [o.id, LETTERS[i]]));
  return {
    ...q,
    options: order.map((o) => ({ ...o, id: letter.get(o.id)! })),
    answer: letter.get(q.answer)!,
    wrongAnswerNotes: q.wrongAnswerNotes && Object.fromEntries(Object.entries(q.wrongAnswerNotes).map(([id, note]) => [letter.get(id), note])),
  };
}

/** Rebuilds the questions of a section from its saved group references. */
export function resolveItems(section: SectionConfig, difficulty: Difficulty, refs: GroupRef[]): TestItem[] {
  const { questionCount } = sectionShape(section, difficulty);
  const items: TestItem[] = [];
  for (const ref of refs) {
    const group = buildGroup(ref);
    if (!group) continue;
    const questions = ref.pick ? ref.pick.flatMap((i) => group.questions[i] ?? []) : group.questions;
    for (const q of questions) {
      if (items.length >= questionCount) break;
      const question = ref.kind === 'static' && ref.seed !== undefined ? shuffleOptions(q, ref.seed) : q;
      items.push({ number: items.length + 1, question, group });
    }
  }
  return items;
}

/** Ids to remember as seen: the whole passage for statements, single questions otherwise. */
export const seenIds = (refs: GroupRef[]) =>
  refs.flatMap((r) => {
    if (r.kind !== 'static') return [];
    if (!r.pick && r.seed === undefined) return [r.groupId];
    const group = GROUP_BY_ID.get(r.groupId);
    return (r.pick ?? [0]).flatMap((i) => group?.questions[i]?.id ?? []);
  });

/* ------------------------------ Marking ------------------------------ */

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
  for (const { question } of items) {
    const given = answers[question.id];
    statusById[question.id] = given === undefined ? 'unanswered' : given === question.answer ? 'correct' : 'incorrect';
  }
  return summarise(statusById, items.map((i) => statusById[i.question.id]));
}

/** Adds up the sections of a mock test. */
export function addScores(parts: ScoreSummary[]): ScoreSummary {
  return summarise(Object.assign({}, ...parts.map((p) => p.statusById)), parts.flatMap((p) => Object.values(p.statusById)));
}

function summarise(statusById: Record<string, QuestionStatus>, all: QuestionStatus[]): ScoreSummary {
  const count = (s: QuestionStatus) => all.filter((x) => x === s).length;
  const correct = count('correct');
  return {
    total: all.length,
    correct,
    incorrect: count('incorrect'),
    unanswered: count('unanswered'),
    percentage: all.length === 0 ? 0 : (correct / all.length) * 100,
    statusById,
  };
}
