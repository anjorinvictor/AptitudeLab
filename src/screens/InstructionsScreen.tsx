import { ArrowLeft } from 'lucide-react';
import { LEVEL_LABEL, sectionShape, testById, testShape } from '../data/assessments';
import { SiteFooter, TopBar } from '../components/Brand';
import { duration } from '../lib/format';
import type { Bank, Difficulty, TestConfig, TestId } from '../types';

/** What each kind of question looks like, and the best way to tackle it. */
const FORMAT_NOTE: Record<Bank, string> = {
  statements:
    'Each passage is followed by statements. Decide whether each statement is True, False or Cannot say, using only the information in the passage. Choose Cannot say when the passage does not give enough information.',
  sets: 'Each set of questions is based on a table or chart, shown beside the question. Work out the answer, using the calculator in the sidebar if you need it, and choose the matching option.',
  figures: 'Each question shows a sequence of figures that follows one or more rules. Work out the rules and choose the figure that comes next or fills the gap.',
  'mixed-figures': 'Each question shows a sequence of figures that follows one or more rules. Work out the rules and choose the figure that comes next or fills the gap.',
  comprehension:
    'Each question comes with a short passage and four options. Read the question first, then look for the answer in the passage. Nearly every question has a new passage, so reading each passage in full before the question will cost you time.',
  quick: 'Each question is about a pie chart, a bar chart or a line graph, with five options. Read the question first, then take only the figures you need from the chart. An on-screen calculator is provided.',
  general: 'Short questions on Nigeria, Africa, the world, science, energy and sport, with four options each. If you do not know an answer, make your best guess and move on.',
};

function rulesFor(test: TestConfig): string[] {
  const mock = test.sections.length > 1;
  const numerical = test.sections.some((s) => s.category === 'numerical');
  return [
    'Read each question carefully.',
    'Answer as many questions as possible within the allotted time.',
    'Every question carries equal marks.',
    'There is no negative marking, so it is worth answering every question.',
    numerical
      ? `You may use the on-screen calculator (add, subtract, multiply, divide)${mock ? ' in the numerical section' : ''}. Do not use any other calculator.`
      : 'Do not use a calculator.',
    'Do not use AI tools, ChatGPT or any other outside help.',
    'Do not use your mobile phone or another device to find answers.',
    'Do not consult books, notes or other materials.',
    'Work on your own.',
    'The timer starts when you press Start assessment and cannot be paused. It keeps running if you switch tabs.',
    ...(mock
      ? [
          'When the time for a section runs out, the next section opens by itself. After the last section the test submits itself.',
          'Within a section you can move between questions and change your answers. Once a section is finished, you cannot go back to it.',
        ]
      : ['The test submits itself when time runs out.', 'You can move between questions and change your answers before you submit.']),
    'Your answers are marked when you submit, and you can then review every question.',
  ];
}

interface Props {
  testId: TestId;
  difficulty: Difficulty;
  onBack: () => void;
  onStart: () => void;
  onHome: () => void;
  onScores: () => void;
}

export function InstructionsScreen({ testId, difficulty, onBack, onStart, onHome, onScores }: Props) {
  const test = testById(testId);
  const mock = test.sections.length > 1;
  const shape = testShape(test, difficulty);
  const facts: [string, string][] = [
    ['Difficulty', LEVEL_LABEL[difficulty]],
    ...(mock ? ([['Sections', String(test.sections.length)]] as [string, string][]) : []),
    ['Questions', String(shape.questionCount)],
    ['Time allowed', duration(shape.durationMs)],
    ...(mock ? [] : ([['Format', test.sections[0].format]] as [string, string][])),
    ['Marking', '1 mark per correct answer'],
  ];

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <TopBar onHome={onHome} onScores={onScores} />
      <main className="mx-auto grid w-full max-w-[1100px] flex-1 grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_320px] px-4 sm:px-8 py-8 sm:py-14">
        <section>
          <button type="button" onClick={onBack} className="btn btn-ghost btn-sm -ml-3 text-ink-soft">
            <ArrowLeft className="size-4" aria-hidden /> Change difficulty
          </button>
          <h1 className="mt-4 text-[32px] font-semibold leading-tight tracking-[-0.015em]">Before you start</h1>
          {mock ? (
            <>
              <p className="mt-3 max-w-[62ch] text-[16px] leading-relaxed text-ink-soft">
                This mock test has three sections, taken one after the other in one sitting. Each section has its own timer.
              </p>
              <ol className="mt-6 divide-y divide-line rounded-[10px] border border-line bg-paper">
                {test.sections.map((s, i) => {
                  const part = sectionShape(s, difficulty);
                  return (
                    <li key={s.title} className="grid grid-cols-[auto_1fr] gap-x-4 px-5 py-5 sm:px-6">
                      <span className="tabular flex size-7 items-center justify-center rounded-full border border-ink text-[13px] font-semibold">{i + 1}</span>
                      <div>
                        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                          <h2 className="text-[17px] font-semibold">{s.title}</h2>
                          <p className="tabular text-[14px] text-muted">
                            <span className="font-semibold text-ink">{part.questionCount} questions</span>, {duration(part.durationMs)}
                          </p>
                        </div>
                        <p className="mt-1.5 text-[15px] leading-relaxed text-ink-soft">{FORMAT_NOTE[s.bank]}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </>
          ) : (
            <p className="mt-3 max-w-[62ch] text-[16px] leading-relaxed text-ink-soft">{FORMAT_NOTE[test.sections[0].bank]}</p>
          )}

          <ol className={`divide-y divide-line rounded-[10px] border border-line bg-paper ${mock ? 'mt-6' : 'mt-8'}`}>
            {rulesFor(test).map((rule, i) => (
              <li key={rule} className="flex gap-4 px-5 py-3.5 text-[15px] leading-relaxed sm:px-6">
                <span className="tabular w-6 shrink-0 text-right font-semibold text-muted">{i + 1}.</span>
                <span>{rule}</span>
              </li>
            ))}
          </ol>
          <p className="mt-4 max-w-[62ch] text-[13.5px] leading-relaxed text-muted">
            These rules work on trust. AptitudeLab cannot see whether you use a calculator, a phone or other help; it is a practice tool, not an invigilated
            exam. You only get an honest picture of where you stand if you follow them.
          </p>
        </section>

        <aside className="self-start">
          <div className="panel p-5 sm:p-6 lg:sticky lg:top-8">
            <h2 className="text-[18px] font-semibold">{mock ? 'Full mock test' : test.title}</h2>
            <dl className="mt-5 space-y-3 text-[15px]">
              {facts.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-line pb-3 last:border-0 last:pb-0">
                  <dt className="text-muted">{k}</dt>
                  <dd className="tabular text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <button type="button" className="btn btn-primary mt-6 w-full" onClick={onStart}>
              Start assessment
            </button>
            <p className="mt-3 text-center text-[13px] text-muted">The timer starts as soon as you press Start.</p>
            {test.track !== 'dragnet' && (
              <div className="mt-6 rounded-[8px] bg-canvas px-4 py-3 text-[13px] leading-relaxed text-ink-soft">
                <p className="font-semibold text-ink">Numbers along the bottom</p>
                <p className="mt-1.5 flex items-center gap-2">
                  <span className="size-3.5 rounded-[3px] border border-wrong bg-wrong-soft" aria-hidden /> Red: unanswered
                </p>
                <p className="mt-1 flex items-center gap-2">
                  <span className="size-3.5 rounded-[3px] bg-answered" aria-hidden /> Green: answered
                </p>
              </div>
            )}
            <div className="mt-4 hidden rounded-[8px] bg-canvas px-4 py-3 text-[13px] leading-relaxed text-ink-soft lg:block">
              <p className="font-semibold text-ink">Keyboard shortcuts</p>
              <p className="mt-1">
                <Kbd>1</Kbd>–<Kbd>5</Kbd> choose an option, <Kbd>←</Kbd> <Kbd>→</Kbd> previous or next question, <Kbd>M</Kbd> mark for review.
              </p>
            </div>
          </div>
        </aside>
      </main>
      <SiteFooter />
    </div>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return <kbd className="mx-0.5 inline-flex min-w-[1.5em] items-center justify-center rounded border border-line-strong bg-paper px-1 font-sans text-[12px] font-semibold text-ink">{children}</kbd>;
}
