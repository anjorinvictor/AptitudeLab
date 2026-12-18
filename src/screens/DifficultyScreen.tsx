import { ArrowLeft, Check } from 'lucide-react';
import { useState } from 'react';
import { LEVEL_LABEL, levelSummary, testById, testShape, trackById } from '../data/assessments';
import { SiteFooter, TopBar } from '../components/Brand';
import { duration } from '../lib/format';
import type { Difficulty, TestId } from '../types';

interface Props {
  testId: TestId;
  initial?: Difficulty;
  onBack: () => void;
  onContinue: (d: Difficulty) => void;
  onHome: () => void;
  onScores: () => void;
}

export function DifficultyScreen({ testId, initial = 'normal', onBack, onContinue, onHome, onScores }: Props) {
  const test = testById(testId);
  const [picked, setPicked] = useState<Difficulty>(initial);

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <TopBar onHome={onHome} onScores={onScores} />
      <main className="mx-auto w-full max-w-[880px] flex-1 px-4 sm:px-8 py-8 sm:py-14">
        <button type="button" onClick={onBack} className="btn btn-ghost btn-sm -ml-3 text-ink-soft">
          <ArrowLeft className="size-4" aria-hidden /> {test.track === 'mock' ? 'Change mock test' : 'Change subject'}
        </button>
        <h1 className="mt-4 text-[32px] font-semibold leading-tight tracking-[-0.015em]">Choose a difficulty</h1>
        <p className="mt-2 text-[16px] text-ink-soft">
          {trackById(test.track).title}: {test.title}
        </p>

        <fieldset className="mt-8">
          <legend className="sr-only">Difficulty</legend>
          <div className="overflow-hidden rounded-[10px] border border-line bg-paper">
            {test.levels.map((d) => {
              const shape = testShape(test, d);
              const selected = picked === d;
              return (
                <label
                  key={d}
                  className={`relative grid cursor-pointer grid-cols-[auto_1fr] items-center gap-x-5 gap-y-1.5 border-b border-line px-5 py-5 last:border-b-0 transition-colors sm:grid-cols-[auto_1fr_auto] sm:px-6 ${selected ? 'bg-[#f6f7f8]' : 'hover:bg-[#fafafa]'}`}
                >
                  {selected && <span className="absolute inset-y-0 left-0 w-[3px] bg-ink" aria-hidden />}
                  <input type="radio" name="difficulty" value={d} checked={selected} onChange={() => setPicked(d)} className="peer sr-only" />
                  <span
                    className={`flex size-5 items-center justify-center rounded-full border-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink ${selected ? 'border-ink bg-ink' : 'border-line-strong'}`}
                    aria-hidden
                  >
                    {selected && <Check className="size-3 text-white" strokeWidth={3.5} />}
                  </span>
                  <span>
                    <span className="block text-[17px] font-semibold">{LEVEL_LABEL[d]}</span>
                    <span className="mt-0.5 block text-[14.5px] leading-relaxed text-ink-soft">{levelSummary(test, d)}</span>
                  </span>
                  <span className="tabular col-start-2 text-[14px] leading-5 sm:col-start-3 sm:text-right">
                    <span className="font-semibold sm:block">{shape.questionCount} questions</span>
                    <span className="sm:hidden">, </span>
                    <span className="text-muted">{duration(shape.durationMs)}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-8 flex justify-end">
          <button type="button" className="btn btn-primary w-full sm:w-auto sm:min-w-[200px]" onClick={() => onContinue(picked)}>
            Continue to instructions
          </button>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
