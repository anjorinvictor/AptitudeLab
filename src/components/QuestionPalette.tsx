import { Flag } from 'lucide-react';
import type { TestItem } from '../types';

interface Props {
  items: TestItem[];
  current: number;
  answers: Record<string, string>;
  flagged: ReadonlySet<string>;
  onGo: (index: number) => void;
  /** Smaller tiles and a one-line key, to leave room for the calculator. */
  compact?: boolean;
}

type State = 'answered' | 'review' | 'blank';

const STYLE: Record<State, string> = {
  blank: 'border-line-strong bg-[#eef0f2] text-ink-soft hover:border-ink',
  answered: 'border-answered bg-answered text-white hover:brightness-110',
  review: 'border-review bg-review text-white hover:brightness-110',
};

const NAME: Record<State, string> = { blank: 'not answered', answered: 'answered', review: 'marked for review' };

/** Grid of question numbers. Grey: not answered. Green: answered. Orange: marked for review. */
export function QuestionPalette({ items, current, answers, flagged, onGo, compact = false }: Props) {
  return (
    <nav aria-label="Questions">
      <ol className={`grid ${compact ? 'grid-cols-6 gap-1' : 'grid-cols-5 gap-2'}`}>
        {items.map((item, i) => {
          const id = item.question.id;
          const state: State = flagged.has(id) ? 'review' : answers[id] !== undefined ? 'answered' : 'blank';
          const isCurrent = i === current;
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => onGo(i)}
                aria-current={isCurrent ? 'step' : undefined}
                aria-label={`Question ${item.number}, ${NAME[state]}${flagged.has(id) && answers[id] !== undefined ? ', answered' : ''}`}
                className={`tabular relative flex ${compact ? 'h-[26px] text-[12px]' : 'h-10 text-[14px]'} w-full items-center justify-center rounded-[6px] border font-semibold transition ${STYLE[state]} ${isCurrent ? `ring-2 ring-ink ${compact ? 'ring-offset-1' : 'ring-offset-2'}` : ''}`}
              >
                {item.number}
                {state === 'review' && answers[id] !== undefined && (
                  <span className="absolute -right-1 -top-1 size-2.5 rounded-full border-2 border-paper bg-answered" aria-hidden />
                )}
              </button>
            </li>
          );
        })}
      </ol>
      <ul className={compact ? 'mt-2.5 flex flex-nowrap justify-between gap-x-2 text-[11.5px] text-ink-soft' : 'mt-5 space-y-2 text-[13px] text-ink-soft'}>
        <li className={`flex items-center ${compact ? 'gap-1.5 whitespace-nowrap' : 'gap-2.5'}`}>
          <span className="size-3.5 rounded-[3px] border border-line-strong bg-[#eef0f2]" aria-hidden /> Not answered
        </li>
        <li className={`flex items-center ${compact ? 'gap-1.5 whitespace-nowrap' : 'gap-2.5'}`}>
          <span className="size-3.5 rounded-[3px] bg-answered" aria-hidden /> Answered
        </li>
        <li className={`flex items-center ${compact ? 'gap-1.5 whitespace-nowrap' : 'gap-2.5'}`}>
          <span className="size-3.5 rounded-[3px] bg-review" aria-hidden /> {compact ? 'For review' : 'Marked for review'}
          {!compact && <Flag className="ml-auto size-3.5 text-muted" aria-hidden />}
        </li>
      </ul>
    </nav>
  );
}
