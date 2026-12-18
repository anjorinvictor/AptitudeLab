import { Target } from 'lucide-react';
import { useState } from 'react';
import { duration } from '../lib/format';
import { practiceTopics, type QuestionTime, type TimeReview, type TopicResult } from '../lib/results';
import type { Category, QuestionStatus } from '../types';

const WORD: Record<QuestionStatus, string> = { correct: 'correct', incorrect: 'incorrect', unanswered: 'unanswered' };
const BAR: Record<QuestionStatus, string> = { correct: 'bg-answered', incorrect: 'bg-wrong', unanswered: 'bg-[#c9ccd1]' };

/* ------------------------------ Weak topics ------------------------------ */

interface WeakAreasProps {
  /** The section's name, shown when the test has several. */
  title?: string;
  topics: TopicResult[];
  /** "10 questions, 6 min 40 s" */
  practiceSize: string;
  onPractise: (topics: string[]) => void;
}

/** Topics missed in one section, with a practice set built from the weakest. */
export function WeakAreas({ title, topics, practiceSize, onPractise }: WeakAreasProps) {
  const missed = topics.filter((t) => t.missed > 0);
  const right = topics.filter((t) => t.missed === 0);
  const chosen = practiceTopics(topics);

  return (
    <div className="panel p-5 sm:p-7">
      {title && <h3 className="mb-4 text-[18px] font-semibold">{title}</h3>}
      {topics.length === 0 ? (
        <p className="text-[15px] text-ink-soft">You did not open any questions in this section, so there is nothing to compare yet.</p>
      ) : missed.length === 0 ? (
        <p className="text-[15px] text-ink-soft">You got every question you opened right. Try the next difficulty.</p>
      ) : (
        <>
          <ul className="space-y-4">
            {missed.slice(0, 5).map((t) => (
              <li key={t.topic}>
                <div className="flex items-baseline justify-between gap-4 text-[15px]">
                  <span className="font-medium">{t.topic}</span>
                  <span className="tabular shrink-0 text-ink-soft">
                    {t.correct} of {t.total} right
                  </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#eef0f2]" aria-hidden>
                  <div className="h-full bg-ink" style={{ width: `${(t.correct / t.total) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
          <div className="no-print mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
            <button type="button" className="btn btn-primary" onClick={() => onPractise(chosen)}>
              <Target className="size-4" aria-hidden /> Practise {chosen.length === 1 ? 'this weak area' : 'your weak areas'}
            </button>
            <p className="text-[14px] text-muted">
              {practiceSize}
              {missed.length > chosen.length && `, on the first ${chosen.length} topics`}
            </p>
          </div>
        </>
      )}
      {missed.length > 0 && right.length > 0 && (
        <p className="mt-5 border-t border-line pt-4 text-[14px] text-ink-soft">
          <span className="font-semibold text-ink">Nothing missed in:</span> {right.map((t) => t.topic).join(', ')}
        </p>
      )}
    </div>
  );
}

/* ------------------------------ Time ------------------------------ */

const READ_FIRST: Record<Category, string> = {
  verbal: 'Read the question before the passage, then look for the words it names. You rarely need every line.',
  numerical: 'Read the question before the chart, so you only look up the figures it needs. Estimate first; often only one option is close.',
  abstract: 'Follow one thing at a time, such as the shading, and cross out the options that break it. Two rules are often enough.',
  general: 'You either know these or you do not. Answer at once, cross out what cannot be right, and guess the rest.',
};

/** What to change next time, from how the time was used. */
function advice(t: TimeReview, category: Category): string[] {
  const out: string[] = [];
  const limit = duration(Math.round((t.targetMs * 1.5) / 5000) * 5000);
  const slowMissed = t.questions.filter((q) => q.ms > 2 * t.targetMs && q.status !== 'correct');
  if (t.notReached > 0) {
    out.push(
      `You never opened ${t.notReached} ${t.notReached === 1 ? 'question' : 'questions'}. Leave any question that passes ${limit}: pick your best guess, mark it for review and move on.`,
    );
  }
  if (slowMissed.length > 0) {
    const spent = slowMissed.reduce((n, q) => n + q.ms, 0);
    out.push(
      `${slowMissed.length} of your slow questions ${slowMissed.length === 1 ? 'was' : 'were'} still missed, and took ${duration(spent)} in all. That is enough for about ${Math.max(1, Math.round(spent / t.targetMs))} other questions.`,
    );
  }
  const blank = t.questions.filter((q) => q.reached && q.status === 'unanswered').length;
  if (blank > 0) out.push(`You opened ${blank} ${blank === 1 ? 'question' : 'questions'} and left ${blank === 1 ? 'it' : 'them'} blank. Nothing is deducted for a wrong answer, so always guess.`);
  if (t.notReached === 0 && t.averageMs < 0.6 * t.targetMs && t.questions.some((q) => q.status === 'incorrect')) {
    out.push('You had time to spare. Slow down a little, and go back over your answers before you submit.');
  }
  out.push(READ_FIRST[category]);
  return out;
}

interface TimeSectionProps {
  review: TimeReview;
  category: Category;
  onShow: (q: QuestionTime) => void;
}

/** Time on each question of one section, against an equal share of the time. */
export function TimeSection({ review: t, category, onShow }: TimeSectionProps) {
  const [over, setOver] = useState<QuestionTime | null>(null);
  const top = Math.max(2 * t.targetMs, ...t.questions.map((q) => q.ms)) * 1.05;
  const n = t.questions.length;
  const every = n > 30 ? 10 : 5;
  const describe = (q: QuestionTime) => `Question ${q.index + 1}: ${q.reached ? `${duration(q.ms)}, ${WORD[q.status]}` : 'not opened'}`;

  return (
    <div className="panel p-5 sm:p-7">
      <dl className="tabular grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4">
        {[
          ['Time you can give each', duration(t.targetMs)],
          ['Your average', duration(t.averageMs)],
          ['Took over twice that', String(t.slow)],
          ['Never opened', String(t.notReached)],
        ].map(([k, v]) => (
          <div key={k}>
            <dt className="text-[14px] text-muted">{k}</dt>
            <dd className="text-[24px] font-semibold tracking-[-0.01em]">{v}</dd>
          </div>
        ))}
      </dl>

      <figure className="mt-8">
        <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <span className="text-[15px] font-semibold">Time on each question</span>
          <span className="tabular text-[14px] text-ink-soft">{over ? describe(over) : `Longest: ${duration(t.slowest[0]?.ms ?? 0)}`}</span>
        </figcaption>
        <div
          className="relative mt-4 h-40 border-b border-line-strong"
          role="img"
          aria-label={`Bar chart of the time spent on ${n} questions. The table below lists every one.`}
          onPointerLeave={() => setOver(null)}
        >
          <div className="pointer-events-none absolute inset-x-0 z-10 border-t border-dashed border-ink" style={{ bottom: `${(t.targetMs / top) * 100}%` }} />
          <div className="flex h-full items-end">
            {t.questions.map((q) => (
              <div
                key={q.index}
                className={`flex h-full min-w-0 flex-1 cursor-pointer items-end px-px ${over?.index === q.index ? 'bg-hover' : ''}`}
                onPointerEnter={() => setOver(q)}
                onClick={() => onShow(q)}
              >
                <div className={`w-full rounded-t-[3px] ${BAR[q.status]}`} style={{ height: `${(q.ms / top) * 100}%` }} />
              </div>
            ))}
          </div>
        </div>
        <div className="tabular flex text-[12px] text-muted" aria-hidden>
          {t.questions.map((q) => (
            <span key={q.index} className="flex min-w-0 flex-1 justify-center pt-1">
              <span className="whitespace-nowrap">{q.index === 0 || (q.index + 1) % every === 0 ? q.index + 1 : ''}</span>
            </span>
          ))}
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[14px]">
          {(['correct', 'incorrect', 'unanswered'] as const).map((s) => (
            <li key={s} className="flex items-center gap-2">
              <span className={`size-3 rounded-[3px] ${BAR[s]}`} aria-hidden />
              <span className="first-letter:uppercase">{WORD[s]}</span>
            </li>
          ))}
          <li className="flex items-center gap-2">
            <span className="w-5 border-t border-dashed border-ink" aria-hidden />
            Equal share of the time, {duration(t.targetMs)}
          </li>
        </ul>
      </figure>

      <div className="mt-8 grid gap-8 border-t border-line pt-6 md:grid-cols-2">
        <div>
          <h4 className="text-[15px] font-semibold">What to try next time</h4>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-ink-soft">
            {advice(t, category).map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-[15px] font-semibold">Your longest questions</h4>
          <ul className="tabular mt-2 text-[15px]">
            {t.slowest.map((q) => (
              <li key={q.index} className="border-b border-line last:border-0">
                <button type="button" onClick={() => onShow(q)} className="flex w-full items-baseline justify-between gap-4 py-2.5 text-left hover:bg-hover">
                  <span className="font-medium underline underline-offset-4">Question {q.index + 1}</span>
                  <span className="text-ink-soft">
                    {duration(q.ms)}, {WORD[q.status]}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <details className="mt-6 border-t border-line pt-4">
        <summary className="cursor-pointer text-[15px] font-semibold">Time on every question</summary>
        <table className="tabular mt-3 w-full max-w-[420px] border-collapse text-[14px]">
          <thead>
            <tr>
              <th scope="col" className="border-b-2 border-ink py-2 text-left font-semibold">
                Question
              </th>
              <th scope="col" className="border-b-2 border-ink py-2 text-right font-semibold">
                Time
              </th>
              <th scope="col" className="border-b-2 border-ink py-2 text-right font-semibold">
                Result
              </th>
            </tr>
          </thead>
          <tbody>
            {t.questions.map((q) => (
              <tr key={q.index}>
                <th scope="row" className="border-b border-line py-2 text-left font-medium">
                  {q.index + 1}
                </th>
                <td className="border-b border-line py-2 text-right">{q.reached ? duration(q.ms) : 'Not opened'}</td>
                <td className="border-b border-line py-2 text-right">{WORD[q.status]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
