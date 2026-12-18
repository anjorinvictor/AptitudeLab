// Word-meaning questions on passages that are already in the reading bank.
// Each is added after the passage's own questions, so their ids do not change.

import type { QuestionGroup } from '../../types';
import { READING } from '../topicNames';
import { read, type ReadingItem } from './comprehension';

const WORDS: Record<string, ReadingItem> = {
  'c-soap': ['As used in the passage, "essential" most nearly means', 'necessary', ['harmful', 'expensive', 'comfortable'], 'Warm water feels more pleasant but is not essential.', 'The next sentence says the rubbing and the soap do most of the work, so warm water is pleasant but not needed.'],
  'c-seat-belt': ['As used in the passage, "spreads the force" most nearly means', 'shares it over a larger area', ['makes it last longer', 'sends it back to the car', 'increases it'], 'A seat belt holds the body back and spreads the force over the chest and hips, which are among the strongest parts of the body.', 'The force falls on the chest and hips together and not on one spot. Lasting longer is the effect of the stretching, which comes later.'],
  'c-v-online-course': ['What is meant by "at their own pace"?', 'As quickly or slowly as they choose', ['In a place of their choice', 'Without any help from a teacher', 'During normal working hours'], 'Staff may study at their own pace but must finish all modules within six months of enrolling.', 'Pace is speed. The second half of the sentence sets the only limit on it, which is six months.'],
  'c-v-gas-safety': ['As used in the passage, "well-ventilated" most nearly means', 'having plenty of fresh air', ['kept locked', 'brightly lit', 'close to the kitchen'], 'cylinders should always be kept upright and in a well-ventilated place, away from direct sunlight', 'Moving air carries away gas that leaks. The passage also tells users to open doors and windows if they suspect a leak.'],
  'c-hearing': ['What is meant by calling ear protection "the last line of defence"?', 'It should be relied on only after other measures', ['It is the strongest protection there is', 'It was the last method to be invented', 'It protects the last person to notice a problem'], 'Ear protection helps, but safety specialists treat it as the last line of defence.', 'The next sentence lists what is better: quieter machines, enclosing noisy ones, and less time near them. Ear protection comes after these.'],
  'c-multitasking': ['What is meant by saying that each switch "has a cost"?', 'Time and concentration are lost', ['Workers are paid less', 'The work has to be started again', 'More equipment is needed'], 'After an interruption, it can take many minutes to return to the same level of concentration.', 'The sentences that follow explain the cost: minutes lost and more errors. Money is not mentioned.'],
  'c-v-ferries': ['As used in the passage, "ridership" most nearly means', 'the number of people who use the ferries', ['the skill of the boat crews', 'the price of a ticket', 'the ownership of the boats'], 'However, ridership has historically been low.', 'The next sentence gives the reasons commuters stay away, so the word refers to how many people travel.'],
  'c-v-cement': ['As used in the passage, "blended" most nearly means', 'made by mixing materials', ['sold at a lower price', 'heated for longer', 'ground more finely'], 'One approach is to replace part of the clinker with other materials, such as fly ash or certain clays.', '"Blended cements made in this way" points back to mixing other materials with the clinker.'],
  'c-correlation': ['As used in the passage, "modest" most nearly means', 'fairly small', ['shy', 'uncertain', 'impressive'], 'Such trials have been carried out, and they show modest gains', 'It describes the size of the gains. "Shy" is another meaning of the word, but it does not fit a result.'],
  'c-reserves': ['What is meant by a number that "sounds like a countdown"?', 'It seems to show how long is left', ['It is read out every year', 'It falls by one each year', 'It was worked out backwards'], 'Dividing them by yearly use gives a number that sounds like a countdown but is nothing of the kind.', 'The number looks like the years until oil runs out. The passage opens by showing that it went up from thirty to fifty, so it is not a countdown at all.'],
  'c-archive': ['As used in the passage, "dismissed as unreliable" most nearly means', 'rejected because they could not be trusted', ['removed from their posts', 'lost over the years', 'proved to be false'], 'Oral traditions, once dismissed as unreliable, have in several cases been confirmed by excavation.', 'To dismiss an idea is to refuse to take it seriously. The traditions were doubted but never proved false, and some were later confirmed.'],
  'c-v-decommissioning': ['What is the meaning of "default" in "the default requirement"?', 'What applies unless there is an exception', ['A failure to pay a debt', 'A fault in the structure', 'A rule that has been dropped'], 'In many jurisdictions the default requirement is complete removal', 'Complete removal is the normal rule, and the next sentence gives the exception. Failing to pay is another meaning of the word.'],
};

/** Adds a word-meaning question to each passage that has one above. */
export function withWordMeanings(groups: QuestionGroup[]): QuestionGroup[] {
  return groups.map((g) => {
    const item = WORDS[g.id];
    if (!item) return g;
    const [extra] = read(g.id, g.tier, '', [], [item]).questions;
    return { ...g, questions: [...g.questions, { ...extra, id: `${g.id}-${g.questions.length + 1}`, topic: READING.words }] };
  });
}
