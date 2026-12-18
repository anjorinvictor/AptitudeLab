// Moves an attempt through its sections. All timing comes from saved start
// and end times, so a refresh, a closed laptop or a background tab cannot
// pause a section.

import type { Attempt, Difficulty, Practice, TestId } from '../types';
import { sectionShape, testFor } from '../data/assessments';
import { planSection } from './engine';
import type { Seen } from './storage';

/** Plans every section and starts the first one. A practice set is planned from its weak topics. */
export function newAttempt(testId: TestId, difficulty: Difficulty, candidate: string, seen: Seen, practice?: Practice): Attempt {
  const test = testFor({ testId, difficulty, practice });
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
  return startSection({ id, testId, difficulty, candidate, sections, current: 0, status: 'in-progress', ...(practice && { practice }) }, 0, now);
}

function startSection(a: Attempt, index: number, at: number): Attempt {
  const { durationMs } = sectionShape(testFor(a).sections[index], a.difficulty);
  return {
    ...a,
    current: index,
    sections: a.sections.map((s, i) => (i === index ? { ...s, startedAt: at, endsAt: at + durationMs, spent: [], openedAt: at } : s)),
  };
}

/**
 * Adds the time since the question on screen was opened to that question.
 * Attempts started before timing was added have no record and are left alone.
 */
function noteTime(a: Attempt, at: number): Attempt {
  const s = a.sections[a.current];
  if (!s.spent || s.openedAt === undefined) return a;
  const until = Math.min(at, s.endsAt);
  const spent = [...s.spent];
  spent[s.currentIndex] = (spent[s.currentIndex] ?? 0) + Math.max(0, until - s.openedAt);
  return { ...a, sections: a.sections.map((x, i) => (i === a.current ? { ...x, spent, openedAt: until } : x)) };
}

/** Opens another question of the current section. */
export function moveTo(a: Attempt, index: number, at: number): Attempt {
  if (a.status !== 'in-progress') return a;
  const timed = noteTime(a, at);
  return { ...timed, sections: timed.sections.map((s, i) => (i === a.current ? { ...s, currentIndex: Math.max(0, index) } : s)) };
}

/** Closes the current section, then starts the next one or submits the test. */
export function finishSection(a: Attempt, at: number, auto: boolean): Attempt {
  // A submitted attempt is never submitted again.
  if (a.status === 'submitted') return a;
  const end = Math.min(at, a.sections[a.current].endsAt);
  const timed = noteTime(a, end);
  const closed: Attempt = {
    ...timed,
    sections: timed.sections.map((s, i) => (i === a.current ? { ...s, submittedAt: end, autoSubmitted: auto } : s)),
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
