import { ArrowLeft } from 'lucide-react';
import { assessmentById, difficultyById, testShape } from '../data/assessments';
import { SiteFooter, TopBar } from '../components/Brand';
import { duration } from '../lib/format';
import type { Category, Difficulty } from '../types';

const RULES = [
  'Read each question carefully.',
  'Answer as many questions as possible within the allotted time.',
  'Every question carries equal marks.',
  'There is no negative marking, so it is worth answering every question.',
  'Do not use AI tools, ChatGPT or any other outside help.',
  'Do not use your mobile phone or another device to find answers.',
  'Do not consult books, notes or other materials.',
  'Work on your own.',
  'The timer starts when you press Start assessment and cannot be paused. It keeps running if you switch tabs.',
  'The test submits itself when time runs out.',
  'You can move between questions and change your answers before you submit.',
  'Your answers are marked when you submit, and you can then review every question.',
];

const FORMAT_NOTE: Record<Category, string> = {
  verbal:
    'Each passage is followed by statements. Decide whether each statement is True, False or Cannot say, using only the information in the passage. Choose Cannot say when the passage does not give enough information.',
  numerical: 'Each set of questions is based on a table or chart, shown beside the question. Work out the answer, using the calculator in the sidebar if you need it, and choose the matching option.',
  abstract: 'Each question shows a sequence of figures that follows one or more rules. Work out the rules and choose the figure that comes next or fills the gap.',
};

interface Props {
  category: Category;
  difficulty: Difficulty;
  onBack: () => void;
  onStart: () => void;
  onHome: () => void;
}

export function InstructionsScreen({ category, difficulty, onBack, onStart, onHome }: Props) {
  const a = assessmentById(category);
  const rules = [
    ...RULES.slice(0, 4),
    category === 'numerical'
      ? 'You may use the on-screen calculator (add, subtract, multiply, divide). Do not use any other calculator.'
      : 'Do not use a calculator.',
    ...RULES.slice(4),
  ];
  const d = difficultyById(difficulty);
  const shape = testShape(a, difficulty);

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <TopBar onHome={onHome} />
      <main className="mx-auto grid w-full max-w-[1100px] flex-1 grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_320px] px-4 sm:px-8 py-8 sm:py-14">
        <section>
          <button type="button" onClick={onBack} className="btn btn-ghost btn-sm -ml-3 text-ink-soft">
            <ArrowLeft className="size-4" aria-hidden /> Change difficulty
          </button>
          <h1 className="mt-4 text-[32px] font-semibold leading-tight tracking-[-0.015em]">Before you start</h1>
          <p className="mt-3 max-w-[62ch] text-[16px] leading-relaxed text-ink-soft">{FORMAT_NOTE[category]}</p>

          <ol className="mt-8 divide-y divide-line rounded-[10px] border border-line bg-paper">
            {rules.map((rule, i) => (
              <li key={rule} className="flex gap-4 px-6 py-3.5 text-[15px] leading-relaxed">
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
            <h2 className="text-[18px] font-semibold">{a.title}</h2>
            <dl className="mt-5 space-y-3 text-[15px]">
              {[
                ['Difficulty', d.label],
                ['Questions', String(shape.questionCount)],
                ['Time allowed', duration(shape.durationMs)],
                ['Format', a.format],
                ['Marking', '1 mark per correct answer'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-line pb-3 last:border-0 last:pb-0">
                  <dt className="text-muted">{k}</dt>
                  <dd className="tabular text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 rounded-[8px] bg-canvas px-4 py-3 text-[13px] leading-relaxed text-ink-soft">
              <p className="font-semibold text-ink">Keyboard shortcuts</p>
              <p className="mt-1">
                <Kbd>1</Kbd>–<Kbd>5</Kbd> choose an option, <Kbd>←</Kbd> <Kbd>→</Kbd> previous or next question, <Kbd>M</Kbd> mark for review.
              </p>
            </div>
            <button type="button" className="btn btn-primary mt-6 w-full" onClick={onStart}>
              Start assessment
            </button>
            <p className="mt-3 text-center text-[13px] text-muted">The timer starts as soon as you press Start.</p>
          </div>
        </aside>
      </main>
      <SiteFooter />
    </div>
  );
}

export function Kbd({ children }: { children: React.ReactNode }) {
  return <kbd className="mx-0.5 inline-flex min-w-[1.5em] items-center justify-center rounded border border-line-strong bg-paper px-1 font-sans text-[12px] font-semibold text-ink">{children}</kbd>;
}
