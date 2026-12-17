import { Flag } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { TestItem } from '../types';

/**
 * grid: the sidebar and the phone's question list. compact: smaller tiles, to
 * leave room for the calculator. row: along the bottom of the screen.
 * strip: one line that scrolls sideways, for phones.
 */
type Layout = 'grid' | 'compact' | 'row' | 'strip';

interface Props {
  items: TestItem[];
  current: number;
  answers: Record<string, string>;
  flagged: ReadonlySet<string>;
  onGo: (index: number) => void;
  layout?: Layout;
  /** The colours described in the test invitation: red for unanswered, green for answered. */
  redGreen?: boolean;
}

type State = 'answered' | 'review' | 'blank';

const ANSWERED = 'border-answered bg-answered text-white hover:brightness-110';
const STYLE: Record<State, string> = {
  blank: 'border-line-strong bg-[#eef0f2] text-ink-soft hover:border-ink',
  answered: ANSWERED,
  review: 'border-review bg-review text-white hover:brightness-110',
};
// The unanswered tile is pale and the answered one solid, so they differ in more than hue.
const RED_GREEN: Record<State, string> = {
  blank: 'border-wrong bg-wrong-soft text-wrong hover:border-ink',
  answered: ANSWERED,
  review: ANSWERED,
};

const LIST: Record<Layout, string> = {
  grid: 'grid grid-cols-5 gap-2',
  compact: 'grid grid-cols-6 gap-1',
  row: 'flex flex-wrap gap-1',
  strip: 'flex gap-1.5 overflow-x-auto px-3 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
};
const TILE: Record<Layout, string> = {
  grid: 'h-10 w-full text-[14px]',
  compact: 'h-[26px] w-full text-[12px]',
  row: 'h-[30px] w-[30px] text-[13px]',
  strip: 'h-8 w-9 shrink-0 text-[13px]',
};

/** Question numbers, coloured by status. */
export function QuestionPalette({ items, current, answers, flagged, onGo, layout = 'grid', redGreen = false }: Props) {
  const small = layout !== 'grid';
  const list = useRef<HTMLOListElement>(null);

  // Keep the current question in view in the sideways strip.
  useEffect(() => {
    const ol = list.current;
    const tile = ol?.children[current] as HTMLElement | undefined;
    if (layout === 'strip' && ol && tile) ol.scrollLeft = tile.offsetLeft - ol.offsetLeft - (ol.clientWidth - tile.offsetWidth) / 2;
  }, [current, layout]);

  return (
    <nav aria-label="Questions">
      <ol ref={list} className={LIST[layout]}>
        {items.map((item, i) => {
          const id = item.question.id;
          const answered = answers[id] !== undefined;
          const marked = flagged.has(id);
          const state: State = marked && !redGreen ? 'review' : answered ? 'answered' : 'blank';
          const isCurrent = i === current;
          // A second mark in the corner when one colour cannot show both facts.
          const dot = redGreen ? marked && 'bg-review' : marked && answered && 'bg-answered';
          return (
            <li key={id} className={layout === 'strip' ? 'shrink-0' : undefined}>
              <button
                type="button"
                onClick={() => onGo(i)}
                aria-current={isCurrent ? 'step' : undefined}
                aria-label={`Question ${item.number}, ${answered ? 'answered' : 'not answered'}${marked ? ', marked for review' : ''}`}
                className={`tabular relative flex ${TILE[layout]} items-center justify-center rounded-[6px] border font-semibold transition ${(redGreen ? RED_GREEN : STYLE)[state]} ${isCurrent ? `ring-2 ring-ink ${small ? 'ring-offset-1' : 'ring-offset-2'}` : ''}`}
              >
                {item.number}
                {dot && <span className={`absolute -right-1 -top-1 size-2.5 rounded-full border-2 border-paper ${dot}`} aria-hidden />}
              </button>
            </li>
          );
        })}
      </ol>
      {(layout === 'grid' || layout === 'compact') && <PaletteKey compact={small} redGreen={redGreen} />}
    </nav>
  );
}

/** What the colours mean. */
export function PaletteKey({ compact = false, redGreen = false, className }: { compact?: boolean; redGreen?: boolean; className?: string }) {
  const row = `flex items-center ${compact ? 'gap-1.5 whitespace-nowrap' : 'gap-2.5'}`;
  return (
    <ul className={className ?? (compact ? 'mt-2.5 flex flex-nowrap justify-between gap-x-2 text-[11.5px] text-ink-soft' : 'mt-5 space-y-2 text-[13px] text-ink-soft')}>
      <li className={row}>
        <span className={`size-3.5 rounded-[3px] border ${redGreen ? 'border-wrong bg-wrong-soft' : 'border-line-strong bg-[#eef0f2]'}`} aria-hidden /> Unanswered
      </li>
      <li className={row}>
        <span className="size-3.5 rounded-[3px] bg-answered" aria-hidden /> Answered
      </li>
      <li className={row}>
        <span className={redGreen ? 'mx-[3px] size-2 rounded-full bg-review' : 'size-3.5 rounded-[3px] bg-review'} aria-hidden /> {compact ? 'For review' : 'Marked for review'}
        {!compact && !redGreen && <Flag className="ml-auto size-3.5 text-muted" aria-hidden />}
      </li>
    </ul>
  );
}
