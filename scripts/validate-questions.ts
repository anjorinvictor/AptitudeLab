// Checks the whole question bank. Run with: npm run validate
//
// Fixed questions: unique ids and wording, valid options, an answer that
// exists, an explanation, and evidence that is really in the passage.
// Templates: each one is built with many seeds at every level; every
// generated question gets the same checks and must rebuild identically.
// Tests: every test is built at every level it offers.
// Practice: every topic found in those tests can fill a practice set of its own.
// Timing: time is added to the right question and never passes the deadline.
// Letters: no letter may be the right answer much more or less often than the others.

import { verbalGroups } from '../src/data/verbalQuestions';
import { comprehensionGroups } from '../src/data/comprehensionQuestions';
import { generalGroups } from '../src/data/generalQuestions';
import { hardQuickTemplates, numericalGroups, numericalTemplates, quickTemplates } from '../src/data/numericalQuestions';
import { abstractGroups, abstractTemplates } from '../src/data/abstractQuestions';
import { PRACTICE_QUESTIONS, TESTS, sectionShape, testFor } from '../src/data/assessments';
import { catchUp, finishSection, moveTo, newAttempt } from '../src/lib/attempt';
import { planSection, resolveItems, seenIds } from '../src/lib/engine';
import { historyEntry, rankHistory, timeReview, topicResults } from '../src/lib/results';
import { score } from '../src/lib/engine';
import { topicOf } from '../src/lib/topics';
import type { Question, QuestionGroup, Tier } from '../src/types';

const SEEDS = Number(process.env.SEEDS ?? 300);
const TIERS: Tier[] = [1, 2, 3];
const errors: string[] = [];
const fail = (msg: string) => errors.push(msg);
const plain = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

function checkQuestion(q: Question) {
  if (!q.prompt.trim()) fail(`${q.id}: empty prompt`);
  if (q.options.length < 2) fail(`${q.id}: fewer than two options`);
  const optIds = q.options.map((o) => o.id);
  if (new Set(optIds).size !== optIds.length) fail(`${q.id}: duplicate option ids`);
  const labels = q.options.map((o) => (o.figure ? JSON.stringify(o.figure) : plain(o.label) || o.label));
  if (new Set(labels).size !== labels.length) fail(`${q.id}: two options look the same (${q.options.map((o) => o.label).join(' | ')})`);
  if (!optIds.includes(q.answer)) fail(`${q.id}: answer ${q.answer} is not an option`);
  if (!q.explanation.trim()) fail(`${q.id}: missing explanation`);
  if (!q.solution.length && q.category !== 'general') fail(`${q.id}: missing solution steps`);
  if (q.category === 'verbal' && !q.evidence) fail(`${q.id}: verbal question without evidence`);
  if (q.category === 'abstract' && !q.sequence?.some((f) => f === null)) fail(`${q.id}: abstract question without a gap`);
  const text = [q.prompt, q.explanation, ...q.solution, ...q.options.map((o) => o.label)].join(' ');
  if (/NaN|undefined|Infinity/.test(text)) fail(`${q.id}: text contains NaN/undefined/Infinity`);
}

function checkGroup(g: QuestionGroup) {
  if (!g.questions.length) fail(`${g.id}: no questions`);
  if (g.category === 'verbal' && !g.passage?.length) fail(`${g.id}: verbal group without a passage`);
  if (g.category === 'numerical' && !g.exhibits?.length) fail(`${g.id}: numerical group without exhibits`);
  g.questions.forEach(checkQuestion);
}

/**
 * Counts how often each letter is the right answer, next to how often it
 * would be if every option were equally likely. True / False / Cannot say
 * has a fixed order, so it is not counted.
 */
class Letters {
  private right = new Map<string, number>();
  private even = new Map<string, number>();
  add(q: Question) {
    this.right.set(q.answer, (this.right.get(q.answer) ?? 0) + 1);
    for (const o of q.options) this.even.set(o.id, (this.even.get(o.id) ?? 0) + 1 / q.options.length);
  }
  check(where: string, low: number, high: number) {
    for (const [letter, even] of this.even) {
      const right = this.right.get(letter) ?? 0;
      const share = right / even;
      // Small samples wander, so the gap must also be too wide to be chance.
      const chance = 4 * Math.sqrt(even);
      if (even >= 20 && (share < low || share > high) && Math.abs(right - even) > chance) fail(`${where}: ${letter} is right ${share.toFixed(2)} times as often as it should be`);
    }
  }
}

/* ------------------------------ Fixed questions ------------------------------ */

const ids = new Set<string>();
const groupIds = new Set<string>();
for (const g of [...verbalGroups, ...comprehensionGroups, ...generalGroups, ...numericalGroups, ...abstractGroups]) {
  if (groupIds.has(g.id)) fail(`duplicate group id ${g.id}${g.category === 'general' ? ` (${g.questions[0].prompt})` : ''}`);
  groupIds.add(g.id);
  checkGroup(g);
  for (const q of g.questions) {
    if (ids.has(q.id)) fail(`duplicate question id ${q.id}`);
    ids.add(q.id);
    // The older True / False / Cannot say items quote the passage with words left out, so only the new ones are checked.
    const passage = q.statement ? undefined : g.passage?.join('\n');
    if (passage && q.evidence && !passage.includes(q.evidence)) fail(`${q.id}: evidence is not in the passage ("${q.evidence}")`);
  }
}

const reading = comprehensionGroups.flatMap((g) => g.questions);
const general = generalGroups.flatMap((g) => g.questions);
for (const q of [...reading, ...general]) if (q.options.length !== 4) fail(`${q.id}: ${q.options.length} options instead of 4`);
for (const [name, list] of [['reading', reading], ['general', general]] as const) {
  const prompts = new Map<string, string>();
  for (const q of list) {
    // Two passages may ask "What is the main point of the passage?", but a fact is asked once.
    const key = name === 'general' ? plain(q.prompt) : `${q.id.replace(/-\d+$/, '')} ${plain(q.prompt)}`;
    if (prompts.has(key)) fail(`${q.id}: same question as ${prompts.get(key)} (${q.prompt})`);
    prompts.set(key, q.id);
  }
}

/** How often the right answer is also the longest one. Close to 1 in 4 is ideal. */
const longest = (list: Question[]) => {
  const hits = list.filter((q) => {
    const right = q.options.find((o) => o.id === q.answer)!.label.length;
    return q.options.every((o) => o.id === q.answer || o.label.length < right);
  });
  return `${Math.round((hits.length / list.length) * 100)}%`;
};
if (process.env.LONGEST) {
  for (const q of reading) {
    const right = q.options.find((o) => o.id === q.answer)!.label.length;
    const next = Math.max(...q.options.filter((o) => o.id !== q.answer).map((o) => o.label.length));
    if (right > next * Number(process.env.LONGEST)) console.log(`${q.id}  ${right} v ${next}`);
  }
}

/* ------------------------------ Templates ------------------------------ */

const templateIds = new Set<string>();
let generated = 0;
for (const t of [...numericalTemplates, ...quickTemplates, ...hardQuickTemplates, ...abstractTemplates]) {
  if (templateIds.has(t.id)) fail(`duplicate template id ${t.id}`);
  templateIds.add(t.id);
  const quick = quickTemplates.includes(t) || hardQuickTemplates.includes(t);
  let failures = 0;
  // Data sets ask their questions in a fixed order, so each one can be followed on its own.
  const letters = new Map<number, Letters>();
  for (const level of TIERS) {
    for (let seed = 1; seed <= SEEDS && failures < 5; seed++) {
      const before = errors.length;
      try {
        const g = t.build(seed * 7919 + level, level);
        checkGroup(g);
        generated += g.questions.length;
        g.questions.forEach((q, i) => {
          const at = quick ? 0 : i;
          if (!letters.has(at)) letters.set(at, new Letters());
          letters.get(at)!.add(q);
        });
        if (quick && g.questions.length !== 2) fail(`${t.id}: ${g.questions.length} questions instead of 2`);
        if (quick && g.questions[0].prompt === g.questions[1].prompt) fail(`${t.id}: the same question twice`);
        if (quick && g.questions.some((q) => q.options.length !== 5)) fail(`${t.id}: not five options`);
        if (JSON.stringify(t.build(seed * 7919 + level, level)) !== JSON.stringify(g)) fail(`${t.id}: seed ${seed} is not deterministic`);
      } catch (e) {
        fail(`${t.id} (tier ${level}, seed ${seed}): ${(e as Error).message}`);
      }
      if (errors.length > before) failures++;
    }
  }
  letters.forEach((l, i) => l.check(`${t.id} question ${i + 1}`, 0.2, 2.6));
}

/* ------------------------------ Whole tests ------------------------------ */

let practised = 0;
for (const t of TESTS) {
  for (const d of t.levels) {
    const letters = new Map(t.sections.map((s) => [s.bank, new Letters()]));
    // Each round remembers what the last ones showed, like someone practising several times.
    const seen = new Map<string, number>();
    const topics = t.sections.map(() => new Set<string>());
    for (let round = 0; round < 20; round++) {
      for (const [si, s] of t.sections.entries()) {
        const where = `${t.id}/${d}/${s.bank}`;
        const refs = planSection(s, d, seen);
        const items = resolveItems(s, d, refs);
        const want = sectionShape(s, d).questionCount;
        if (items.length !== want) fail(`${where}: built ${items.length} questions, expected ${want}`);
        const qids = items.map((it) => it.question.id);
        if (new Set(qids).size !== qids.length) fail(`${where}: the same question twice in one test`);
        items.forEach((it) => checkQuestion(it.question));
        items.forEach((it) => topics[si].add(topicOf(it.question, it.group)));
        if (s.bank !== 'statements') items.forEach((it) => letters.get(s.bank)!.add(it.question));
        if (JSON.stringify(resolveItems(s, d, refs)) !== JSON.stringify(items)) fail(`${where}: a refresh would change the questions`);
        for (const id of seenIds(refs)) seen.set(id, seen.size);
      }
    }
    letters.forEach((l, bank) => l.check(`${t.id}/${d}/${bank}`, 0.65, 1.5));

    topics.forEach((set, section) => {
      const all = [...set];
      for (const chosen of [...all.map((x) => [x]), all.slice(0, 3)]) {
        const where = `practice ${t.id}/${d}/${chosen.join(' + ')}`;
        const s = testFor({ testId: t.id, difficulty: d, practice: { section, topics: chosen } }).sections[0];
        const items = resolveItems(s, d, planSection(s, d, seen));
        practised++;
        if (items.length !== PRACTICE_QUESTIONS) fail(`${where}: ${items.length} questions`);
        if (new Set(items.map((it) => it.question.id)).size !== items.length) fail(`${where}: the same question twice`);
        const on = items.map((it) => topicOf(it.question, it.group)).filter((x) => chosen.includes(x));
        // True / False / Cannot say sets keep whole passages, so the answers stay mixed.
        if (s.bank === 'statements' ? on.length === 0 : on.length !== items.length) fail(`${where}: ${items.length - on.length} questions off the topic`);
        if (s.bank !== 'statements' && new Set(on).size !== chosen.length) fail(`${where}: only ${new Set(on).size} of ${chosen.length} topics used`);
        const [full, set10] = [sectionShape(t.sections[section], d), sectionShape(s, d)];
        if (Math.abs(full.durationMs / full.questionCount - set10.durationMs / set10.questionCount) > 1) fail(`${where}: a different pace from the test`);
      }
    });
  }
}

/* ------------------------------ Timing, weak topics and history ------------------------------ */

{
  const check = (ok: boolean, what: string) => ok || fail(`results: ${what}`);
  let a = newAttempt('last-general', 'normal', 'Test', new Map());
  const t0 = a.sections[0].startedAt;
  const items = resolveItems(testFor(a).sections[0], a.difficulty, a.sections[0].groupRefs);
  a = moveTo(a, 1, t0 + 10_000);
  a = moveTo(a, 0, t0 + 15_000);
  a = moveTo(a, 2, t0 + 18_000);
  a = { ...a, sections: [{ ...a.sections[0], answers: { [items[0].question.id]: items[0].question.answer } }] };
  const done = catchUp(finishSection(a, t0 + 20_000, false), t0 + 20_000);
  check(JSON.stringify(done.sections[0].spent) === '[13000,5000,2000]', `time noted as ${JSON.stringify(done.sections[0].spent)}`);
  const marks = score(items, done.sections[0].answers);
  const time = timeReview(items, done.sections[0], marks.statusById)!;
  check(time.notReached === items.length - 3 && time.targetMs === 45_000 && Math.round(time.averageMs) === 6667, 'time review');
  check(topicResults(items, marks.statusById, done.sections[0].spent).reduce((n, r) => n + r.total, 0) === 3, 'questions never opened count as missed');
  const entry = historyEntry(done, [items]);
  check(entry.correct === 1 && entry.total === 20 && entry.usedMs === 20_000 && entry.allowedMs === 900_000, 'history entry');
  check(rankHistory([{ ...entry, id: 'slow', usedMs: 30_000 }, { ...entry, id: 'low', correct: 0 }, entry]).map((e) => e.id).join() === `${entry.id},slow,low`, 'history order');
  // Left open past the deadline: the last question gets only the time that was left.
  const late = catchUp(a, t0 + 5_000_000);
  check(late.status === 'submitted' && late.sections[0].spent!.reduce((n, x) => n + x, 0) === 900_000, 'time past the deadline');
}

/* ------------------------------ Report ------------------------------ */

const byTier = (groups: QuestionGroup[]) => TIERS.map((t) => groups.filter((g) => g.tier === t).reduce((n, g) => n + g.questions.length, 0)).join(' / ');
const total = (groups: QuestionGroup[]) => groups.reduce((n, g) => n + g.questions.length, 0);
const templatesByTier = (list: { tier: Tier }[]) => TIERS.map((t) => list.filter((x) => x.tier === t).length).join(' / ');
const answers = (id: string) => verbalGroups.flatMap((g) => g.questions).filter((q) => q.answer === id).length;

console.log('Fixed questions (easy / medium / hard)');
console.log(`  True, False, Cannot say: ${total(verbalGroups)} on ${verbalGroups.length} passages (${byTier(verbalGroups)}); answers T ${answers('T')}, F ${answers('F')}, C ${answers('C')}`);
console.log(`  Four-option reading:     ${reading.length} on ${comprehensionGroups.length} passages (${byTier(comprehensionGroups)}); right answer is the longest in ${longest(reading)}`);
console.log(`  General knowledge:       ${general.length} (${byTier(generalGroups)}); right answer is the longest in ${longest(general)}`);
console.log('Templates, each with endless versions (easy / medium / hard)');
console.log(`  Data sets:       ${numericalTemplates.length} (${templatesByTier(numericalTemplates)})`);
console.log(`  Quick charts:    ${quickTemplates.length}, each at all three levels`);
console.log(`  Harder charts:   ${hardQuickTemplates.length}, for Hard and Extreme`);
console.log(`  Abstract:        ${abstractTemplates.length} (${templatesByTier(abstractTemplates)})`);
console.log(`Generated and checked: ${generated} questions, and ${practised} practice sets`);
if (errors.length) {
  console.error(`\n${errors.length} problem(s):`);
  for (const e of errors.slice(0, 60)) console.error(`  - ${e}`);
  process.exit(1);
}
console.log('All checks passed.');
