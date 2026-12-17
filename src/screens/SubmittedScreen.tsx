import { Check } from 'lucide-react';

interface Props {
  answered: number;
  total: number;
  /** The last section ran out of time, so the test was submitted for the candidate. */
  auto: boolean;
  onContinue: () => void;
}

/** The message the test invitation tells candidates to look out for at the end. */
export function SubmittedScreen({ answered, total, auto, onContinue }: Props) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-6">
      <div className="panel w-full max-w-md p-8 text-center sm:p-10" role="status">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-answered text-white">
          <Check className="size-7" strokeWidth={3} aria-hidden />
        </span>
        <h1 className="mt-6 text-[24px] font-semibold leading-snug tracking-[-0.01em]">Test Submitted Successfully</h1>
        <p className="tabular mt-3 text-[16px] text-ink-soft">
          {auto && 'Time ran out, so the test was submitted for you. '}You answered {answered} of {total} questions.
        </p>
        <button type="button" className="btn btn-primary mt-7 w-full" onClick={onContinue} autoFocus>
          See your results
        </button>
      </div>
    </main>
  );
}
