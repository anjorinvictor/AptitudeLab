// What the results page works out once a test is submitted: the weak topics
// in each section, the time spent on each question, and the entry kept in
// the score history.

import { testFor } from '../data/assessments';
import type { Attempt, QuestionStatus, SectionAttempt, TestItem } from '../types';
import { addScores, score } from './engine';
import type { HistoryEntry } from './storage';
import { topicOf } from './topics';

/* ------------------------------ Topics ------------------------------ */

export interface TopicResult {
  topic: string;
  total: number;
  correct: number;
  /** Wrong, or left blank after being opened. */
  missed: number;
  /** Average time on its questions, when the attempt kept timing. */
  avgMs?: number;
}

/**
 * A section's topics, weakest first: the most questions missed, then the lowest share
 * right. A question never reached (blank and never opened) is left out, since
 * it says nothing about the topic; without timing that cannot be told apart.
 */
export function topicResults(items: TestItem[], statusById: Record<string, QuestionStatus>, spent?: number[]): TopicResult[] {
  const by = new Map<string, { total: number; correct: number; ms: number; timed: number }>();
  items.forEach((it, i) => {
    const status = statusById[it.question.id];
    if (spent && status === 'unanswered' && !spent[i]) return;
    const topic = topicOf(it.question, it.group);
    const r = by.get(topic) ?? { total: 0, correct: 0, ms: 0, timed: 0 };
    r.total++;
    if (status === 'correct') r.correct++;
    if (spent) {
      r.ms += spent[i] ?? 0;
      r.timed++;
    }
    by.set(topic, r);
  });
  return [...by]
    .map(([topic, r]) => ({ topic, total: r.total, correct: r.correct, missed: r.total - r.correct, avgMs: r.timed ? r.ms / r.timed : undefined }))
    .sort((a, b) => b.missed - a.missed || a.correct / a.total - b.correct / b.total || b.total - a.total || a.topic.localeCompare(b.topic));
}

/** Topics a practice set is built from: up to three of the weakest. */
export const practiceTopics = (results: TopicResult[]) => results.filter((r) => r.missed > 0).slice(0, 3).map((r) => r.topic);

/* ------------------------------ Time ------------------------------ */

export interface QuestionTime {
  /** Position in the section, from 0. */
  index: number;
  item: TestItem;
  ms: number;
  status: QuestionStatus;
  /** Opened at least once. */
  reached: boolean;
}

export interface TimeReview {
  /** The time each question could have: the section's time divided equally. */
  targetMs: number;
  questions: QuestionTime[];
  /** Average over the questions opened. */
  averageMs: number;
  notReached: number;
  /** Questions that took more than twice the target. */
  slow: number;
  /** The five longest, longest first. */
  slowest: QuestionTime[];
}

/** Time on each question of a section, or null when the attempt kept no timing. */
export function timeReview(items: TestItem[], section: SectionAttempt, statusById: Record<string, QuestionStatus>): TimeReview | null {
  if (!section.spent || items.length === 0) return null;
  const targetMs = (section.endsAt - section.startedAt) / items.length;
  const questions = items.map((item, index) => {
    const ms = section.spent![index] ?? 0;
    return { index, item, ms, status: statusById[item.question.id], reached: ms > 0 };
  });
  const reached = questions.filter((q) => q.reached);
  return {
    targetMs,
    questions,
    averageMs: reached.length ? reached.reduce((n, q) => n + q.ms, 0) / reached.length : 0,
    notReached: questions.length - reached.length,
    slow: questions.filter((q) => q.ms > 2 * targetMs).length,
    slowest: [...reached].sort((a, b) => b.ms - a.ms).slice(0, 5),
  };
}

/* ------------------------------ Score history ------------------------------ */

/** Time used in a section: until it was submitted, or all of it. */
export const sectionUsed = (s: SectionAttempt) => Math.min(s.endsAt - s.startedAt, (s.submittedAt ?? s.endsAt) - s.startedAt);

/** The score history's record of a finished test. */
export function historyEntry(a: Attempt, sections: TestItem[][]): HistoryEntry {
  const test = testFor(a);
  const scores = sections.map((items, i) => score(items, a.sections[i].answers));
  const all = addScores(scores);
  const last = a.sections[a.sections.length - 1];
  return {
    id: a.id,
    at: last.submittedAt ?? last.endsAt,
    testId: a.testId,
    difficulty: a.difficulty,
    name: a.candidate,
    correct: all.correct,
    total: all.total,
    usedMs: a.sections.reduce((n, s) => n + sectionUsed(s), 0),
    allowedMs: a.sections.reduce((n, s) => n + (s.endsAt - s.startedAt), 0),
    ...(sections.length > 1 && { parts: scores.map((s, i) => ({ title: test.sections[i].title, correct: s.correct, total: s.total })) }),
  };
}

/** Best first: the highest percentage, then the least time, then the most recent. */
export function rankHistory(list: HistoryEntry[]): HistoryEntry[] {
  const pct = (e: HistoryEntry) => (e.total ? e.correct / e.total : 0);
  return [...list].sort((a, b) => pct(b) - pct(a) || a.usedMs - b.usedMs || b.at - a.at);
}
