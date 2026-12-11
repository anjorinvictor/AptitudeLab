import { ArrowLeft, Check } from 'lucide-react';
import { useState } from 'react';
import { DIFFICULTIES, assessmentById, testShape } from '../data/assessments';
import { SiteFooter, TopBar } from '../components/Brand';
import { duration } from '../lib/format';
import type { Category, Difficulty } from '../types';

interface Props {
  category: Category;
  initial?: Difficulty;
  onBack: () => void;
  onContinue: (d: Difficulty) => void;
  onHome: () => void;
}

export function DifficultyScreen({ category, initial = 'normal', onBack, onContinue, onHome }: Props) {
  const a = assessmentById(category);
  const [picked, setPicked] = useState<Difficulty>(initial);

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <TopBar onHome={onHome} />
      <main className="mx-auto w-full max-w-[880px] flex-1 px-4 sm:px-8 py-8 sm:py-14">
        <button type="button" onClick={onBack} className="btn btn-ghost btn-sm -ml-3 text-ink-soft">
          <ArrowLeft className="size-4" aria-hidden /> Change assessment
        </button>
        <h1 className="mt-4 text-[32px] font-semibold leading-tight tracking-[-0.015em]">Choose a difficulty</h1>
        <p className="mt-2 text-[16px] text-ink-soft">{a.title}</p>

        <fieldset className="mt-8">
          <legend className="sr-only">Difficulty</legend>
          <div className="overflow-hidden rounded-[10px] border border-line bg-paper">
            {DIFFICULTIES.map((d) => {
              const shape = testShape(a, d.id);
              const selected = picked === d.id;
              return (
                <label
                  key={d.id}
                  className={`relative grid cursor-pointer grid-cols-[auto_1fr_auto] items-center gap-5 border-b border-line px-6 py-5 last:border-b-0 transition-colors ${selected ? 'bg-[#f6f7f8]' : 'hover:bg-[#fafafa]'}`}
                >
                  {selected && <span className="absolute inset-y-0 left-0 w-[3px] bg-ink" aria-hidden />}
                  <input type="radio" name="difficulty" value={d.id} checked={selected} onChange={() => setPicked(d.id)} className="peer sr-only" />
                  <span
                    className={`flex size-5 items-center justify-center rounded-full border-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink ${selected ? 'border-ink bg-ink' : 'border-line-strong'}`}
                    aria-hidden
                  >
                    {selected && <Check className="size-3 text-white" strokeWidth={3.5} />}
                  </span>
                  <span>
                    <span className="block text-[17px] font-semibold">{d.label}</span>
                    <span className="mt-0.5 block text-[14.5px] leading-relaxed text-ink-soft">{d.summary}</span>
                  </span>
                  <span className="tabular text-right text-[14px] leading-5">
                    <span className="block font-semibold">{shape.questionCount} questions</span>
                    <span className="text-muted">{duration(shape.durationMs)}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-8 flex justify-end">
          <button type="button" className="btn btn-primary min-w-[200px]" onClick={() => onContinue(picked)}>
            Continue to instructions
          </button>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
