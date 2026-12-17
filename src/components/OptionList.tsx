import type { Option } from '../types';
import { FigureView } from './figures/FigureView';

interface Props {
  name: string;
  options: Option[];
  selected?: string;
  onSelect: (id: string) => void;
  /** True, False and Cannot say are words, not letters: hide the letter badge. */
  plain?: boolean;
}

/** Native radio buttons styled as answer rows, so arrow keys and screen readers work. */
export function OptionList({ name, options, selected, onSelect, plain = false }: Props) {
  const figures = options.some((o) => o.figure);
  if (figures) {
    return (
      <fieldset>
        <legend className="sr-only">Answer options</legend>
        <div className="grid grid-cols-3 gap-3 min-[480px]:grid-cols-5 lg:gap-4">
          {options.map((o) => {
            const on = selected === o.id;
            return (
              <label key={o.id} className="group cursor-pointer">
                <input type="radio" name={name} value={o.id} checked={on} onChange={() => onSelect(o.id)} className="peer sr-only" />
                <span
                  className={`block aspect-square rounded-[8px] border-2 bg-paper p-2 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink ${on ? 'border-ink' : 'border-line group-hover:border-line-strong'}`}
                >
                  <FigureView figure={o.figure!} label={o.label} />
                </span>
                <span className={`mt-2 flex items-center justify-center gap-2 text-[15px] font-semibold ${on ? 'text-ink' : 'text-ink-soft'}`}>
                  <span className={`flex size-6 items-center justify-center rounded-full border-2 text-[12px] ${on ? 'border-ink bg-ink text-white' : 'border-line-strong'}`}>{o.id}</span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
    );
  }
  return (
    <fieldset>
      <legend className="sr-only">Answer options</legend>
      <div className="space-y-2.5 short:space-y-2">
        {options.map((o) => {
          const on = selected === o.id;
          return (
            <label key={o.id} className="block cursor-pointer">
              <input type="radio" name={name} value={o.id} checked={on} onChange={() => onSelect(o.id)} className="peer sr-only" />
              <span
                className={`flex min-h-[52px] items-center gap-4 rounded-[8px] border px-4 py-3 text-[16px] short:min-h-11 short:py-2 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink ${on ? 'border-ink bg-ink text-white' : 'border-line-strong bg-paper text-ink hover:border-ink'}`}
              >
                <span className={`flex size-5 shrink-0 items-center justify-center rounded-full border-2 ${on ? 'border-white' : 'border-line-strong'}`} aria-hidden>
                  {on && <span className="size-2 rounded-full bg-white" />}
                </span>
                {!plain && <span className={`tabular w-5 shrink-0 font-semibold ${on ? 'text-white' : 'text-muted'}`}>{o.id}</span>}
                <span className={`tabular ${on ? 'font-semibold' : ''}`}>{o.label}</span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
