import type { Built } from '../../lib/options';
import type { OptionId, Question, QuestionGroup } from '../../types';
import { num } from '../../lib/format';

export const COMPANIES = [
  'Kora Foods', 'Ilaro Logistics', 'Benue Agro', 'Oyo Textiles', 'Delta Packaging', 'Ogun Ceramics',
  'Zaria Mills', 'Lekki Electricals', 'Abeokuta Paints', 'Jos Dairies', 'Calabar Marine', 'Kaduna Steelworks',
  'Enugu Plastics', 'Akure Beverages', 'Owerri Pharma', 'Minna Cables',
];

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** Prompt helpers keep the wording consistent across templates. */
export const nMillion = (v: number, dp = 2) => `₦${num(v, dp)} million`;
export const nThousand = (v: number) => `₦${num(v, 0)}`;

export function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}

export function ratio(a: number, b: number): string {
  const g = gcd(a, b);
  return `${a / g} : ${b / g}`;
}

interface QArgs {
  id: string;
  prompt: string;
  built: Built;
  explanation: string;
  solution: string[];
  formula?: string;
  wrong?: Partial<Record<OptionId, string>>;
  /** The skill it tests, shown on the results page. */
  topic?: string;
}

export function numericalQuestion(a: QArgs): Question {
  return {
    id: a.id,
    category: 'numerical',
    prompt: a.prompt,
    options: a.built.options,
    answer: a.built.answer,
    explanation: a.built.noneCorrect
      ? `${a.explanation} ${a.built.noneCorrect} is not one of the listed values, so the answer is None of these.`
      : a.explanation,
    solution: a.built.noneCorrect ? [...a.solution, `${a.built.noneCorrect} is not listed, so choose None of these.`] : a.solution,
    formula: a.formula,
    topic: a.topic,
    wrongAnswerNotes: a.built.noneCorrect ? { ...noneNotes(a.built), ...a.wrong } : a.wrong,
    provenance: { kind: 'generated', note: 'Generated practice set in the style of the Dragnet numerical tests.' },
  };
}

/** Random composition of `total` into `parts` multiples of `step`, each at least `min`. */
export function composition(rngNext: () => number, total: number, parts: number, step: number, min: number): number[] {
  const units = total / step;
  const minUnits = min / step;
  const free = units - minUnits * parts;
  const cuts = Array.from({ length: parts - 1 }, () => Math.floor(rngNext() * (free + 1))).sort((a, b) => a - b);
  const out: number[] = [];
  let prev = 0;
  for (const c of [...cuts, free]) {
    out.push((c - prev + minUnits) * step);
    prev = c;
  }
  return out;
}

/** A numerical template before it is given a tier (see numericalQuestions.ts). */
export interface RawTemplate {
  id: string;
  category: 'numerical';
  build(seed: number): Omit<QuestionGroup, 'tier'>;
}

/** When None of these is right, every listed value needs the same short note. */
function noneNotes(b: Built): Partial<Record<OptionId, string>> {
  const out: Partial<Record<OptionId, string>> = {};
  for (const o of b.options) if (o.id !== b.answer) out[o.id] = `The correct value is ${b.noneCorrect}, which is not this option.`;
  return out;
}
