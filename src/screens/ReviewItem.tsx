import { Check, Minus, X } from 'lucide-react';
import { FigureView } from '../components/figures/FigureView';
import { duration } from '../lib/format';
import type { Question, QuestionStatus } from '../types';

const STATUS: Record<QuestionStatus, { label: string; cls: string; Icon: typeof Check }> = {
  correct: { label: 'Correct', cls: 'bg-answered-soft text-answered', Icon: Check },
  incorrect: { label: 'Incorrect', cls: 'bg-wrong-soft text-wrong', Icon: X },
  unanswered: { label: 'Unanswered', cls: 'bg-[#eef0f2] text-ink-soft', Icon: Minus },
};

export function StatusBadge({ status }: { status: QuestionStatus }) {
  const s = STATUS[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-semibold ${s.cls}`}>
      <s.Icon className="size-3.5" strokeWidth={3} aria-hidden />
      {s.label}
    </span>
  );
}

/** Shown for a wrong answer when the question has no note of its own for that option. */
const WHY_WRONG: Partial<Record<Question['category'], string>> = {
  verbal: 'The passage does not support this option. Compare it with the sentence quoted above.',
  numerical: 'It does not match the result of the working above. Check each step against the data.',
  abstract: 'It breaks at least one of the rules above.',
};

interface Props {
  number: number;
  /** What the question tests, so a candidate can see what to revise. */
  topic?: string;
  /** Time spent on it, when the attempt kept timing. */
  ms?: number;
  question: Question;
  given?: string;
  status: QuestionStatus;
}

export function ReviewItem({ number, topic, ms, question: q, given, status }: Props) {
  const correctOption = q.options.find((o) => o.id === q.answer)!;
  const givenOption = q.options.find((o) => o.id === given);
  const hasFigures = q.options.some((o) => o.figure);
  // Verbal and general knowledge answers are explained in words, without working.
  const words = q.category === 'verbal' || q.category === 'general';
  const whyWrong = given && (q.wrongAnswerNotes?.[given] ?? WHY_WRONG[q.category]);
  const name = (o: { id: string; label: string }) => (q.statement ? o.label : hasFigures ? `Figure ${o.id}` : `${o.id}. ${o.label}`);

  return (
    <article className="print-break rounded-[10px] border border-line bg-paper" aria-labelledby={`rq-${q.id}`}>
      <header className="flex items-center justify-between gap-4 border-b border-line px-4 py-4 sm:px-6">
        <h3 id={`rq-${q.id}`} tabIndex={-1} className="scroll-mt-6 text-[15px] font-semibold">
          Question {number}
          {topic && <span className="font-normal text-muted">, {topic}</span>}
          {!!ms && <span className="tabular block text-[13px] font-normal text-muted">{duration(ms)}</span>}
        </h3>
        <StatusBadge status={status} />
      </header>

      <div className="px-4 py-5 sm:px-6">
        {q.statement ? (
          <p className="font-serif text-[19px] leading-snug">{q.prompt}</p>
        ) : (
          <p className="text-[16.5px] leading-relaxed">{q.prompt}</p>
        )}

        {q.sequence && (
          <div className="mt-4 grid max-w-[640px] gap-2" style={{ gridTemplateColumns: `repeat(${q.sequence.length}, minmax(0, 1fr))` }}>
            {q.sequence.map((f, i) => (
              <div key={i} className="aspect-square rounded-[4px] border-[1.5px] border-ink bg-paper p-1">
                {f ? <FigureView figure={f} label={`Sequence figure ${i + 1}`} /> : <div className="flex h-full items-center justify-center text-[26px] font-semibold">?</div>}
              </div>
            ))}
          </div>
        )}

        <ul className={hasFigures ? 'mt-5 grid max-w-[640px] grid-cols-3 gap-3 min-[480px]:grid-cols-5' : 'mt-5 space-y-2'}>
          {q.options.map((o) => {
            const isAnswer = o.id === q.answer;
            const isGiven = o.id === given;
            const tone = isAnswer ? 'border-answered bg-answered-soft' : isGiven ? 'border-wrong bg-wrong-soft' : 'border-line';
            const tag = isAnswer && isGiven ? 'Your answer, correct' : isAnswer ? 'Correct answer' : isGiven ? 'Your answer' : '';
            if (hasFigures) {
              return (
                <li key={o.id} className="text-center">
                  <div className={`aspect-square rounded-[6px] border-2 p-1.5 ${tone}`}>
                    <FigureView figure={o.figure!} label={`Figure ${o.id}`} />
                  </div>
                  <p className="mt-1 text-[13px] font-semibold">{o.id}</p>
                  {tag && <p className={`text-[12px] font-semibold ${isAnswer ? 'text-answered' : 'text-wrong'}`}>{tag}</p>}
                </li>
              );
            }
            return (
              <li key={o.id} className={`flex items-center gap-3 rounded-[6px] border px-4 py-2.5 text-[15px] ${tone}`}>
                {!q.statement && <span className="tabular w-4 font-semibold text-muted">{o.id}</span>}
                <span className="tabular flex-1">{o.label}</span>
                {tag && (
                  <span className={`flex items-center gap-1 text-[13px] font-semibold ${isAnswer ? 'text-answered' : 'text-wrong'}`}>
                    {isAnswer ? <Check className="size-4" strokeWidth={3} aria-hidden /> : <X className="size-4" strokeWidth={3} aria-hidden />}
                    {tag}
                  </span>
                )}
              </li>
            );
          })}
        </ul>

        <dl className="mt-5 grid grid-cols-2 gap-4 text-[14.5px] sm:max-w-[640px]">
          <div>
            <dt className="text-muted">Your answer</dt>
            <dd className={`font-semibold ${status === 'correct' ? 'text-answered' : status === 'incorrect' ? 'text-wrong' : 'text-ink-soft'}`}>
              {givenOption ? name(givenOption) : 'Not answered'}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Correct answer</dt>
            <dd className="font-semibold text-answered">{name(correctOption)}</dd>
          </div>
        </dl>

        <section className="mt-6 rounded-[8px] bg-canvas px-5 py-4">
          <h4 className="text-[14px] font-semibold">
            {q.statement ? `Why the answer is ${correctOption.label}` : words ? 'Why this is the answer' : q.category === 'abstract' ? 'The pattern' : 'Worked solution'}
          </h4>

          {q.evidence && (
            <blockquote className="mt-3 border-l-[3px] border-ink pl-4 font-serif text-[16px] italic leading-relaxed text-ink-soft">“{q.evidence}”</blockquote>
          )}

          {words ? (
            <p className="mt-3 text-[15px] leading-relaxed">{q.explanation}</p>
          ) : (
            <>
              {q.formula && (
                <p className="mt-3 text-[14.5px]">
                  <span className="text-muted">Formula: </span>
                  <span className="font-medium">{q.formula}</span>
                </p>
              )}
              <ol className="mt-3 space-y-1.5 text-[15px] leading-relaxed">
                {q.solution.map((step, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="tabular w-5 shrink-0 text-right text-muted">{i + 1}.</span>
                    <span className="tabular">{step}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-3 text-[15px] leading-relaxed">
                <span className="font-semibold">Answer: {name(correctOption)}. </span>
                {q.explanation}
              </p>
            </>
          )}

          {status === 'incorrect' && whyWrong && (
            <p className="mt-4 border-t border-line pt-3 text-[15px] leading-relaxed">
              <span className="font-semibold text-wrong">Why {givenOption ? name(givenOption) : 'your answer'} is wrong: </span>
              {whyWrong}
            </p>
          )}
          {status === 'unanswered' && (
            <p className="mt-4 border-t border-line pt-3 text-[15px] text-ink-soft">
              You did not answer this question. With no negative marking, an educated guess is always better than a blank.
            </p>
          )}
        </section>
      </div>
    </article>
  );
}
