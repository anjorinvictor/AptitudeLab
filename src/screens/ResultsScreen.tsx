import { Printer, RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { LEVEL_LABEL, sectionShape, testFor, trackById } from '../data/assessments';
import { SiteFooter, TopBar } from '../components/Brand';
import { ExhibitList } from '../components/exhibits/ExhibitView';
import { addScores, score, type ScoreSummary } from '../lib/engine';
import { duration, num } from '../lib/format';
import { sectionUsed, timeReview, topicResults, type QuestionTime, type TimeReview, type TopicResult } from '../lib/results';
import { topicOf } from '../lib/topics';
import type { Attempt, Practice, QuestionStatus, SectionConfig, TestItem } from '../types';
import { TimeSection, WeakAreas } from './ImproveSections';
import { ReviewItem } from './ReviewItem';

type Filter = 'all' | QuestionStatus;

interface Props {
  attempt: Attempt;
  /** The questions of each section, in order. */
  sections: TestItem[][];
  onRetake: () => void;
  /** Starts a short set on weak topics. */
  onPractise: (practice: Practice) => void;
  onChooseAnother: () => void;
  onHome: () => void;
  onScores: () => void;
}

/** One section with its marks and timing. */
interface Part {
  config: SectionConfig;
  items: TestItem[];
  answers: Record<string, string>;
  score: ScoreSummary;
  allowed: number;
  used: number;
  ranOut: boolean;
  topics: TopicResult[];
  /** Missing when the attempt kept no timing. */
  time: TimeReview | null;
}

export function ResultsScreen({ attempt, sections, onRetake, onPractise, onChooseAnother, onHome, onScores }: Props) {
  const test = useMemo(() => testFor(attempt), [attempt]);
  const parts = useMemo<Part[]>(
    () =>
      sections.map((items, i) => {
        const a = attempt.sections[i];
        const allowed = a.endsAt - a.startedAt;
        const marks = score(items, a.answers);
        return {
          config: test.sections[i],
          items,
          answers: a.answers,
          score: marks,
          allowed,
          used: sectionUsed(a),
          ranOut: a.autoSubmitted ?? false,
          topics: topicResults(items, marks.statusById, a.spent),
          time: timeReview(items, a, marks.statusById),
        };
      }),
    [sections, attempt, test],
  );
  const mock = parts.length > 1;
  const s = useMemo(() => addScores(parts.map((p) => p.score)), [parts]);
  const used = parts.reduce((n, p) => n + p.used, 0);
  const left = parts.reduce((n, p) => n + p.allowed, 0) - used;

  const [filter, setFilter] = useState<Filter>('all');
  const [tab, setTab] = useState(0);
  const [timeTab, setTimeTab] = useState(0);
  const [printing, setPrinting] = useState(false);
  useEffect(() => {
    const done = () => setPrinting(false);
    window.addEventListener('afterprint', done);
    return () => window.removeEventListener('afterprint', done);
  }, []);

  const print = () => {
    setFilter('all');
    setPrinting(true);
    // Let React render every question before the print dialog opens.
    window.setTimeout(() => window.print(), 50);
  };

  /** Opens a question in the answer review below. */
  const showQuestion = (section: number, q: QuestionTime) => {
    setTab(section);
    setFilter('all');
    // Let React render the section before moving to the question.
    window.setTimeout(() => {
      const heading = document.getElementById(`rq-${q.item.question.id}`);
      heading?.scrollIntoView({ block: 'start' });
      heading?.focus({ preventScroll: true });
    }, 50);
  };

  /** "10 questions, 6 min 40 s": the practice set a section would give. */
  const practiceSize = (section: number) => {
    const set = testFor({ testId: attempt.testId, difficulty: attempt.difficulty, practice: { section, topics: [] } }).sections[0];
    const shape = sectionShape(set, attempt.difficulty);
    return `${shape.questionCount} questions, ${duration(shape.durationMs)}`;
  };
  const timed = parts[timeTab].time;

  const counted = parts[tab].score;
  const counts: Record<Filter, number> = { all: counted.total, correct: counted.correct, incorrect: counted.incorrect, unanswered: counted.unanswered };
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

  const level = `${LEVEL_LABEL[attempt.difficulty]} difficulty`;
  const taken = attempt.practice
    ? `${test.title}, ${level}: ${attempt.practice.topics.join(', ')}`
    : test.track === 'dragnet' ? `${test.title} assessment, ${level}` : mock ? `${trackById('mock').title}: ${test.title}, ${level}` : `${test.title}, last test format, ${level}`;

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <TopBar onHome={onHome} onScores={onScores} />
      <main className="mx-auto w-full max-w-[1080px] flex-1 px-4 sm:px-8 py-8 sm:py-12">
        <section className="panel overflow-hidden" aria-labelledby="result-heading">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="p-5 sm:p-8">
              <p className="text-[14px] text-muted">Results for</p>
              <h1 id="result-heading" className="text-[28px] font-semibold leading-tight tracking-[-0.01em]">
                {attempt.candidate}
              </h1>
              <p className="mt-1 text-[16px] text-ink-soft">{taken}</p>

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
              {!mock && parts[0].ranOut && <p className="mt-6 text-[14px] font-medium text-warn">Time ran out, so your test was submitted automatically.</p>}
            </div>

            <dl className="border-t border-line bg-[#fafafa] p-5 text-[15px] sm:p-8 lg:border-l lg:border-t-0">
              {[
                ['Total questions', String(s.total)],
                ['Correct answers', String(s.correct)],
                ['Incorrect answers', String(s.incorrect)],
                ['Unanswered', String(s.unanswered)],
                ['Time used', duration(used)],
                ['Time remaining', left >= 1000 ? duration(left) : 'None'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between border-b border-line py-2.5 first:pt-0 last:border-0">
                  <dt className="text-muted">{k}</dt>
                  <dd className="tabular font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          {mock && <SectionTable parts={parts} />}

          <div className="no-print flex flex-wrap gap-3 border-t border-line px-4 sm:px-8 py-5">
            <a href="#review" className="btn btn-primary">
              Review answers
            </a>
            <button type="button" className="btn btn-secondary" onClick={onRetake}>
              <RotateCcw className="size-4" aria-hidden /> {attempt.practice ? 'Practise these again' : 'Retake with new questions'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={onChooseAnother}>
              Choose another assessment
            </button>
            <button type="button" className="btn btn-ghost sm:ml-auto" onClick={print}>
              <Printer className="size-4" aria-hidden /> Print or save as PDF
            </button>
          </div>
        </section>

        <p className="mt-4 text-[13.5px] text-muted">
          Scoring: one mark for each correct answer, none deducted for wrong or blank answers. Percentage = correct answers ÷ total questions × 100. Employers set
          their own pass marks, so this score is a guide to your progress, not a prediction.{' '}
          {attempt.practice ? 'Practice sets are not added to Your scores.' : 'This result is saved in Your scores, on this device only.'}
        </p>

        <section className="mt-14" aria-labelledby="weak-heading">
          <h2 id="weak-heading" className="text-[24px] font-semibold tracking-[-0.01em]">
            Your weak areas
          </h2>
          <p className="mt-1 text-[15px] text-ink-soft">The topics you missed, most missed first. Questions you never opened are not counted.</p>
          <div className="mt-6 space-y-4">
            {parts.map((p, i) => (
              <WeakAreas
                key={p.config.title}
                title={mock ? p.config.title : undefined}
                topics={p.topics}
                practiceSize={practiceSize(attempt.practice?.section ?? i)}
                // A practice set keeps the section of the test it came from.
                onPractise={(topics) => onPractise({ section: attempt.practice?.section ?? i, topics })}
              />
            ))}
          </div>
        </section>

        {timed && (
          <section className="mt-14" aria-labelledby="time-heading">
            <h2 id="time-heading" className="text-[24px] font-semibold tracking-[-0.01em]">
              How you used your time
            </h2>
            <p className="mt-1 text-[15px] text-ink-soft">Choose a question to see its answer and explanation.</p>
            {mock && <SectionTabs parts={parts} tab={timeTab} onTab={setTimeTab} label="Time by section" />}
            <div className="mt-6">
              <TimeSection key={timeTab} review={timed} category={parts[timeTab].config.category} onShow={(q) => showQuestion(timeTab, q)} />
            </div>
          </section>
        )}

        <section id="review" className="mt-14 scroll-mt-6" aria-labelledby="review-heading">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="review-heading" className="text-[24px] font-semibold tracking-[-0.01em]">
                Answer review
              </h2>
              <p className="mt-1 text-[15px] text-ink-soft">Every question with the correct answer and an explanation.</p>
            </div>
            <div className="no-print grid grid-cols-2 gap-1 rounded-[8px] border border-line bg-paper p-1 min-[480px]:flex" role="group" aria-label="Filter questions">
              {filters.map(([f, label]) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={filter === f}
                  onClick={() => setFilter(f)}
                  className={`tabular rounded-[6px] px-3 py-1.5 text-[14px] font-medium whitespace-nowrap transition-colors ${filter === f ? 'bg-ink text-white' : 'text-ink-soft hover:bg-hover'}`}
                >
                  {label} <span className={filter === f ? 'text-white/70' : 'text-muted'}>{counts[f]}</span>
                </button>
              ))}
            </div>
          </div>

          {mock && <SectionTabs parts={parts} tab={tab} onTab={setTab} label="Sections" />}

          {parts.map((p, i) =>
            printing || tab === i ? (
              <div key={p.config.title}>
                {mock && printing && <h3 className="mt-8 text-[20px] font-semibold">{p.config.title}</h3>}
                <SectionReview part={p} filter={filter} />
              </div>
            ) : null,
          )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

/** Switches between the sections of a mock test. */
function SectionTabs({ parts, tab, onTab, label }: { parts: Part[]; tab: number; onTab: (i: number) => void; label: string }) {
  return (
    <div className="no-print mt-6 flex gap-6 overflow-x-auto border-b border-line" role="group" aria-label={label}>
      {parts.map((p, i) => (
        <button
          key={p.config.title}
          type="button"
          aria-pressed={tab === i}
          onClick={() => onTab(i)}
          className={`tabular -mb-px border-b-2 pb-2.5 text-[15px] font-semibold whitespace-nowrap transition-colors ${tab === i ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-ink'}`}
        >
          {p.config.title}
        </button>
      ))}
    </div>
  );
}

/** Marks and pace for each section of a mock test. */
function SectionTable({ parts }: { parts: Part[] }) {
  const cell = 'border-b border-line px-2 py-3 text-right sm:px-3';
  return (
    <div className="border-t border-line px-3 py-5 sm:px-5">
      <table className="tabular w-full border-collapse text-[14px] sm:text-[15px]">
        <caption className="sr-only">Score and time for each section</caption>
        <thead>
          <tr>
            {['Section', 'Score', 'Percentage', 'Time used', 'Per question'].map((h, i) => (
              <th key={h} scope="col" className={`border-b-2 border-ink px-2 py-2 font-semibold sm:px-3 ${i === 0 ? 'text-left' : 'text-right'} ${i === 2 || i === 4 ? 'hidden sm:table-cell' : ''}`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {parts.map((p) => (
            <tr key={p.config.title} className="align-top">
              <th scope="row" className="border-b border-line px-2 py-3 text-left font-medium sm:px-3">
                {p.config.title}
                {p.ranOut && <span className="block text-[13px] font-medium text-warn">Time ran out</span>}
              </th>
              <td className={`${cell} font-semibold`}>
                {p.score.correct}/{p.score.total}
              </td>
              <td className={`${cell} hidden sm:table-cell`}>{num(p.score.percentage, 1)}%</td>
              <td className={cell}>
                {duration(p.used)}
                <span className="block text-[13px] text-muted">of {duration(p.allowed)}</span>
              </td>
              <td className={`${cell} hidden sm:table-cell`}>{duration(p.used / p.score.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SectionReview({ part, filter }: { part: Part; filter: Filter }) {
  const { items, answers, score: s, time } = part;

  // Group consecutive items that share a passage or data set, so each is shown once.
  const runs = useMemo(() => {
    const out: TestItem[][] = [];
    for (const it of items) {
      const last = out[out.length - 1];
      if (last && last[0].group.id === it.group.id) last.push(it);
      else out.push([it]);
    }
    return out;
  }, [items]);

  const visible = (it: TestItem) => filter === 'all' || s.statusById[it.question.id] === filter;
  if (!items.some(visible)) {
    return (
      <p className="panel mt-6 px-6 py-10 text-center text-[15px] text-ink-soft">
        {filter === 'incorrect' ? 'No incorrect answers.' : filter === 'unanswered' ? 'You answered every question.' : 'No correct answers this time. Work through the explanations, then try again.'}
      </p>
    );
  }

  return (
    <div className="mt-6 space-y-10">
      {runs.map((run) => {
        const shown = run.filter(visible);
        if (shown.length === 0) return null;
        const g = run[0].group;
        const [from, to] = [run[0].number, run[run.length - 1].number];
        const numbers = from === to ? `question ${from}` : `questions ${from}–${to}`;
        return (
          <div key={from} className="space-y-4">
            {g.passage && (
              <div className="panel print-break px-5 py-6 sm:px-7">
                <p className="text-[13px] font-semibold text-muted">Passage for {numbers}</p>
                <h3 className="mt-1 text-[18px] font-semibold">{g.title}</h3>
                <div className="passage mt-3 max-w-[72ch] font-serif text-[16.5px] leading-[1.7]">
                  {g.passage.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </div>
            )}
            {g.exhibits && g.exhibits.length > 0 && (
              <div className="panel print-break px-5 py-6 sm:px-7">
                <p className="mb-4 text-[13px] font-semibold text-muted">Data for {numbers}</p>
                <div className="max-w-[640px]">
                  <ExhibitList exhibits={g.exhibits} />
                </div>
              </div>
            )}
            {shown.map((it) => (
              <ReviewItem
                key={it.question.id}
                number={it.number}
                topic={topicOf(it.question, g)}
                ms={time?.questions[it.number - 1]?.ms}
                question={it.question}
                given={answers[it.question.id]}
                status={s.statusById[it.question.id]}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}
