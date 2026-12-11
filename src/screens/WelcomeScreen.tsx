import { BookOpenText, ChartColumn, Shapes } from 'lucide-react';
import { useRef, useState } from 'react';
import { ASSESSMENTS } from '../data/assessments';
import { verbalGroups } from '../data/verbalQuestions';
import { hasQuestions } from '../lib/engine';
import { SiteFooter, TopBar } from '../components/Brand';
import type { Category } from '../types';

const ICONS: Record<Category, typeof BookOpenText> = {
  verbal: BookOpenText,
  numerical: ChartColumn,
  abstract: Shapes,
};

const verbalStatements = verbalGroups.reduce((s, g) => s + g.questions.length, 0);

const BANK: Record<Category, string> = {
  verbal: `${verbalGroups.length} passages, ${verbalStatements} statements. Passages you have not seen come first.`,
  numerical: 'A new set of tables and charts is generated for every attempt.',
  abstract: 'New figure patterns are generated for every attempt.',
};

interface Props {
  name: string;
  onNameChange: (name: string) => void;
  onChoose: (category: Category) => void;
  onHome: () => void;
}

export function WelcomeScreen({ name, onNameChange, onChoose, onHome }: Props) {
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);

  const choose = (id: Category) => {
    if (name.trim().length < 2) {
      setError('Enter your name first. It appears on your results.');
      input.current?.focus();
      return;
    }
    onChoose(id);
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <TopBar onHome={onHome} />
      <main className="mx-auto grid w-full max-w-[1200px] flex-1 grid-cols-1 gap-12 px-4 sm:px-8 py-8 sm:py-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:py-20">
        <section className="max-w-[460px]">
          <h1 className="text-[32px] font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-[40px] lg:text-[46px]">Welcome to AptitudeLab</h1>
          <p className="mt-5 text-[18px] leading-relaxed text-ink-soft">
            Improve your aptitude test performance through timed practice. The format follows the Dragnet entry-level test: verbal, numerical and abstract
            reasoning, with no negative marking. Numerical tests include a basic on-screen calculator.
          </p>
          <ol className="mt-10 space-y-5 border-t border-line pt-8">
            {[
              ['Enter your name', 'No account, email or password.'],
              ['Choose an assessment and difficulty', 'Easy, Normal, Hard or Extreme.'],
              ['Answer against the clock', 'The test submits itself when time runs out.'],
              ['Review every answer', 'See the correct answer and a worked solution for each question.'],
            ].map(([title, body], i) => (
              <li key={title} className="flex gap-4">
                <span className="tabular flex size-7 shrink-0 items-center justify-center rounded-full border border-ink text-[13px] font-semibold">{i + 1}</span>
                <div>
                  <p className="font-semibold text-ink">{title}</p>
                  <p className="text-[15px] text-muted">{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="panel p-5 sm:p-8" aria-labelledby="start-heading">
          <h2 id="start-heading" className="sr-only">
            Start practising
          </h2>
          <label htmlFor="candidate" className="block text-[15px] font-semibold text-ink">
            Your full name
          </label>
          <input
            id="candidate"
            ref={input}
            value={name}
            onChange={(e) => {
              onNameChange(e.target.value);
              if (error) setError('');
            }}
            onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
            autoComplete="name"
            maxLength={60}
            placeholder="e.g. Adaeze Okafor"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'name-error' : 'name-hint'}
            className={`mt-2 h-12 w-full rounded-[6px] border bg-paper px-4 text-[16px] outline-none transition-colors placeholder:text-[#9a9ea6] focus:border-ink focus:ring-2 focus:ring-ink/10 ${error ? 'border-wrong' : 'border-line-strong'}`}
          />
          {error ? (
            <p id="name-error" className="mt-2 text-[14px] font-medium text-wrong" role="alert">
              {error}
            </p>
          ) : (
            <p id="name-hint" className="mt-2 text-[14px] text-muted">
              Used only on your results page. It stays in this browser.
            </p>
          )}

          <p className="mt-9 text-[15px] font-semibold text-ink">Choose an assessment</p>
          <ul className="mt-3 space-y-3">
            {ASSESSMENTS.map((a) => {
              const Icon = ICONS[a.id];
              const available = hasQuestions(a.id);
              return (
                <li key={a.id}>
                  <button
                    type="button"
                    disabled={!available}
                    onClick={() => choose(a.id)}
                    className="group grid w-full grid-cols-[auto_1fr] items-start gap-x-4 gap-y-2 rounded-[8px] border border-line bg-paper p-4 text-left sm:grid-cols-[auto_1fr_auto] sm:gap-5 sm:p-5 transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <span className="flex size-11 items-center justify-center rounded-[8px] border border-line text-ink transition-colors group-hover:border-ink group-hover:bg-ink group-hover:text-white">
                      <Icon className="size-5" strokeWidth={1.8} aria-hidden />
                    </span>
                    <span>
                      <span className="block text-[17px] font-semibold text-ink">{a.title}</span>
                      <span className="mt-1 block text-[14.5px] leading-relaxed text-ink-soft">{a.description}</span>
                      <span className="mt-2 block text-[13px] text-muted">{available ? BANK[a.id] : 'No questions are available for this assessment yet.'}</span>
                    </span>
                    <span className="tabular col-start-2 text-[13px] leading-5 text-muted sm:col-start-3 sm:row-start-1 sm:text-right">
                      <span className="font-semibold text-ink sm:block">{a.durationMinutes} min</span>
                      <span className="sm:hidden">, </span>
                      {a.questionCount} questions
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
