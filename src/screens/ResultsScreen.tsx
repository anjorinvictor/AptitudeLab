import { Printer, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { assessmentById, difficultyById } from '../data/assessments';
import { SiteFooter, TopBar } from '../components/Brand';
import { ExhibitList } from '../components/exhibits/ExhibitView';
import { score } from '../lib/engine';
import { duration, num } from '../lib/format';
import type { Attempt, QuestionStatus, TestItem } from '../types';
import { ReviewItem } from './ReviewItem';

type Filter = 'all' | QuestionStatus;

interface Props {
  attempt: Attempt;
  items: TestItem[];
  onRetake: () => void;
  onChooseAnother: () => void;
  onHome: () => void;
}

export function ResultsScreen({ attempt, items, onRetake, onChooseAnother, onHome }: Props) {
  const s = useMemo(() => score(items, attempt.answers), [items, attempt.answers]);
  const [filter, setFilter] = useState<Filter>('all');
  const a = assessmentById(attempt.assessmentId);
  const allowed = attempt.endsAt - attempt.startedAt;
  const used = Math.min(allowed, (attempt.submittedAt ?? attempt.endsAt) - attempt.startedAt);
  const left = allowed - used;

  const print = () => {
    setFilter('all');
    // Let React render every question before the print dialog opens.
    window.setTimeout(() => window.print(), 50);
  };

  // Group consecutive items that share a passage or data set, so each is shown once.
  const sections = useMemo(() => {
    const out: { groupId: string; items: TestItem[] }[] = [];
    for (const it of items) {
      const last = out[out.length - 1];
      if (last && last.groupId === it.group.id) last.items.push(it);
      else out.push({ groupId: it.group.id, items: [it] });
    }
    return out;
  }, [items]);

  const counts: Record<Filter, number> = { all: s.total, correct: s.correct, incorrect: s.incorrect, unanswered: s.unanswered };
  const filters: [Filter, string][] = [
    ['all', 'All'],
    ['incorrect', 'Incorrect'],
    ['unanswered', 'Unanswered'],
    ['correct', 'Correct'],
  ];

  const bars: [QuestionStatus, number, string, string][] = [
    ['correct', s.correct, 'Correct', 'bg-answered'],
    ['incorrect', s.incorrect, 'Incorrect', 'bg-wrong'],
    ['unanswered', s.unanswered, 'Unanswered', 'bg-[#c9ccd1]'],
  ];

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <TopBar onHome={onHome} />
      <main className="mx-auto w-full max-w-[1080px] flex-1 px-4 sm:px-8 py-8 sm:py-12">
        <section className="panel overflow-hidden" aria-labelledby="result-heading">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="p-5 sm:p-8">
              <p className="text-[14px] text-muted">Results for</p>
              <h1 id="result-heading" className="text-[28px] font-semibold leading-tight tracking-[-0.01em]">
                {attempt.candidate}
              </h1>
              <p className="mt-1 text-[16px] text-ink-soft">
                {a.title} assessment, {difficultyById(attempt.difficulty).label} difficulty
              </p>

              <div className="mt-8 flex items-end gap-10">
                <div>
                  <p className="text-[14px] text-muted">Score</p>
                  <p className="tabular text-[56px] font-semibold leading-none tracking-[-0.02em]">
                    {s.correct}
                    <span className="text-[32px] text-muted">/{s.total}</span>
                  </p>
                </div>
                <div>
                  <p className="text-[14px] text-muted">Percentage</p>
                  <p className="tabular text-[40px] font-semibold leading-none">{num(s.percentage, 1)}%</p>
                </div>
              </div>

              <div className="mt-8">
                <div className="flex h-3.5 w-full gap-[2px] overflow-hidden rounded-full bg-[#eef0f2]" role="img" aria-label={`${s.correct} correct, ${s.incorrect} incorrect, ${s.unanswered} unanswered`}>
                  {bars.map(([k, v, , cls]) => (v > 0 ? <div key={k} className={cls} style={{ width: `${(v / s.total) * 100}%` }} /> : null))}
                </div>
                <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[14px]">
                  {bars.map(([k, v, label, cls]) => (
                    <li key={k} className="flex items-center gap-2">
                      <span className={`size-3 rounded-[3px] ${cls}`} aria-hidden />
                      {label} <span className="tabular font-semibold">{v}</span>
                    </li>
                  ))}
                </ul>
              </div>
              {attempt.autoSubmitted && <p className="mt-6 text-[14px] font-medium text-warn">Time ran out, so your test was submitted automatically.</p>}
            </div>

            <dl className="border-t border-line bg-[#fafafa] p-5 text-[15px] sm:p-8 lg:border-l lg:border-t-0">
              {[
                ['Total questions', String(s.total)],
                ['Correct answers', String(s.correct)],
                ['Incorrect answers', String(s.incorrect)],
                ['Unanswered', String(s.unanswered)],
                ['Time used', duration(used)],
                ['Time remaining', left > 0 ? duration(left) : 'None'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between border-b border-line py-2.5 first:pt-0 last:border-0">
                  <dt className="text-muted">{k}</dt>
                  <dd className="tabular font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="no-print flex flex-wrap gap-3 border-t border-line px-4 sm:px-8 py-5">
            <a href="#review" className="btn btn-primary">
              Review answers
            </a>
            <button type="button" className="btn btn-secondary" onClick={onRetake}>
              <RotateCcw className="size-4" aria-hidden /> Retake with new questions
            </button>
            <button type="button" className="btn btn-secondary" onClick={onChooseAnother}>
              Choose another assessment
            </button>
            <button type="button" className="btn btn-ghost ml-auto" onClick={print}>
              <Printer className="size-4" aria-hidden /> Print or save as PDF
            </button>
          </div>
        </section>

        <p className="mt-4 text-[13.5px] text-muted">
          Scoring: one mark for each correct answer, none deducted for wrong or blank answers. Percentage = correct answers ÷ total questions × 100. Employers set
          their own pass marks, so this score is a guide to your progress, not a prediction.
        </p>

        <section id="review" className="mt-14 scroll-mt-6" aria-labelledby="review-heading">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="review-heading" className="text-[24px] font-semibold tracking-[-0.01em]">
                Answer review
              </h2>
              <p className="mt-1 text-[15px] text-ink-soft">Every question with the correct answer and a worked explanation.</p>
            </div>
            <div className="no-print grid grid-cols-2 gap-1 rounded-[8px] border border-line bg-paper p-1 min-[480px]:flex" role="tablist" aria-label="Filter questions">
              {filters.map(([f, label]) => (
                <button
                  key={f}
                  type="button"
                  role="tab"
                  aria-selected={filter === f}
                  onClick={() => setFilter(f)}
                  className={`tabular rounded-[6px] px-3 py-1.5 text-[14px] font-medium whitespace-nowrap transition-colors ${filter === f ? 'bg-ink text-white' : 'text-ink-soft hover:bg-hover'}`}
                >
                  {label} <span className={filter === f ? 'text-white/70' : 'text-muted'}>{counts[f]}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 space-y-10">
            {sections.map((sec) => {
              const visible = sec.items.filter((it) => filter === 'all' || s.statusById[it.question.id] === filter);
              if (visible.length === 0) return null;
              const g = sec.items[0].group;
              return (
                <div key={sec.groupId} className="space-y-4">
                  {g.passage && (
                    <div className="panel print-break px-7 py-6">
                      <p className="text-[13px] font-semibold text-muted">
                        Passage for questions {sec.items[0].number}–{sec.items[sec.items.length - 1].number}
                      </p>
                      <h3 className="mt-1 text-[18px] font-semibold">{g.title}</h3>
                      <div className="passage mt-3 max-w-[72ch] font-serif text-[16.5px] leading-[1.7]">
                        {g.passage.map((p, i) => (
                          <p key={i}>{p}</p>
                        ))}
                      </div>
                    </div>
                  )}
                  {g.exhibits && g.exhibits.length > 0 && (
                    <div className="panel print-break px-7 py-6">
                      <p className="mb-4 text-[13px] font-semibold text-muted">
                        Data for questions {sec.items[0].number}–{sec.items[sec.items.length - 1].number}
                      </p>
                      <div className="max-w-[640px]">
                        <ExhibitList exhibits={g.exhibits} />
                      </div>
                    </div>
                  )}
                  {visible.map((it) => (
                    <ReviewItem key={it.question.id} number={it.number} question={it.question} given={attempt.answers[it.question.id]} status={s.statusById[it.question.id]} />
                  ))}
                </div>
              );
            })}
            {counts[filter] === 0 && (
              <p className="panel px-6 py-10 text-center text-[15px] text-ink-soft">
                {filter === 'incorrect' ? 'No incorrect answers.' : filter === 'unanswered' ? 'You answered every question.' : 'No correct answers this time. Work through the solutions above, then try again.'}
              </p>
            )}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
