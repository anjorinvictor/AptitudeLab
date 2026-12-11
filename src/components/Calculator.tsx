import { Delete } from 'lucide-react';
import { useState, type KeyboardEvent } from 'react';

type Op = '+' | '-' | '×' | '÷';

interface State {
  display: string;
  stored: number | null;
  op: Op | null;
  fresh: boolean;
  error: boolean;
}

const START: State = { display: '0', stored: null, op: null, fresh: true, error: false };
const SIGN: Record<Op, string> = { '+': '+', '-': '−', '×': '×', '÷': '÷' };

function apply(a: number, b: number, op: Op): number {
  if (op === '+') return a + b;
  if (op === '-') return a - b;
  if (op === '×') return a * b;
  return a / b;
}

/** Trims floating-point noise (0.1 + 0.2) and keeps the display short. */
function show(n: number): string {
  if (!Number.isFinite(n)) return 'Error';
  const tidy = Number(n.toPrecision(12));
  const text = String(tidy);
  return text.length > 14 ? tidy.toExponential(6) : text;
}

function reduce(s: State, key: string): State {
  if (key === 'C') return START;
  if (s.error) s = START;

  if (/^[0-9]$/.test(key)) {
    if (s.fresh) return { ...s, display: key, fresh: false };
    if (s.display.replace(/[-.]/g, '').length >= 14) return s;
    return { ...s, display: s.display === '0' ? key : s.display + key };
  }
  if (key === '.') {
    if (s.fresh) return { ...s, display: '0.', fresh: false };
    return s.display.includes('.') ? s : { ...s, display: s.display + '.' };
  }
  if (key === '⌫') {
    if (s.fresh) return s;
    const next = s.display.slice(0, -1);
    return { ...s, display: next === '' || next === '-' ? '0' : next };
  }

  const current = Number(s.display);
  const isOp = key === '+' || key === '-' || key === '×' || key === '÷';
  if (isOp || key === '=') {
    // Pressing a second operator straight after the first just swaps it.
    if (isOp && s.fresh && s.op) return { ...s, op: key };
    let value = current;
    if (s.op && s.stored !== null && !(s.fresh && key === '=')) {
      value = apply(s.stored, current, s.op);
      if (!Number.isFinite(value)) return { ...START, display: 'Cannot divide by 0', error: true };
    }
    const display = show(value);
    if (key === '=') return { display, stored: null, op: null, fresh: true, error: false };
    return { display, stored: value, op: key, fresh: true, error: false };
  }
  return s;
}

const KEYMAP: Record<string, string> = {
  '*': '×',
  x: '×',
  '/': '÷',
  Enter: '=',
  '=': '=',
  Backspace: '⌫',
  Escape: 'C',
  Delete: 'C',
  ',': '.',
};

const KEYS: { k: string; label?: string; kind?: 'op' | 'eq' | 'fn'; wide?: boolean }[] = [
  { k: 'C', kind: 'fn', wide: true },
  { k: '⌫', kind: 'fn' },
  { k: '÷', kind: 'op' },
  { k: '7' },
  { k: '8' },
  { k: '9' },
  { k: '×', kind: 'op' },
  { k: '4' },
  { k: '5' },
  { k: '6' },
  { k: '-', label: '−', kind: 'op' },
  { k: '1' },
  { k: '2' },
  { k: '3' },
  { k: '+', kind: 'op' },
  { k: '0', wide: true },
  { k: '.' },
  { k: '=', kind: 'eq' },
];

const NAMES: Record<string, string> = { C: 'Clear', '⌫': 'Delete last digit', '÷': 'Divide', '×': 'Multiply', '-': 'Subtract', '+': 'Add', '=': 'Equals', '.': 'Decimal point' };

export function Calculator() {
  const [s, setS] = useState<State>(START);
  const press = (key: string) => setS((prev) => reduce(prev, key));

  // While the calculator has focus, typed keys go to it instead of the test's shortcuts.
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const key = KEYMAP[e.key] ?? e.key;
    if (/^[0-9]$/.test(key) || ['+', '-', '×', '÷', '=', '.', '⌫', 'C'].includes(key)) {
      e.preventDefault();
      e.stopPropagation();
      press(key);
    }
  };

  const pending = s.op && s.stored !== null ? `${show(s.stored)} ${SIGN[s.op]}` : '';

  return (
    <div role="group" aria-label="Calculator" onKeyDown={onKeyDown}>
      <p className="mb-1.5 text-[14px] font-semibold">Calculator</p>
      <div className="mb-1.5 rounded-[6px] border border-line-strong bg-canvas px-3 py-0.5 text-right">
        <p className="tabular h-4 truncate text-[11px] leading-4 text-muted">{pending}</p>
        <p className="tabular truncate text-[20px] font-semibold leading-7 text-ink" aria-live="polite" aria-atomic>
          {s.display}
        </p>
      </div>
      <div className="grid grid-cols-4 gap-1">
        {KEYS.map(({ k, label, kind, wide }) => (
          <button
            key={k}
            type="button"
            onClick={() => press(k)}
            aria-label={NAMES[k] ?? k}
            className={`tabular h-8 rounded-[6px] border text-[14px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink ${
              wide ? 'col-span-2' : ''
            } ${
              kind === 'eq'
                ? 'border-ink bg-ink text-white hover:bg-ink-soft'
                : kind === 'op'
                  ? `border-line-strong bg-canvas text-ink hover:bg-line ${s.op === k && s.fresh ? 'ring-2 ring-ink ring-inset' : ''}`
                  : kind === 'fn'
                    ? 'border-line-strong bg-paper text-ink-soft hover:bg-canvas'
                    : 'border-line bg-paper text-ink hover:bg-canvas'
            }`}
          >
            {k === '⌫' ? <Delete className="mx-auto size-4" aria-hidden /> : (label ?? k)}
          </button>
        ))}
      </div>
    </div>
  );
}
