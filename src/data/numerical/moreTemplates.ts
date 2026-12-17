// More chart-based numerical templates, modelled on the most common question
// types in the Dragnet study pack: share prices, exchange rates over time,
// regional sales and cost breakdowns.

import { createRng } from '../../lib/rng';
import { naira, num, pct } from '../../lib/format';
import { notes, numberOptions, textOptions } from '../../lib/options';
import { COMPANIES, numericalQuestion as q, type RawTemplate } from './helpers';

const gen = { kind: 'generated' as const, note: 'Generated practice set in the style of the Dragnet numerical tests.' };
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const DAYS_LONG = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

/* Share prices over a week (two-series line) ----------------------------- */

export const sharePrices: RawTemplate = {
  id: 'num-shares',
  category: 'numerical',
  build(seed) {
    const rng = createRng(seed);
    const id = `${this.id}-${seed}`;
    const [na, nb] = rng.sample(['Kora Foods', 'Delta Packaging', 'Lekki Electricals', 'Jos Dairies', 'Minna Cables', 'Owerri Pharma'], 2);
    const walk = (start: number) => {
      const v = [start];
      for (let i = 1; i < 5; i++) v.push(Math.max(10, v[i - 1] + rng.pick([-6, -4, -2, 2, 4, 6, 8])));
      return v;
    };
    let A: number[];
    let B: number[];
    do {
      A = walk(rng.step(40, 90, 2));
      B = walk(rng.step(40, 90, 2));
    } while (A[4] <= A[0] || B[4] === B[0] || new Set(A.map((a, i) => Math.abs(a - B[i]))).size < 5);

    const n = rng.step(200, 2000, 100);
    const profit = n * (A[4] - A[0]);
    const b1 = numberOptions(rng, profit, [n * A[4], n * (A[4] - A[1]), profit * 10, n * (A[3] - A[0])], (v) => naira(v, 0));

    const ch = ((B[4] - B[0]) / B[0]) * 100;
    const dir = ch >= 0 ? 'rise' : 'fall';
    const b2 = numberOptions(rng, Math.abs(ch), [Math.abs(((B[4] - B[0]) / B[4]) * 100), Math.abs(B[4] - B[0])], (v) => pct(v));

    const gaps = A.map((a, i) => Math.abs(a - B[i]));
    const big = gaps.indexOf(Math.max(...gaps));
    const b3 = textOptions(rng, DAYS_LONG[big], DAYS_LONG.filter((_, i) => i !== big), 5, DAYS_LONG);

    const k = rng.step(100, 900, 50);
    const spend = k * B[2];
    const b4 = numberOptions(rng, k, [Math.round(spend / B[1]), Math.round(spend / B[3]), k + 50], (v) => `${num(v, 0)} shares`);

    return {
      id,
      category: 'numerical',
      title: 'Share prices',
      exhibits: [
        {
          type: 'line',
          title: 'Closing share price each day last week (₦ per share)',
          unit: '₦ per share',
          categories: DAYS,
          series: [
            { name: na, values: A },
            { name: nb, values: B },
          ],
        },
      ],
      questions: [
        q({
          id: `${id}-1`,
          prompt: `A trader bought ${num(n, 0)} ${na} shares at Monday's closing price and sold them all at Friday's closing price. What profit did the trader make?`,
          built: b1,
          formula: 'Profit = number of shares × (selling price − buying price)',
          explanation: `Each share gained ₦${A[4] - A[0]}, so ${num(n, 0)} shares made ${naira(profit, 0)}.`,
          solution: [`Monday: ₦${A[0]}, Friday: ₦${A[4]}`, `Gain per share = ${A[4]} − ${A[0]} = ₦${A[4] - A[0]}`, `${num(n, 0)} × ₦${A[4] - A[0]} = ${naira(profit, 0)}`],
          wrong: notes(b1, [[naira(n * A[4], 0), 'This is the amount received from the sale, not the profit. Subtract what the shares cost.']]),
        }),
        q({
          id: `${id}-2`,
          prompt: `By what percentage did the ${nb} share price ${dir} between Monday and Friday?`,
          built: b2,
          formula: 'Percentage change = (Friday − Monday) ÷ Monday × 100',
          explanation: `The price moved from ₦${B[0]} to ₦${B[4]}: a ${pct(Math.abs(ch))} ${dir}.`,
          solution: [`Change = ${B[4]} − ${B[0]} = ${B[4] - B[0]}`, `${Math.abs(B[4] - B[0])} ÷ ${B[0]} × 100 = ${pct(Math.abs(ch))}`],
          wrong: notes(b2, [[pct(Math.abs(((B[4] - B[0]) / B[4]) * 100)), "This divides by Friday's price. Use the starting (Monday) price."]]),
        }),
        q({
          id: `${id}-3`,
          prompt: `On which day was the difference between the two share prices greatest?`,
          built: b3,
          explanation: `On ${DAYS_LONG[big]} the prices were ₦${A[big]} and ₦${B[big]}, a gap of ₦${gaps[big]}, the largest of the week.`,
          solution: DAYS.map((d, i) => `${d}: |${A[i]} − ${B[i]}| = ${gaps[i]}`),
        }),
        q({
          id: `${id}-4`,
          prompt: `An investor spent ${naira(spend, 0)} buying ${nb} shares at Wednesday's closing price. How many shares did the investor buy?`,
          built: b4,
          formula: 'Shares = amount spent ÷ price per share',
          explanation: `${naira(spend, 0)} ÷ ₦${B[2]} = ${num(k, 0)} shares.`,
          solution: [`Wednesday price = ₦${B[2]}`, `${naira(spend, 0)} ÷ ${B[2]} = ${num(k, 0)}`],
          wrong: notes(b4, [[`${num(Math.round(spend / B[1]), 0)} shares`, "This uses Tuesday's price instead of Wednesday's."]]),
        }),
      ],
      provenance: gen,
    };
  },
};

/* Weekly exchange rate (line) ------------------------------------------- */

export const weeklyExchange: RawTemplate = {
  id: 'num-weekly-fx',
  category: 'numerical',
  build(seed) {
    const rng = createRng(seed);
    const id = `${this.id}-${seed}`;
    let r: number[];
    do {
      r = [rng.step(1700, 2100, 50)];
      for (let i = 1; i < 5; i++) r.push(r[i - 1] + rng.pick([-100, -50, 50, 100, 150]));
    } while (r[4] === r[0] || new Set(r).size < 4);
    const weeks = ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5'];

    const p1 = rng.step(200, 900, 50);
    const b1 = numberOptions(rng, p1 * r[1], [p1 * r[0], p1 * r[2], (p1 * r[1]) / 10], (v) => naira(v, 0));

    const pounds = rng.step(100, 800, 20);
    const nIn = pounds * r[3];
    const b2 = numberOptions(rng, pounds, [nIn / r[2], nIn / r[4], pounds * 1.1], (v) => `£${num(v, 2)}`);

    const amt = rng.step(200, 1000, 50);
    const nStart = amt * r[0];
    const back = amt * r[4];
    const diff = Math.abs(back - nStart);
    const gl = back > nStart ? 'gain' : 'loss';
    const b3 = numberOptions(rng, diff, [Math.abs(r[4] - r[0]), diff * 2, amt * Math.abs(r[3] - r[0])], (v) => naira(v, 0));

    const ch = ((r[4] - r[0]) / r[0]) * 100;
    const b4 = numberOptions(rng, Math.abs(ch), [Math.abs(((r[4] - r[0]) / r[4]) * 100), Math.abs(ch) * 2], (v) => pct(v, 2));

    return {
      id,
      category: 'numerical',
      title: 'Weekly exchange rate',
      exhibits: [
        {
          type: 'line',
          title: 'Exchange rate at the start of each week (naira per £1)',
          unit: '₦ per £1',
          categories: weeks,
          series: [{ name: '₦ per £1', values: r }],
          note: 'Practice rates only. Ignore any fees unless a question mentions them.',
        },
      ],
      questions: [
        q({
          id: `${id}-1`,
          prompt: `How many naira would £${num(p1, 0)} buy in Week 2?`,
          built: b1,
          formula: 'Naira = pounds × rate',
          explanation: `£${num(p1, 0)} × ${num(r[1], 0)} = ${naira(p1 * r[1], 0)}.`,
          solution: [`Week 2 rate = ₦${num(r[1], 0)} per £1`, `${num(p1, 0)} × ${num(r[1], 0)} = ${naira(p1 * r[1], 0)}`],
          wrong: notes(b1, [[naira(p1 * r[0], 0), 'This uses the Week 1 rate.']]),
        }),
        q({
          id: `${id}-2`,
          prompt: `How many pounds would ${naira(nIn, 0)} buy in Week 4?`,
          built: b2,
          formula: 'Pounds = naira ÷ rate',
          explanation: `${naira(nIn, 0)} ÷ ${num(r[3], 0)} = £${num(pounds, 2)}.`,
          solution: [`Week 4 rate = ₦${num(r[3], 0)} per £1`, `${num(nIn, 0)} ÷ ${num(r[3], 0)} = £${num(pounds, 2)}`],
        }),
        q({
          id: `${id}-3`,
          prompt: `A student changed naira into £${num(amt, 0)} in Week 1, then changed the £${num(amt, 0)} back into naira in Week 5. What was the student's ${gl} in naira?`,
          built: b3,
          formula: `${gl === 'gain' ? 'Gain' : 'Loss'} = pounds × (Week 5 rate − Week 1 rate)`,
          explanation: `The pounds cost ${naira(nStart, 0)} and were changed back for ${naira(back, 0)}: a ${gl} of ${naira(diff, 0)}.`,
          solution: [`Week 1 cost: ${num(amt, 0)} × ${num(r[0], 0)} = ${naira(nStart, 0)}`, `Week 5 value: ${num(amt, 0)} × ${num(r[4], 0)} = ${naira(back, 0)}`, `Difference = ${naira(diff, 0)}`],
          wrong: notes(b3, [[naira(Math.abs(r[4] - r[0]), 0), 'This is the change in the rate for £1 only. Multiply by the number of pounds.']]),
        }),
        q({
          id: `${id}-4`,
          prompt: `By what percentage did the exchange rate ${ch >= 0 ? 'rise' : 'fall'} from Week 1 to Week 5?`,
          built: b4,
          formula: 'Percentage change = (Week 5 − Week 1) ÷ Week 1 × 100',
          explanation: `The rate moved from ${num(r[0], 0)} to ${num(r[4], 0)}: ${pct(Math.abs(ch), 2)}.`,
          solution: [`${num(r[4], 0)} − ${num(r[0], 0)} = ${num(r[4] - r[0], 0)}`, `${num(Math.abs(r[4] - r[0]), 0)} ÷ ${num(r[0], 0)} × 100 = ${pct(Math.abs(ch), 2)}`],
          wrong: notes(b4, [[pct(Math.abs(((r[4] - r[0]) / r[4]) * 100), 2), 'This divides by the Week 5 rate instead of the Week 1 rate.']]),
        }),
      ],
      provenance: gen,
    };
  },
};

/* Regional sales over two years (grouped bar) --------------------------- */

export const regionalSales: RawTemplate = {
  id: 'num-regional',
  category: 'numerical',
  build(seed) {
    const rng = createRng(seed);
    const id = `${this.id}-${seed}`;
    const company = rng.pick(COMPANIES);
    const y = rng.int(2020, 2024);
    const regions = ['North', 'South', 'East', 'West'];
    let a: number[];
    let b: number[];
    do {
      a = regions.map(() => rng.step(40, 160, 10));
      b = a.map((v) => v + rng.pick([-20, -10, 10, 20, 30, 40, 50]));
    } while (new Set(b.map((v, i) => v - a[i])).size < 4 || b.some((v) => v <= 0));
    const tA = a.reduce((s, v) => s + v, 0);
    const tB = b.reduce((s, v) => s + v, 0);

    const x = rng.int(0, 3);
    const share = (b[x] / tB) * 100;
    const b1 = numberOptions(rng, share, [(a[x] / tA) * 100, (b[x] / tA) * 100, (b[x] / (tB - b[x])) * 100], (v) => pct(v));

    const inc = b.map((v, i) => v - a[i]);
    const best = inc.indexOf(Math.max(...inc));
    const bestPct = b.map((v, i) => (v - a[i]) / a[i]).reduce((m, v, i, arr) => (v > arr[m] ? i : m), 0);
    const b2 = textOptions(rng, regions[best], regions.filter((_, i) => i !== best), 4, regions);

    const tch = ((tB - tA) / tA) * 100;
    const b3 = numberOptions(rng, Math.abs(tch), [Math.abs(((tB - tA) / tB) * 100), Math.abs(tB - tA)], (v) => pct(v));

    const ups = [0, 1, 2, 3].filter((i) => inc[i] > 0 && i !== x);
    const z = ups.length ? rng.pick(ups) : x;
    const growth = (b[z] - a[z]) / a[z];
    const next = b[z] * (1 + growth);
    const b4 = numberOptions(rng, next, [b[z] + (b[z] - a[z]), b[z] * growth, a[z] * (1 + growth)], (v) => `${num(v, 1)} thousand`);

    return {
      id,
      category: 'numerical',
      title: `${company}: regional sales`,
      exhibits: [
        {
          type: 'bar',
          title: `${company}: units sold by region (thousands)`,
          unit: 'Units sold (thousands)',
          categories: regions,
          series: [
            { name: String(y), values: a },
            { name: String(y + 1), values: b },
          ],
        },
      ],
      questions: [
        q({
          id: `${id}-1`,
          prompt: `What percentage of all units sold in ${y + 1} were sold in the ${regions[x]} region?`,
          built: b1,
          formula: 'Share = region ÷ total × 100',
          explanation: `${b[x]} of the ${tB} thousand units sold in ${y + 1} were in the ${regions[x]}: ${pct(share)}.`,
          solution: [`${y + 1} total = ${b.join(' + ')} = ${tB}`, `${b[x]} ÷ ${tB} × 100 = ${pct(share)}`],
          wrong: notes(b1, [[pct((a[x] / tA) * 100), `This uses the ${y} figures.`]]),
        }),
        q({
          id: `${id}-2`,
          prompt: `Which region had the largest increase in the number of units sold from ${y} to ${y + 1}?`,
          built: b2,
          explanation: `${regions[best]} rose by ${inc[best]} thousand units, more than any other region.`,
          solution: regions.map((r, i) => `${r}: ${b[i]} − ${a[i]} = ${inc[i]}`),
          wrong: bestPct !== best ? notes(b2, [[regions[bestPct], `${regions[bestPct]} had the largest percentage increase, but the question asks about the number of units.`]]) : undefined,
        }),
        q({
          id: `${id}-3`,
          prompt: `By what percentage did total units sold ${tch >= 0 ? 'increase' : 'decrease'} from ${y} to ${y + 1}?`,
          built: b3,
          formula: 'Percentage change = (new total − old total) ÷ old total × 100',
          explanation: `Total sales went from ${tA} to ${tB} thousand: ${pct(Math.abs(tch))}.`,
          solution: [`${y}: ${a.join(' + ')} = ${tA}`, `${y + 1}: ${b.join(' + ')} = ${tB}`, `${Math.abs(tB - tA)} ÷ ${tA} × 100 = ${pct(Math.abs(tch))}`],
        }),
        q({
          id: `${id}-4`,
          prompt: `If sales in the ${regions[z]} region grow by the same percentage in ${y + 2} as they did from ${y} to ${y + 1}, how many units will be sold there in ${y + 2}?`,
          built: b4,
          formula: 'Next year = this year × (1 + growth rate)',
          explanation: `${regions[z]} grew by ${pct(growth * 100)}. Applying that to ${b[z]} thousand gives ${num(next, 1)} thousand.`,
          solution: [`Growth = (${b[z]} − ${a[z]}) ÷ ${a[z]} = ${pct(growth * 100)}`, `${b[z]} × (1 + ${num(growth, 4)}) = ${num(next, 1)} thousand`],
          wrong: notes(b4, [[`${num(b[z] + (b[z] - a[z]), 1)} thousand`, 'This adds the same number of units again. The question says the same percentage, which gives a bigger increase from a bigger base.']]),
        }),
      ],
      provenance: gen,
    };
  },
};

/* Monthly operating costs (bar) ----------------------------------------- */

export const monthlyCosts: RawTemplate = {
  id: 'num-costs',
  category: 'numerical',
  build(seed) {
    const rng = createRng(seed);
    const id = `${this.id}-${seed}`;
    const company = rng.pick(COMPANIES);
    const cats = ['Salaries', 'Rent', 'Electricity', 'Transport', 'Maintenance'];
    let v: number[];
    do v = cats.map(() => rng.step(100, 900, 20));
    while (new Set(v).size < 5);
    const total = v.reduce((s, x) => s + x, 0);

    const b1 = numberOptions(rng, total, [total - v[4], total + v[0], total - 100], (x) => `₦${num(x, 0)} thousand`);

    const top = v.indexOf(Math.max(...v));
    const share = (v[top] / total) * 100;
    const b2 = numberOptions(rng, share, [(v[top] / (total - v[top])) * 100, v[top] / 10], (x) => pct(x));

    const [i, j] = rng.sample([0, 1, 2, 3, 4], 2);
    const d = Math.abs(v[i] - v[j]);
    const b3 = numberOptions(rng, d, [v[i] + v[j], d * 2, d + 20], (x) => `₦${num(x, 0)} thousand`);

    const k = rng.int(0, 4);
    const r = rng.pick([10, 20, 25, 50]);
    const nv = (v[k] * (100 + r)) / 100;
    const b4 = numberOptions(rng, nv, [v[k] + r, (v[k] * r) / 100, (v[k] * (100 - r)) / 100], (x) => `₦${num(x, 1)} thousand`);

    return {
      id,
      category: 'numerical',
      title: `${company}: monthly costs`,
      exhibits: [
        {
          type: 'bar',
          title: `${company}: operating costs in March (₦ thousand)`,
          unit: '₦ thousand',
          categories: cats,
          series: [{ name: 'Cost', values: v }],
        },
      ],
      questions: [
        q({
          id: `${id}-1`,
          prompt: `What were ${company}'s total operating costs in March?`,
          built: b1,
          explanation: `Adding the five bars gives ₦${num(total, 0)} thousand.`,
          solution: [`${v.join(' + ')} = ${num(total, 0)}`],
        }),
        q({
          id: `${id}-2`,
          prompt: 'What percentage of total costs was the largest single cost?',
          built: b2,
          formula: 'Share = largest cost ÷ total × 100',
          explanation: `${cats[top]} (₦${v[top]} thousand) is ${pct(share)} of ₦${num(total, 0)} thousand.`,
          solution: [`Largest cost: ${cats[top]} = ${v[top]}`, `${v[top]} ÷ ${num(total, 0)} × 100 = ${pct(share)}`],
          wrong: notes(b2, [[pct((v[top] / (total - v[top])) * 100), 'This divides by the other costs only. The share must be of the total, which includes the largest cost.']]),
        }),
        q({
          id: `${id}-3`,
          prompt: `How much more was spent on ${v[i] >= v[j] ? cats[i].toLowerCase() : cats[j].toLowerCase()} than on ${v[i] >= v[j] ? cats[j].toLowerCase() : cats[i].toLowerCase()}?`,
          built: b3,
          explanation: `The difference between the two bars is ₦${num(d, 0)} thousand.`,
          solution: [`${Math.max(v[i], v[j])} − ${Math.min(v[i], v[j])} = ${d}`],
        }),
        q({
          id: `${id}-4`,
          prompt: `${cats[k]} costs are expected to rise by ${r}% in April. What will they be?`,
          built: b4,
          formula: `New cost = March cost × (100 + ${r})%`,
          explanation: `₦${v[k]} thousand × ${(100 + r) / 100} = ₦${num(nv, 1)} thousand.`,
          solution: [`${v[k]} × ${r}% = ${num((v[k] * r) / 100, 1)}`, `${v[k]} + ${num((v[k] * r) / 100, 1)} = ${num(nv, 1)}`],
          wrong: notes(b4, [[`₦${num((v[k] * r) / 100, 1)} thousand`, 'This is the size of the rise, not the new cost.']]),
        }),
      ],
      provenance: gen,
    };
  },
};

