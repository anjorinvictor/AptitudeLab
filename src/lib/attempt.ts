// Moves an attempt through its sections. All timing comes from saved start
// and end times, so a refresh, a closed laptop or a background tab cannot
// pause a section.

import type { Attempt, Difficulty, TestConfig } from '../types';
import { sectionShape, testById } from '../data/assessments';
import { planSection } from './engine';
import type { Seen } from './storage';

/** Plans every section and starts the first one. */
export function newAttempt(test: TestConfig, difficulty: Difficulty, candidate: string, seen: Seen): Attempt {
  const sections = test.sections.map((s) => ({
    groupRefs: planSection(s, difficulty, seen),
    startedAt: 0,
    endsAt: 0,
    answers: {},
    flagged: [],
    currentIndex: 0,
  }));
  const now = Date.now();
  const id = `${now}-${Math.random().toString(36).slice(2, 8)}`;
  return startSection({ id, testId: test.id, difficulty, candidate, sections, current: 0, status: 'in-progress' }, 0, now);
}

function startSection(a: Attempt, index: number, at: number): Attempt {
  const { durationMs } = sectionShape(testById(a.testId).sections[index], a.difficulty);
  return {
    ...a,
    current: index,
    sections: a.sections.map((s, i) => (i === index ? { ...s, startedAt: at, endsAt: at + durationMs } : s)),
  };
}

/** Closes the current section, then starts the next one or submits the test. */
export function finishSection(a: Attempt, at: number, auto: boolean): Attempt {
  // A submitted attempt is never submitted again.
  if (a.status === 'submitted') return a;
  const end = Math.min(at, a.sections[a.current].endsAt);
  const closed: Attempt = {
    ...a,
    sections: a.sections.map((s, i) => (i === a.current ? { ...s, submittedAt: end, autoSubmitted: auto } : s)),
  };
  return a.current + 1 < a.sections.length ? startSection(closed, a.current + 1, end) : { ...closed, status: 'submitted' };
}

/** Applies every deadline that has already passed. */
export function catchUp(a: Attempt, now: number): Attempt {
  let next = a;
  while (next.status === 'in-progress' && now >= next.sections[next.current].endsAt) {
    next = finishSection(next, next.sections[next.current].endsAt, true);
  }
  return next;
}
