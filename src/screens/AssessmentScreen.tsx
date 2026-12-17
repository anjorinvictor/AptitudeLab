import { Calculator as CalculatorIcon, ChevronLeft, ChevronRight, Flag, LayoutGrid, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { LEVEL_LABEL, testById } from '../data/assessments';
import { Brand, LogoMark } from '../components/Brand';
import { Calculator } from '../components/Calculator';
import { Dialog } from '../components/Dialog';
import { ExhibitList } from '../components/exhibits/ExhibitView';
import { FigureView } from '../components/figures/FigureView';
import { OptionList } from '../components/OptionList';
import { PaletteKey, QuestionPalette } from '../components/QuestionPalette';
import { useNow } from '../hooks/useNow';
import { useIsNarrow } from '../hooks/useIsNarrow';
import { clock } from '../lib/format';
import type { Attempt, Figure, TestItem } from '../types';

interface Props {
  attempt: Attempt;
  /** The questions of the section being answered. */
  items: TestItem[];
  onAnswer: (questionId: string, optionId: string) => void;
  onToggleFlag: (questionId: string) => void;
  onGo: (index: number) => void;
  /** Ends this section: the next one opens, or the test is submitted. */
  onFinish: (auto: boolean) => void;
}

const FIVE_MIN = 5 * 60_000;
const ONE_MIN = 60_000;

/**
 * One timed section. Dragnet-style tests keep the question numbers in a
 * sidebar. The last-test format and the mocks put them along the bottom in red
 * and green, as the test invitation describes.
 */
export function AssessmentScreen({ attempt, items, onAnswer, onToggleFlag, onGo, onFinish }: Props) {
  const now = useNow(250);
  const test = testById(attempt.testId);
  const section = attempt.sections[attempt.current];
  const { category, title } = test.sections[attempt.current];
  const nextTitle = test.sections[attempt.current + 1]?.title;
  const alongBottom = test.track !== 'dragnet';

  const remaining = Math.max(0, section.endsAt - now);
  const share = `${(remaining / (section.endsAt - section.startedAt)) * 100}%`;
  const [confirming, setConfirming] = useState(false);
  const finished = useRef(false);
  const narrow = useIsNarrow();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [calcOpen, setCalcOpen] = useState(false);

  const index = Math.min(section.currentIndex, items.length - 1);
  const item = items[index];
  const q = item.question;
  const flagged = new Set(section.flagged);
  const isFlagged = flagged.has(q.id);
  const answered = items.filter((i) => section.answers[i.question.id] !== undefined).length;
  const unanswered = items.length - answered;

  const finish = useCallback(
    (auto: boolean) => {
      if (finished.current) return;
      finished.current = true;
      onFinish(auto);
    },
    [onFinish],
  );

  // End the section the moment time runs out.
  useEffect(() => {
    if (remaining <= 0) finish(true);
  }, [remaining, finish]);

  // Warn before leaving the page mid-test.
  useEffect(() => {
    const onLeave = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener('beforeunload', onLeave);
    return () => window.removeEventListener('beforeunload', onLeave);
  }, []);

  // Keyboard shortcuts: 1-5 answer, arrows move, M marks for review.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (confirming || paletteOpen || e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target as HTMLElement;
      if (t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && (t as HTMLInputElement).type !== 'radio')) return;
      const isRadio = t.tagName === 'INPUT';
      if (e.key === 'ArrowRight' && !isRadio && index < items.length - 1) {
        e.preventDefault();
        onGo(index + 1);
      } else if (e.key === 'ArrowLeft' && !isRadio && index > 0) {
        e.preventDefault();
        onGo(index - 1);
      } else if (e.key.toLowerCase() === 'm') {
        onToggleFlag(q.id);
      } else if (/^[1-9]$/.test(e.key)) {
        const opt = q.options[Number(e.key) - 1];
        if (opt) onAnswer(q.id, opt.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [confirming, paletteOpen, index, items.length, q, onAnswer, onGo, onToggleFlag]);

  // Move focus to the question when it changes, for keyboard and screen-reader users.
  const questionHeading = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const lastGroup = useRef(item.group.id);
  useEffect(() => {
    const group = items[index].group.id;
    const sameGroup = lastGroup.current === group;
    lastGroup.current = group;
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (narrow) {
      // Phones: a new passage or data set starts from the top; the next
      // question on the same passage jumps straight to the question.
      if (sameGroup && category === 'verbal') questionHeading.current?.scrollIntoView({ block: 'start' });
      else window.scrollTo({ top: 0 });
    }
    questionHeading.current?.focus({ preventScroll: true });
  }, [index]);

  const urgency = remaining <= ONE_MIN ? 'critical' : remaining <= FIVE_MIN ? 'warning' : 'normal';
  const finishLabel = nextTitle ? 'Finish section' : alongBottom ? 'Submit test' : 'Finish and submit';
  const level = LEVEL_LABEL[attempt.difficulty];
  const place = test.sections.length > 1 ? `Section ${attempt.current + 1} of ${test.sections.length}` : null;

  /* ------------------------------ Shared pieces ------------------------------ */

  const timeBox = (
    <div
      className={`tabular shrink-0 text-right leading-tight transition-colors ${narrow ? 'rounded-[6px] px-2.5 py-1' : 'min-w-[132px] rounded-[8px] px-3 py-1.5'} ${
        urgency === 'critical' ? 'bg-wrong text-white' : urgency === 'warning' ? 'bg-review-soft text-warn' : 'text-ink'
      }`}
    >
      <span className={`block ${narrow ? 'text-[10.5px]' : 'text-[12px]'} ${urgency === 'normal' ? 'text-muted' : ''}`}>Time left</span>
      <span className={`block font-semibold ${narrow ? 'text-[21px] leading-none' : 'text-[26px] tracking-[-0.01em]'}`} aria-hidden>
        {clock(remaining)}
      </span>
    </div>
  );

  const timeBar = (
    <>
      <div className="h-[3px] w-full bg-line" aria-hidden>
        <div
          className={`h-full transition-[width] duration-300 ease-linear ${urgency === 'critical' ? 'bg-wrong' : urgency === 'warning' ? 'bg-warn' : 'bg-ink'}`}
          style={{ width: share }}
        />
      </div>
      <TimeAnnouncer remaining={remaining} />
    </>
  );

  const previous = attempt.sections[attempt.current - 1];
  const previousTitle = test.sections[attempt.current - 1]?.title;
  const notice = previous && answered === 0 && index === 0 && (
    <p role="status" className="shrink-0 bg-ink px-4 py-2.5 text-center text-[14px] text-white">
      {previous.autoSubmitted ? `Time ran out for ${previousTitle}, so ${title} has opened.` : `${previousTitle} is finished. This is ${title}.`}
    </p>
  );

  const questionHeader = (
    <div className="flex items-baseline justify-between">
      <h2 ref={questionHeading} tabIndex={-1} className="scroll-mt-20 text-[15px] font-semibold text-ink outline-none">
        Question {item.number} <span className="font-normal text-muted">of {items.length}</span>
      </h2>
      {isFlagged && <span className="text-[13px] font-semibold text-review">Marked for review</span>}
    </div>
  );

  const passage = (
    <>
      <h2 className={`${narrow ? 'text-[12px]' : 'text-[13px]'} font-semibold text-muted`}>Passage</h2>
      <h3 className={narrow ? 'mt-0.5 text-[17px] font-semibold' : 'mt-1 text-[20px] font-semibold'}>{item.group.title}</h3>
      <div className={`passage font-serif text-ink ${narrow ? 'mt-3 text-[16px] leading-[1.65]' : 'mt-4 max-w-[64ch] text-[17.5px] leading-[1.7]'}`}>
        {item.group.passage?.map((p, i) => <p key={i}>{p}</p>)}
      </div>
    </>
  );

  const prompt = q.statement ? (
    <>
      <p className={`font-serif leading-snug text-ink ${narrow ? 'mt-3 text-[19px]' : 'mt-4 text-[21px]'}`}>{q.prompt}</p>
      <p className={`text-muted ${narrow ? 'mt-2 text-[13px]' : 'mt-3 text-[14px]'}`}>Using only the passage, is this statement true, false, or is there not enough information to say?</p>
    </>
  ) : (
    <p className={`leading-relaxed text-ink ${narrow ? 'mt-3 text-[17px] font-medium' : `mt-4 ${category === 'general' ? 'text-[21px] font-semibold leading-snug' : 'text-[18px]'}`}`}>{q.prompt}</p>
  );

  const options = <OptionList name={q.id} options={q.options} selected={section.answers[q.id]} onSelect={(id) => onAnswer(q.id, id)} plain={q.statement} />;

  const last = index === items.length - 1;
  const previousButton = (
    <button type="button" className="btn btn-secondary" onClick={() => onGo(index - 1)} disabled={index === 0}>
      <ChevronLeft className="size-4" aria-hidden /> Previous
    </button>
  );
  const markButton = (
    <button
      type="button"
      onClick={() => onToggleFlag(q.id)}
      aria-pressed={isFlagged}
      className={`btn ${isFlagged ? 'border-review bg-review-soft text-review' : 'btn-ghost text-ink-soft'}`}
    >
      <Flag className="size-4" fill={isFlagged ? 'currentColor' : 'none'} aria-hidden />
      {isFlagged ? 'Marked for review' : 'Mark for review'}
    </button>
  );
  const nextButton = last ? (
    <button type="button" className="btn btn-primary" onClick={() => setConfirming(true)}>
      {finishLabel}
    </button>
  ) : (
    <button type="button" className="btn btn-primary" onClick={() => onGo(index + 1)}>
      Next <ChevronRight className="size-4" aria-hidden />
    </button>
  );
  // With the numbers along the bottom, these buttons sit in the same bar, so they never scroll out of view.
  const nav = !alongBottom && (
    <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-5 short:mt-6">
      {previousButton}
      {markButton}
      {nextButton}
    </div>
  );

  const confirmDialog = (
    <Dialog
      open={confirming}
      title={nextTitle ? `Finish ${title}?` : 'Are you sure you want to submit your assessment?'}
      onClose={() => setConfirming(false)}
      actions={
        <>
          <button type="button" className="btn btn-secondary" onClick={() => setConfirming(false)} autoFocus>
            {nextTitle ? 'Keep working' : 'Continue assessment'}
          </button>
          <button type="button" className="btn btn-primary" onClick={() => finish(false)}>
            {nextTitle ? 'Finish section' : 'Submit assessment'}
          </button>
        </>
      }
    >
      {unanswered > 0 ? (
        <p>
          You have <strong className="text-ink">{unanswered}</strong> unanswered {unanswered === 1 ? 'question' : 'questions'}. There is no negative marking, so a guess
          cannot lose you marks.
        </p>
      ) : (
        <p>You have answered every question.</p>
      )}
      {flagged.size > 0 && (
        <p className="mt-2">
          {flagged.size} {flagged.size === 1 ? 'question is' : 'questions are'} still marked for review.
        </p>
      )}
      {nextTitle ? (
        <p className="mt-2">
          {nextTitle} starts straight away with its own timer. You cannot come back to this section, and the {clock(remaining)} you have left is not carried over.
        </p>
      ) : (
        <p className="mt-2">You still have {clock(remaining)} left. Once you submit, you cannot change your answers.</p>
      )}
    </Dialog>
  );

  /* ------------------------------ Phone layout ------------------------------ */
  if (narrow) {
    const showCalc = category === 'numerical' && calcOpen;
    return (
      <div className="flex min-h-[100dvh] flex-col bg-canvas">
        <header className="sticky top-0 z-20 border-b border-line bg-paper">
          <div className="flex items-center gap-3 px-4 py-2.5">
            <LogoMark className="size-7 shrink-0 text-ink" />
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-[14px] font-semibold">{title}</p>
              <p className="tabular truncate text-[12px] text-muted">
                {place ?? level}, {answered} of {items.length} answered
              </p>
            </div>
            {timeBox}
          </div>
          {timeBar}
        </header>
        {notice}

        <main className={`mx-auto w-full max-w-[720px] flex-1 px-4 pt-4 ${showCalc ? 'pb-[440px]' : alongBottom ? 'pb-36' : 'pb-28'}`}>
          {category === 'verbal' && (
            <section aria-label="Passage" className="rounded-[8px] border border-line bg-paper px-4 py-4">
              {passage}
            </section>
          )}
          {category === 'numerical' && (
            <section aria-label="Data" className="rounded-[8px] border border-line bg-paper px-3 py-4">
              <ExhibitList exhibits={item.group.exhibits ?? []} />
            </section>
          )}

          <section aria-label="Question" className={category === 'general' || category === 'abstract' ? 'mt-1' : 'mt-5'}>
            {questionHeader}
            {prompt}
            {q.sequence && <Sequence figures={q.sequence} className="mt-4 grid-cols-3 gap-2 min-[480px]:grid-cols-6" />}
            <div className="mt-5">
              {q.sequence && <p className="mb-2 text-[14px] font-semibold">Choose your answer</p>}
              {options}
            </div>
            <button
              type="button"
              onClick={() => onToggleFlag(q.id)}
              aria-pressed={isFlagged}
              className={`btn mt-5 w-full ${isFlagged ? 'border-review bg-review-soft text-review' : 'btn-secondary text-ink-soft'}`}
            >
              <Flag className="size-4" fill={isFlagged ? 'currentColor' : 'none'} aria-hidden />
              {isFlagged ? 'Marked for review' : 'Mark for review'}
            </button>
          </section>
        </main>

        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)]">
          {showCalc && (
            <div className="border-b border-line-strong shadow-[0_-12px_30px_-18px_rgba(15,17,21,0.45)]">
              <div className="relative mx-auto max-w-[420px] px-4 pt-3 pb-3">
                <button type="button" onClick={() => setCalcOpen(false)} className="absolute top-2 right-3 rounded p-1.5 text-muted hover:text-ink" aria-label="Close calculator">
                  <X className="size-4" aria-hidden />
                </button>
                <Calculator />
              </div>
            </div>
          )}
          {alongBottom && (
            <div className="mx-auto max-w-[720px] border-b border-line">
              <QuestionPalette items={items} current={index} answers={section.answers} flagged={flagged} onGo={onGo} layout="strip" redGreen />
            </div>
          )}
          <nav aria-label="Question navigation" className="mx-auto flex max-w-[720px] items-center gap-2 px-3 py-2.5">
            <button type="button" className="btn btn-secondary h-11 px-3" onClick={() => onGo(index - 1)} disabled={index === 0} aria-label="Previous question">
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <button type="button" className="btn btn-secondary tabular h-11 min-w-0 flex-1 px-2" onClick={() => setPaletteOpen(true)} aria-label={`Question ${item.number} of ${items.length}. Show all questions`}>
              <LayoutGrid className="size-4 shrink-0" aria-hidden />
              <span className="truncate">
                {item.number} / {items.length}
              </span>
            </button>
            {category === 'numerical' && (
              <button
                type="button"
                className={`btn h-11 px-3 ${calcOpen ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setCalcOpen((o) => !o)}
                aria-pressed={calcOpen}
                aria-label={calcOpen ? 'Hide calculator' : 'Show calculator'}
              >
                <CalculatorIcon className="size-5" aria-hidden />
              </button>
            )}
            {index < items.length - 1 ? (
              <button type="button" className="btn btn-primary h-11 flex-1 px-3" onClick={() => onGo(index + 1)}>
                Next <ChevronRight className="size-4" aria-hidden />
              </button>
            ) : (
              <button type="button" className="btn btn-primary h-11 flex-1 px-3" onClick={() => setConfirming(true)}>
                {nextTitle ? 'Finish' : 'Submit'}
              </button>
            )}
          </nav>
        </div>

        <Dialog
          open={paletteOpen}
          title="Questions"
          onClose={() => setPaletteOpen(false)}
          actions={
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setPaletteOpen(false)}>
                Close
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setPaletteOpen(false);
                  setConfirming(true);
                }}
              >
                {nextTitle ? 'Finish section' : 'Submit test'}
              </button>
            </>
          }
        >
          <p className="tabular mb-3 text-[13px] text-muted">{unanswered === 0 ? 'All questions answered.' : `${unanswered} not answered yet.`}</p>
          <QuestionPalette
            items={items}
            current={index}
            answers={section.answers}
            flagged={flagged}
            redGreen={alongBottom}
            onGo={(i) => {
              setPaletteOpen(false);
              onGo(i);
            }}
          />
        </Dialog>
        {confirmDialog}
      </div>
    );
  }

  /* ------------------------------ Laptop layout ------------------------------ */

  const question = (
    <div className="px-9 py-8 short:py-6">
      {questionHeader}
      {prompt}
      <div className="mt-6">{options}</div>
      {nav}
    </div>
  );

  const body =
    category === 'verbal' || category === 'numerical' ? (
      <div
        className={`grid h-full ${
          alongBottom && category === 'numerical' ? 'grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)_268px]' : 'grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)]'
        }`}
      >
        <section aria-label={category === 'verbal' ? 'Passage' : 'Data'} className="min-h-0 overflow-y-auto border-r border-line bg-paper">
          <div className="px-9 py-8 short:py-6">{category === 'verbal' ? passage : <ExhibitList exhibits={item.group.exhibits ?? []} />}</div>
        </section>
        <section aria-label="Question" className="min-h-0 overflow-y-auto">
          {question}
        </section>
        {alongBottom && category === 'numerical' && (
          <aside className="min-h-0 overflow-y-auto border-l border-line bg-paper px-5 py-6">
            <Calculator />
          </aside>
        )}
      </div>
    ) : category === 'general' ? (
      <div className="h-full overflow-y-auto">
        <div className="mx-auto max-w-[760px]">{question}</div>
      </div>
    ) : (
      <div className="h-full overflow-y-auto">
        <div className={`mx-auto px-10 ${alongBottom ? 'max-w-[900px] py-6 short:max-w-[840px]' : 'max-w-[980px] py-8 short:py-6'}`}>
          {questionHeader}
          <p className="mt-3 text-[19px] font-semibold">{q.prompt}</p>
          <Sequence figures={q.sequence ?? []} className={`grid-cols-6 gap-3 ${alongBottom ? 'mt-4' : 'mt-6'}`} />
          <p className={`mb-3 text-[15px] font-semibold ${alongBottom ? 'mt-6' : 'mt-8'}`}>Choose your answer</p>
          {options}
          {nav}
        </div>
      </div>
    );

  const leftToAnswer = <p className="tabular mb-3 text-[13px] text-muted">{unanswered === 0 ? 'All questions answered.' : `${unanswered} not answered yet.`}</p>;

  return (
    <div className="flex h-screen flex-col bg-canvas">
      <header className="relative z-10 shrink-0 border-b border-line bg-paper">
        <div className="flex h-[68px] items-center gap-6 px-6">
          <Brand compact />
          <span className="h-7 w-px bg-line" aria-hidden />
          <div className="min-w-0">
            <p className="truncate text-[15px] font-semibold leading-tight">{title}</p>
            <p className="text-[13px] leading-tight text-muted">{place ? `${place}, ${level}` : `${level} difficulty`}</p>
          </div>
          <div className="ml-auto flex items-center gap-8">
            <div className="text-right text-[13px] leading-tight">
              <p className="text-muted">Candidate</p>
              <p className="max-w-[220px] truncate font-semibold text-ink">{attempt.candidate}</p>
            </div>
            <div className="text-right text-[13px] leading-tight">
              <p className="text-muted">Progress</p>
              <p className="tabular font-semibold text-ink">
                {answered} of {items.length} answered
              </p>
            </div>
            {timeBox}
          </div>
        </div>
        {timeBar}
      </header>
      {notice}

      {alongBottom ? (
        <>
          <main className="min-h-0 flex-1 overflow-hidden">{body}</main>
          <footer className="shrink-0 border-t border-line-strong bg-paper px-6 py-3">
            <QuestionPalette items={items} current={index} answers={section.answers} flagged={flagged} onGo={onGo} layout="row" redGreen />
            <div className="mt-3 flex items-center gap-3">
              {!last && (
                <button type="button" className="btn btn-secondary" onClick={() => setConfirming(true)}>
                  {finishLabel}
                </button>
              )}
              <PaletteKey compact redGreen className="ml-2 flex gap-5 text-[12.5px] text-ink-soft" />
              <div className="ml-auto flex items-center gap-3">
                {markButton}
                {previousButton}
                {nextButton}
              </div>
            </div>
          </footer>
        </>
      ) : (
        <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_290px]">
          <main className="min-h-0 overflow-hidden">{body}</main>
          {category === 'numerical' ? (
            // With the calculator, the sidebar scrolls as one column so neither part squeezes the other.
            <aside className="flex min-h-0 flex-col overflow-y-auto border-l border-line bg-paper">
              <div className="shrink-0 px-5 pt-4 pb-3">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <p className="text-[14px] font-semibold">Questions</p>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => setConfirming(true)}>
                    Submit test
                  </button>
                </div>
                <QuestionPalette items={items} current={index} answers={section.answers} flagged={flagged} onGo={onGo} layout="compact" />
              </div>
              <div className="shrink-0 border-t border-line px-5 py-3">
                <Calculator />
              </div>
            </aside>
          ) : (
            <aside className="flex min-h-0 flex-col border-l border-line bg-paper">
              <div className="min-h-0 flex-1 overflow-y-auto p-6">
                <p className="mb-4 text-[14px] font-semibold">Questions</p>
                <QuestionPalette items={items} current={index} answers={section.answers} flagged={flagged} onGo={onGo} />
              </div>
              <div className="border-t border-line p-6">
                {leftToAnswer}
                <button type="button" className="btn btn-primary w-full" onClick={() => setConfirming(true)}>
                  Submit test
                </button>
              </div>
            </aside>
          )}
        </div>
      )}
      {confirmDialog}
    </div>
  );
}

/** The row of figures, with a question mark where one is missing. */
function Sequence({ figures, className }: { figures: (Figure | null)[]; className: string }) {
  return (
    <div className={`grid ${className}`}>
      {figures.map((f, i) => (
        <div key={i} className="aspect-square rounded-[6px] border-2 border-ink bg-paper p-1 lg:p-1.5">
          {f ? (
            <FigureView figure={f} label={`Figure ${i + 1} of the sequence`} />
          ) : (
            <div
              className="flex h-full items-center justify-center bg-[repeating-linear-gradient(135deg,#f3f4f5_0_6px,#fff_6px_12px)] text-[32px] font-semibold text-ink lg:text-[40px]"
              aria-label="Missing figure"
            >
              ?
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/** Tells screen-reader users when five minutes and one minute remain. */
function TimeAnnouncer({ remaining }: { remaining: number }) {
  const [message, setMessage] = useState('');
  const said = useRef<Set<string>>(new Set());
  useEffect(() => {
    const say = (key: string, text: string) => {
      if (said.current.has(key)) return;
      said.current.add(key);
      setMessage(text);
    };
    if (remaining <= ONE_MIN && remaining > 0) say('1', 'One minute remaining.');
    else if (remaining <= FIVE_MIN && remaining > ONE_MIN) say('5', 'Five minutes remaining.');
  }, [remaining]);
  return (
    <p className="sr-only" aria-live="polite">
      {message}
    </p>
  );
}
