// Abstract (inductive) reasoning question bank.
//
// abstractTemplates turn each pattern family into a question: show five
// figures and ask what comes next, or (Normal and Hard) show a sequence with
// a gap and ask which figure fills it. A new seed gives a new pattern.
//
// abstractGroups holds fixed questions, including image-based ones: put the
// pictures in public/abstract/ and reference them with { type: 'image', src }.

import type { Figure, GroupTemplate, Question, QuestionGroup, Tier } from '../types';
import { createRng } from '../lib/rng';
import { LETTERS } from '../lib/format';
import { FAMILIES, type Family } from './abstract/families';
import { sameFigure } from './abstract/shapes';
import { figureTopic } from './topicNames';

function buildQuestion(family: Family, seed: number, _level: Tier): QuestionGroup {
  const rng = createRng(seed);
  const pattern = family.make(rng);
  // Either "what comes next" or a gap anywhere from the 2nd to the 6th figure.
  const target = rng.pick([1, 2, 3, 4, 5, 5]);
  const gap = target < 5;
  const sequence: (Figure | null)[] = gap ? [0, 1, 2, 3, 4, 5].map((i) => (i === target ? null : pattern.frame(i))) : [...[0, 1, 2, 3, 4].map((i) => pattern.frame(i)), null];
  const correct = pattern.frame(target);
  const shown = sequence.filter((f): f is Figure => f !== null);

  const need = 4;
  const distractors: Figure[] = [];
  // Neighbouring steps of the pattern make good fallbacks if the family's own distractors collide.
  const fallbacks = [target + 1, target - 1, target + 2, target - 2, target + 3].filter((i) => i >= 0).map((i) => pattern.frame(i));
  const noteText = pattern.answerNote?.(target) || undefined;
  for (const f of [...pattern.wrong(target), ...fallbacks]) {
    if (distractors.length >= need) break;
    if (sameFigure(f, correct) || distractors.some((d) => sameFigure(d, f))) continue;
    distractors.push(f);
  }
  if (distractors.length < need) throw new Error(`${family.id}: only ${distractors.length} distractors for seed ${seed}`);

  const order = rng.shuffle([correct, ...distractors]);
  const options = order.map((figure, i) => ({ id: LETTERS[i], label: `Figure ${LETTERS[i]}`, figure }));
  const answer = options[order.indexOf(correct)].id;
  const id = `${family.id}-${seed}`;
  const prompt = gap ? 'Which figure replaces the question mark?' : 'Which figure comes next in the sequence?';
  const note = noteText;

  const question: Question = {
    id: `${id}-1`,
    category: 'abstract',
    topic: figureTopic(family.id),
    prompt,
    sequence,
    options,
    answer,
    explanation: `Figure ${answer} is the only option that follows every rule.${note ? ` ${note}` : ''}`,
    solution: [...pattern.rules.map((r, i) => `Rule ${i + 1}: ${r}`), `Apply ${pattern.rules.length > 1 ? 'every rule' : 'the rule'} to the ${gap ? 'gap' : 'next position'}: only Figure ${answer} fits.`],
    wrongAnswerNotes: Object.fromEntries(
      options
        .filter((o) => o.id !== answer)
        .map((o) => [o.id, shown.some((s) => sameFigure(s, o.figure)) ? 'This repeats an earlier figure in the sequence, but the rules do not bring that figure back at this position.' : `This figure breaks ${pattern.rules.length > 1 ? 'at least one of the rules' : 'the rule'} above.`]),
    ),
    provenance: { kind: 'generated', note: 'Generated pattern in the style of the Dragnet abstract (inductive) tests.' },
  };

  return { id, category: 'abstract', tier: family.tier, questions: [question], provenance: question.provenance };
}

export const abstractTemplates: GroupTemplate[] = FAMILIES.map((family) => ({
  id: family.id,
  category: 'abstract',
  tier: family.tier,
  build: (seed, level) => buildQuestion(family, seed, level),
}));

/** Fixed abstract questions (for example, image-based ones). Empty for now. */
export const abstractGroups: QuestionGroup[] = [];
