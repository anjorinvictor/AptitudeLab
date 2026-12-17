// The general knowledge bank used by the last test format and the mock tests.

import type { QuestionGroup } from '../types';
import { nigeriaGeography, nigeriaGovernment, nigeriaHistory, nigeriaPeople } from './general/nigeria';
import { africa, worldGeography, worldHistory } from './general/world';
import { biology, chemistry, earthAndSpace, physics } from './general/science';
import { booksAndLanguage, economy, energy, numbers, sport, technology } from './general/society';

export const generalGroups: QuestionGroup[] = [
  ...nigeriaHistory,
  ...nigeriaGeography,
  ...nigeriaGovernment,
  ...nigeriaPeople,
  ...africa,
  ...worldHistory,
  ...worldGeography,
  ...physics,
  ...chemistry,
  ...biology,
  ...earthAndSpace,
  ...technology,
  ...energy,
  ...economy,
  ...sport,
  ...booksAndLanguage,
  ...numbers,
];
