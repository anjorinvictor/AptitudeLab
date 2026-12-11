// Checks the whole question bank. Run with: npm run validate
//
// Fixed questions: unique ids, valid options, an answer that exists, and an explanation.
// Templates: each one is built with many seeds at every difficulty; every
// generated question gets the same checks, plus distinct option labels.

import { verbalGroups } from '../src/data/verbalQuestions';
import { numericalGroups, numericalTemplates } from '../src/data/numericalQuestions';
import { abstractGroups, abstractTemplates } from '../src/data/abstractQuestions';
import { ASSESSMENTS, DIFFICULTIES, testShape } from '../src/data/assessments';
import { planTest, resolveItems } from '../src/lib/engine';
import type { QuestionGroup, Tier } from '../src/types';

const SEEDS = Number(process.env.SEEDS ?? 300);
const errors: string[] = [];
const fail = (msg: string) => errors.push(msg);

function checkGroup(g: QuestionGroup, ids: Set<string> | null) {
  if (!g.questions.length) fail(`${g.id}: no questions`);
  if (g.category === 'verbal' && !g.passage?.length) fail(`${g.id}: verbal group without a passage`);
  if (g.category === 'numerical' && !g.exhibits?.length) fail(`${g.id}: numerical group without exhibits`);
  for (const q of g.questions) {
    if (ids) {
      if (ids.has(q.id)) fail(`duplicate question id ${q.id}`);
      ids.add(q.id);
    }
    if (!q.prompt.trim()) fail(`${q.id}: empty prompt`);
    if (q.options.length < 2) fail(`${q.id}: fewer than two options`);
    const optIds = q.options.map((o) => o.id);
    if (new Set(optIds).size !== optIds.length) fail(`${q.id}: duplicate option ids`);
    const labels = q.options.map((o) => (o.figure ? JSON.stringify(o.figure) : o.label));
    if (new Set(labels).size !== labels.length) fail(`${q.id}: two options look the same (${q.options.map((o) => o.label).join(' | ')})`);
    if (!optIds.includes(q.answer)) fail(`${q.id}: answer ${q.answer} is not an option`);
    if (!q.explanation.trim()) fail(`${q.id}: missing explanation`);
    if (!q.solution.length) fail(`${q.id}: missing solution steps`);
    if (q.category === 'verbal' && !q.evidence) fail(`${q.id}: verbal question without evidence`);
    if (q.category === 'abstract' && !q.sequence?.some((f) => f === null)) fail(`${q.id}: abstract question without a gap`);
    const text = [q.prompt, q.explanation, ...q.solution, ...q.options.map((o) => o.label)].join(' ');
    if (/NaN|undefined|Infinity/.test(text)) fail(`${q.id}: text contains NaN/undefined/Infinity`);
  }
}

// Fixed groups
const ids = new Set<string>();
const groupIds = new Set<string>();
for (const g of [...verbalGroups, ...numericalGroups, ...abstractGroups]) {
  if (groupIds.has(g.id)) fail(`duplicate group id ${g.id}`);
  groupIds.add(g.id);
  checkGroup(g, ids);
}

// Verbal answer balance, for information
const balance = { T: 0, F: 0, C: 0 } as Record<string, number>;
for (const g of verbalGroups) for (const q of g.questions) balance[q.answer]++;

// Templates
const templateIds = new Set<string>();
let generated = 0;
for (const t of [...numericalTemplates, ...abstractTemplates]) {
  if (templateIds.has(t.id)) fail(`duplicate template id ${t.id}`);
  templateIds.add(t.id);
  for (const level of [1, 2, 3] as Tier[]) {
    for (let seed = 1; seed <= SEEDS; seed++) {
      try {
        const g = t.build(seed * 7919 + level, level);
        checkGroup(g, null);
        generated += g.questions.length;
        const again = t.build(seed * 7919 + level, level);
        if (JSON.stringify(again) !== JSON.stringify(g)) fail(`${t.id}: seed ${seed} is not deterministic`);
      } catch (e) {
        fail(`${t.id} (tier ${level}, seed ${seed}): ${(e as Error).message}`);
      }
      if (errors.length > 40) break;
    }
  }
}

// Every assessment at every difficulty can be planned and has the right length.
for (const a of ASSESSMENTS) {
  for (const d of DIFFICULTIES) {
    for (let i = 0; i < 20; i++) {
      const refs = planTest(a.id, d.id, new Set());
      const items = resolveItems({ assessmentId: a.id, difficulty: d.id, groupRefs: refs });
      const want = testShape(a, d.id).questionCount;
      if (items.length !== want) fail(`${a.id}/${d.id}: built ${items.length} questions, expected ${want}`);
      const qids = items.map((it) => it.question.id);
      if (new Set(qids).size !== qids.length) fail(`${a.id}/${d.id}: duplicate questions in one test`);
    }
  }
}

console.log(`Fixed groups: ${groupIds.size}, fixed questions: ${ids.size}`);
console.log(`Verbal answers: True ${balance.T}, False ${balance.F}, Cannot say ${balance.C}`);
console.log(`Templates: ${templateIds.size}, generated and checked: ${generated} questions`);
if (errors.length) {
  console.error(`\n${errors.length} problem(s):`);
  for (const e of errors.slice(0, 40)) console.error(`  - ${e}`);
  process.exit(1);
}
console.log('All checks passed.');
