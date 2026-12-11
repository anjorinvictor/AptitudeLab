import { Calculator as CalculatorIcon, ChevronLeft, ChevronRight, Flag, LayoutGrid, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { assessmentById, difficultyById } from '../data/assessments';
import { Brand, LogoMark } from '../components/Brand';
import { Calculator } from '../components/Calculator';
import { Dialog } from '../components/Dialog';
import { ExhibitList } from '../components/exhibits/ExhibitView';
import { FigureView } from '../components/figures/FigureView';
import { OptionList } from '../components/OptionList';
import { QuestionPalette } from '../components/QuestionPalette';
import { useNow } from '../hooks/useNow';
import { useIsNarrow } from '../hooks/useIsNarrow';
import { clock } from '../lib/format';
import type { Attempt, TestItem } from '../types';

interface Props {
  attempt: Attempt;
  items: TestItem[];
  onAnswer: (questionId: string, optionId: string) => void;
  onToggleFlag: (questionId: string) => void;
  onGo: (index: number) => void;
  onSubmit: (auto: boolean) => void;
}

const FIVE_MIN = 5 * 60_000;
const ONE_MIN = 60_000;

export function AssessmentScreen({ attempt, items, onAnswer, onToggleFlag, onGo, onSubmit }: Props) {
  const now = useNow(250);
  const remaining = Math.max(0, attempt.endsAt - now);
  const total = attempt.endsAt - attempt.startedAt;
  const [confirming, setConfirming] = useState(false);
  const submitted = useRef(false);
  const narrow = useIsNarrow();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [calcOpen, setCalcOpen] = useState(false);

  const index = Math.min(attempt.currentIndex, items.length - 1);
  const item = items[index];
  const flagged = new Set(attempt.flagged);
  const answered = items.filter((i) => attempt.answers[i.question.id] !== undefined).length;
  const assessment = assessmentById(attempt.assessmentId);

  const submit = useCallback(
    (auto: boolean) => {
      if (submitted.current) return;
      submitted.current = true;
      onSubmit(auto);
    },
    [onSubmit],
  );

  // Auto-submit the moment time runs out.
  useEffect(() => {
    if (remaining <= 0) submit(true);
  }, [remaining, submit]);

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
      if (confirming || e.altKey || e.ctrlKey || e.metaKey) return;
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
        onToggleFlag(item.question.id);
      } else if (/^[1-9]$/.test(e.key)) {
        const opt = item.question.options[Number(e.key) - 1];
        if (opt) onAnswer(item.question.id, opt.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [confirming, index, items.length, item, onAnswer, onGo, onToggleFlag]);

  // Move focus to the question when it changes, for keyboard and screen-reader users.
  const questionHeading = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const lastGroup = useRef(items[index]?.group.id);
  useEffect(() => {
    const group = items[index]?.group.id;
    const sameGroup = lastGroup.current === group;
    lastGroup.current = group;
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (narrow) {
      // Phones: a new passage or data set starts from the top; the next
      // statement on the same passage jumps straight to the question.
      if (sameGroup && attempt.assessmentId === 'verbal') questionHeading.current?.scrollIntoView({ block: 'start' });
      else window.scrollTo({ top: 0 });
    }
    questionHeading.current?.focus({ preventScroll: true });
  }, [index]);

  const urgency = remaining <= ONE_MIN ? 'critical' : remaining <= FIVE_MIN ? 'warning' : 'normal';
  const q = item.question;
  const isFlagged = flagged.has(q.id);
  const category = attempt.assessmentId;
  const unanswered = items.length - answered;

  const nav = (
    <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-5">
      <button type="button" className="btn btn-secondary" onClick={() => onGo(index - 1)} disabled={index === 0}>
        <ChevronLeft className="size-4" aria-hidden /> Previous
      </button>
      <button
        type="button"
        onClick={() => onToggleFlag(q.id)}
        aria-pressed={isFlagged}
        className={`btn ${isFlagged ? 'border-review bg-review-soft text-review' : 'btn-ghost text-ink-soft'}`}
      >
        <Flag className="size-4" fill={isFlagged ? 'currentColor' : 'none'} aria-hidden />
        {isFlagged ? 'Marked for review' : 'Mark for review'}
      </button>
      {index < items.length - 1 ? (
        <button type="button" className="btn btn-primary" onClick={() => onGo(index + 1)}>
          Next <ChevronRight className="size-4" aria-hidden />
        </button>
      ) : (
        <button type="button" className="btn btn-primary" onClick={() => setConfirming(true)}>
          Finish and submit
        </button>
      )}
    </div>
  );

  const questionHeader = (
    <div className="flex items-baseline justify-between">
      <h2 ref={questionHeading} tabIndex={-1} className="scroll-mt-20 text-[15px] font-semibold text-ink outline-none">
        Question {item.number} <span className="font-normal text-muted">of {items.length}</span>
      </h2>
      {isFlagged && <span className="text-[13px] font-semibold text-review">Marked for review</span>}
    </div>
  );

  const confirmDialog = (
    <Dialog
      open={confirming}
      title="Are you sure you want to submit your assessment?"
      onClose={() => setConfirming(false)}
      actions={
        <>
          <button type="button" className="btn btn-secondary" onClick={() => setConfirming(false)} autoFocus>
            Continue assessment
          </button>
          <button type="button" className="btn btn-primary" onClick={() => submit(false)}>
            Submit assessment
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
      <p className="mt-2">You still have {clock(remaining)} left. Once you submit, you cannot change your answers.</p>
    </Dialog>
  );

  const sequence = (cols: string) => (
    <div className={`grid ${cols}`}>
      {q.sequence?.map((f, i) => (
        <div key={i} className="aspect-square rounded-[6px] border-2 border-ink bg-paper p-1">
          {f ? (
            <FigureView figure={f} label={`Figure ${i + 1} of the sequence`} />
          ) : (
            <div className="flex h-full items-center justify-center bg-[repeating-linear-gradient(135deg,#f3f4f5_0_6px,#fff_6px_12px)] text-[32px] font-semibold text-ink" aria-label="Missing figure">
              ?
            </div>
          )}
        </div>
      ))}
    </div>
  );

  /* ------------------------------ Phone layout ------------------------------ */
  if (narrow) {
    return (
      <div className="flex min-h-[100dvh] flex-col bg-canvas">
        <header className="sticky top-0 z-20 border-b border-line bg-paper">
          <div className="flex items-center gap-3 px-4 py-2.5">
            <LogoMark className="size-7 shrink-0 text-ink" />
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-[14px] font-semibold">{assessment.title}</p>
              <p className="tabular truncate text-[12px] text-muted">
                {difficultyById(attempt.difficulty).label}, {answered} of {items.length} answered
              </p>
            </div>
            <div
              className={`tabular shrink-0 rounded-[6px] px-2.5 py-1 text-right leading-none transition-colors ${
                urgency === 'critical' ? 'bg-wrong text-white' : urgency === 'warning' ? 'bg-review-soft text-warn' : 'text-ink'
              }`}
            >
              <span className={`block text-[10.5px] ${urgency === 'normal' ? 'text-muted' : ''}`}>Time left</span>
              <span className="mt-0.5 block text-[21px] font-semibold" aria-hidden>
                {clock(remaining)}
              </span>
            </div>
          </div>
          <div className="h-[3px] w-full bg-line" aria-hidden>
            <div
              className={`h-full transition-[width] duration-300 ease-linear ${urgency === 'critical' ? 'bg-wrong' : urgency === 'warning' ? 'bg-warn' : 'bg-ink'}`}
              style={{ width: `${(remaining / total) * 100}%` }}
            />
          </div>
          <TimeAnnouncer remaining={remaining} />
        </header>

        <main className={`mx-auto w-full max-w-[720px] flex-1 px-4 pt-4 ${calcOpen && category === 'numerical' ? 'pb-[420px]' : 'pb-28'}`}>
          {category === 'verbal' && (
            <section aria-label="Passage" className="rounded-[8px] border border-line bg-paper px-4 py-4">
              <h2 className="text-[12px] font-semibold text-muted">Passage</h2>
              <h3 className="mt-0.5 text-[17px] font-semibold">{item.group.title}</h3>
              <div className="passage mt-3 font-serif text-[16px] leading-[1.65] text-ink">
                {item.group.passage?.map((p, i) => <p key={i}>{p}</p>)}
              </div>
            </section>
          )}
          {category === 'numerical' && (
            <section aria-label="Data" className="rounded-[8px] border border-line bg-paper px-3 py-4">
              <ExhibitList exhibits={item.group.exhibits ?? []} />
            </section>
          )}

          <section aria-label="Question" className="mt-5">
            {questionHeader}
            {category === 'verbal' ? (
              <>
                <p className="mt-3 font-serif text-[19px] leading-snug text-ink">{q.prompt}</p>
                <p className="mt-2 text-[13px] text-muted">Using only the passage, is this statement true, false, or is there not enough information to say?</p>
              </>
            ) : (
              <p className="mt-3 text-[17px] font-medium leading-relaxed text-ink">{q.prompt}</p>
            )}
            {category === 'abstract' && <div className="mt-4">{sequence('grid-cols-3 gap-2 min-[480px]:grid-cols-6')}</div>}
            <div className="mt-5">
              {category === 'abstract' && <p className="mb-2 text-[14px] font-semibold">Choose your answer</p>}
              <OptionList name={q.id} options={q.options} selected={attempt.answers[q.id]} onSelect={(id) => onAnswer(q.id, id)} plain={category === 'verbal'} />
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

        {category === 'numerical' && calcOpen && (
          <div className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-30 border-t border-line-strong bg-paper shadow-[0_-12px_30px_-18px_rgba(15,17,21,0.45)]">
            <div className="relative mx-auto max-w-[420px] px-4 pt-3 pb-3">
              <button type="button" onClick={() => setCalcOpen(false)} className="absolute top-2 right-3 rounded p-1.5 text-muted hover:text-ink" aria-label="Close calculator">
                <X className="size-4" aria-hidden />
              </button>
              <Calculator />
            </div>
          </div>
        )}

        <nav aria-label="Question navigation" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)]">
          <div className="mx-auto flex max-w-[720px] items-center gap-2 px-3 py-2.5">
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
                Submit
              </button>
            )}
          </div>
        </nav>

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
                Submit test
              </button>
            </>
          }
        >
          <p className="tabular mb-3 text-[13px] text-muted">{unanswered === 0 ? 'All questions answered.' : `${unanswered} not answered yet.`}</p>
          <QuestionPalette
            items={items}
            current={index}
            answers={attempt.answers}
            flagged={flagged}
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

  return (
    <div className="flex h-screen flex-col bg-canvas">
      <header className="relative z-10 shrink-0 border-b border-line bg-paper">
        <div className="flex h-[68px] items-center gap-6 px-6">
          <Brand compact />
          <span className="h-7 w-px bg-line" aria-hidden />
          <div className="min-w-0">
            <p className="truncate text-[15px] font-semibold leading-tight">{assessment.title}</p>
            <p className="text-[13px] leading-tight text-muted">{difficultyById(attempt.difficulty).label} difficulty</p>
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
            <div
              className={`tabular flex min-w-[132px] flex-col items-end rounded-[8px] px-3 py-1.5 leading-tight transition-colors ${
                urgency === 'critical' ? 'bg-wrong text-white' : urgency === 'warning' ? 'bg-review-soft text-warn' : 'text-ink'
              }`}
            >
              <span className={`text-[12px] ${urgency === 'normal' ? 'text-muted' : ''}`}>Time left</span>
              <span className="text-[26px] font-semibold tracking-[-0.01em]" aria-hidden>
                {clock(remaining)}
              </span>
            </div>
          </div>
        </div>
        <div className="h-[3px] w-full bg-line" aria-hidden>
          <div
            className={`h-full transition-[width] duration-300 ease-linear ${urgency === 'critical' ? 'bg-wrong' : urgency === 'warning' ? 'bg-warn' : 'bg-ink'}`}
            style={{ width: `${(remaining / total) * 100}%` }}
          />
        </div>
        <TimeAnnouncer remaining={remaining} />
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_290px]">
        <main className="min-h-0 overflow-hidden">
          {category === 'abstract' ? (
            <div className="h-full overflow-y-auto">
              <div className="mx-auto max-w-[980px] px-10 py-8">
                {questionHeader}
                <p className="mt-3 text-[19px] font-semibold">{q.prompt}</p>
                <div className="mt-6 grid gap-3" style={{ gridTemplateColumns: `repeat(${q.sequence?.length ?? 6}, minmax(0, 1fr))` }}>
                  {q.sequence?.map((f, i) => (
                    <div key={i} className="aspect-square rounded-[6px] border-2 border-ink bg-paper p-1.5">
                      {f ? (
                        <FigureView figure={f} label={`Figure ${i + 1} of the sequence`} />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-[repeating-linear-gradient(135deg,#f3f4f5_0_6px,#fff_6px_12px)] text-[40px] font-semibold text-ink" aria-label="Missing figure">
                          ?
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <p className="mt-8 mb-3 text-[15px] font-semibold">Choose your answer</p>
                <OptionList name={q.id} options={q.options} selected={attempt.answers[q.id]} onSelect={(id) => onAnswer(q.id, id)} />
                {nav}
              </div>
            </div>
          ) : (
            <div className="grid h-full grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)]">
              <section aria-label={category === 'verbal' ? 'Passage' : 'Data'} className="min-h-0 overflow-y-auto border-r border-line bg-paper">
                <div className="px-9 py-8">
                  {category === 'verbal' ? (
                    <>
                      <h2 className="text-[13px] font-semibold text-muted">Passage</h2>
                      <h3 className="mt-1 text-[20px] font-semibold">{item.group.title}</h3>
                      <div className="passage mt-4 max-w-[64ch] font-serif text-[17.5px] leading-[1.7] text-ink">
                        {item.group.passage?.map((p, i) => <p key={i}>{p}</p>)}
                      </div>
                    </>
                  ) : (
                    <ExhibitList exhibits={item.group.exhibits ?? []} />
                  )}
                </div>
              </section>
              <section aria-label="Question" className="min-h-0 overflow-y-auto">
                <div className="px-9 py-8">
                  {questionHeader}
                  {category === 'verbal' ? (
                    <>
                      <p className="mt-4 font-serif text-[21px] leading-snug text-ink">{q.prompt}</p>
                      <p className="mt-3 text-[14px] text-muted">Using only the passage, is this statement true, false, or is there not enough information to say?</p>
                    </>
                  ) : (
                    <p className="mt-4 text-[18px] leading-relaxed text-ink">{q.prompt}</p>
                  )}
                  <div className="mt-6">
                    <OptionList name={q.id} options={q.options} selected={attempt.answers[q.id]} onSelect={(id) => onAnswer(q.id, id)} plain={category === 'verbal'} />
                  </div>
                  {nav}
                </div>
              </section>
            </div>
          )}
        </main>

        {/* With the calculator, the sidebar scrolls as one column so neither part squeezes the other. */}
        <aside className={`flex min-h-0 flex-col border-l border-line bg-paper ${category === 'numerical' ? 'overflow-y-auto' : ''}`}>
          <div className={category === 'numerical' ? 'shrink-0 px-5 pt-4 pb-3' : 'min-h-0 flex-1 overflow-y-auto p-6'}>
            {category === 'numerical' ? (
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="text-[14px] font-semibold">Questions</p>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => setConfirming(true)}>
                  Submit test
                </button>
              </div>
            ) : (
              <p className="mb-4 text-[14px] font-semibold">Questions</p>
            )}
            <QuestionPalette items={items} current={index} answers={attempt.answers} flagged={flagged} onGo={onGo} compact={category === 'numerical'} />
          </div>
          {category === 'numerical' && (
            <div className="shrink-0 border-t border-line px-5 py-3">
              <Calculator />
            </div>
          )}
          {/* Numerical tests show Submit beside the question numbers instead, to leave room for the calculator. */}
          <div className={`border-t border-line p-6 ${category === 'numerical' ? 'hidden' : ''}`}>
            <p className="tabular mb-3 text-[13px] text-muted">
              {unanswered === 0 ? 'All questions answered.' : `${unanswered} not answered yet.`}
            </p>
            <button type="button" className="btn btn-primary w-full" onClick={() => setConfirming(true)}>
              Submit test
            </button>
          </div>
        </aside>
      </div>

      <Dialog
        open={confirming}
        title="Are you sure you want to submit your assessment?"
        onClose={() => setConfirming(false)}
        actions={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setConfirming(false)} autoFocus>
              Continue assessment
            </button>
            <button type="button" className="btn btn-primary" onClick={() => submit(false)}>
              Submit assessment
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
        <p className="mt-2">You still have {clock(remaining)} left. Once you submit, you cannot change your answers.</p>
      </Dialog>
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
