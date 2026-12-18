// The four-option reading bank used by the last test format and the mock tests.

import type { QuestionGroup } from '../types';
import { earlierPassageGroups } from './verbal/earlierPassages';
import { readingEasy } from './verbal/reading1';
import { readingMedium } from './verbal/reading2';
import { readingHard } from './verbal/reading3';
import { withWordMeanings } from './verbal/wordMeanings';

export const comprehensionGroups: QuestionGroup[] = withWordMeanings([...readingEasy, ...readingMedium, ...readingHard, ...earlierPassageGroups]);
