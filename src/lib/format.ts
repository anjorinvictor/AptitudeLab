// Number formatting used by question templates and the results screen.

/**
 * Rounds to dp decimal places, halves away from zero, without floating-point
 * noise: 1.005 -> 1.01 and 61.15 -> 61.2, as a person rounding by hand would.
 */
export function round(value: number, dp = 0): number {
  const f = 10 ** dp;
  const scaled = Number((Math.abs(value) * f).toPrecision(15));
  return (Math.sign(value) * Math.round(scaled)) / f;
}

/** 1234567.5 -> "1,234,567.5". Trailing zeros are dropped unless fixed is set. */
const formatters = new Map<string, Intl.NumberFormat>();

export function num(value: number, dp = 2, fixed = false): string {
  const key = `${dp}:${fixed}`;
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.NumberFormat('en-GB', { minimumFractionDigits: fixed ? dp : 0, maximumFractionDigits: dp });
    formatters.set(key, f);
  }
  return f.format(round(value, dp));
}

export const naira = (value: number, dp = 2) => `₦${num(value, dp)}`;
export const pct = (value: number, dp = 1) => `${num(value, dp)}%`;

/** Formats milliseconds as m:ss or h:mm:ss. */
export function clock(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${String(m).padStart(2, '0')}:${ss}`;
}

/** "20 min", "12 min 05 s" or "40 s". */
export function duration(ms: number): string {
  const total = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  if (m === 0) return `${s} s`;
  if (s === 0) return `${m} min`;
  return `${m} min ${String(s).padStart(2, '0')} s`;
}

export const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
