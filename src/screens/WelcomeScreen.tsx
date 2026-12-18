import { ClipboardList, FileText, Timer, type LucideIcon } from 'lucide-react';
import { useRef, useState } from 'react';
import { TRACKS, testShape, testsIn } from '../data/assessments';
import { SiteFooter, TopBar } from '../components/Brand';
import { ChoiceCard } from '../components/ChoiceCard';
import { TestCountdown } from '../components/TestCountdown';
import { duration } from '../lib/format';
import type { Track } from '../types';

const ICONS: Record<Track, LucideIcon> = { dragnet: FileText, last: ClipboardList, mock: Timer };

const mock = testShape(testsIn('mock')[0], 'normal');
const META: Record<Track, [string, string]> = {
  dragnet: ['3 subjects', 'Easy to Extreme'],
  last: ['3 subjects', 'Easy to Extreme'],
  mock: [duration(mock.durationMs), `${mock.questionCount} questions`],
};

interface Props {
  name: string;
  onNameChange: (name: string) => void;
  onChoose: (track: Track) => void;
  onHome: () => void;
  onScores: () => void;
}

export function WelcomeScreen({ name, onNameChange, onChoose, onHome, onScores }: Props) {
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);

  const choose = (id: Track) => {
    if (name.trim().length < 2) {
      setError('Enter your name first. It appears on your results.');
      input.current?.focus();
      return;
    }
    onChoose(id);
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <TopBar onHome={onHome} onScores={onScores} />
      {/* Laptops: introduction and steps on the left, form on the right. Phones: the form comes before the steps. */}
      <main className="mx-auto grid w-full max-w-[1200px] flex-1 grid-cols-1 content-start gap-x-12 gap-y-8 px-4 sm:px-8 py-8 sm:py-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-[auto_1fr] lg:gap-y-10 lg:py-20">
        <section className="max-w-[460px]">
          <h1 className="text-[32px] font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-[40px] lg:text-[46px]">Welcome to AptitudeLab</h1>
          <p className="mt-5 text-[18px] leading-relaxed text-ink-soft">
            Timed practice for your aptitude test. Work in the style of the Dragnet past questions, in the format of the last test, or sit a full mock with
            three sections. Every test is different, and nothing is deducted for a wrong answer.
          </p>
          <TestCountdown />
        </section>

        <section className="order-last max-w-[460px] border-t border-line pt-8 lg:order-none lg:col-start-1 lg:row-start-2" aria-label="How it works">
          <ol className="space-y-5">
            {[
              ['Enter your name', 'No account, email or password.'],
              ['Choose a test and a subject', 'Dragnet past-question style, last test format, or a full mock.'],
              ['Choose a difficulty', 'From Easy to Extreme. Mock tests start at Normal.'],
              ['Answer against the clock', 'The test submits itself when time runs out.'],
              ['Work on your weak areas', 'See why each answer is right, where your time went, and practise the topics you missed.'],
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

        <section className="panel self-start p-5 sm:p-8 lg:col-start-2 lg:row-span-2 lg:row-start-1" aria-labelledby="start-heading">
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

          <p className="mt-9 text-[15px] font-semibold text-ink">Choose a test</p>
          <ul className="mt-3 space-y-3">
            {TRACKS.map((t) => (
              <li key={t.id}>
                <ChoiceCard icon={ICONS[t.id]} title={t.title} description={t.description} meta={META[t.id]} onClick={() => choose(t.id)} />
              </li>
            ))}
          </ul>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
