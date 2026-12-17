// Multi-step numerical sets modelled on the harder questions in the Dragnet
// study pack: reverse percentages, forecasts from a percentage-change chart,
// combining a chart with a table, unit changes and "which years" questions.
// All data is generated; none of it is copied from the pack.

import { createRng } from '../../lib/rng';
import { naira, num, pct, round } from '../../lib/format';
import { notes, numberOptions, textOptions } from '../../lib/options';
import { COMPANIES, composition, numericalQuestion as q, type RawTemplate } from './helpers';

const gen = { kind: 'generated' as const, note: 'Generated practice set in the style of the Dragnet numerical tests.' };
const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0);
const million = (v: number, dp = 2) => `₦${num(v, dp)} million`;
const billion = (v: number, dp = 2) => `₦${num(v, dp)} billion`;
const nearest1000 = (v: number) => naira(Math.round(v / 1000) * 1000, 0);

/* Research spend: % change chart + project table ------------------------ */

export const researchSpend: RawTemplate = {
  id: 'num-research',
  category: 'numerical',
  build(seed) {
    const rng = createRng(seed);
    const id = `${this.id}-${seed}`;
    const company = rng.pick(COMPANIES);
    const y = rng.int(2019, 2023);
    let p: number[];
    do p = [0, 1, 2, 3, 4].map(() => rng.pick([-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2, 2.5, 3]));
    while (new Set(p).size < 4 || !p.some((v) => v < 0) || sum(p) <= 0 || p[3] === p[4]);
    const names = ['Sensor upgrade', 'Pipe coatings', 'Solar pumps', 'Data platform', 'Safety systems'];
    let spend: number[];
    do spend = names.map(() => round(rng.step(250, 750, 5) + rng.pick([0, 0.2, 0.4, 0.6, 0.8]), 1));
    while (new Set(spend).size < 5);
    const T = round(sum(spend), 1); // ₦ thousand

    const f = T * (1 + p[4] / 100);
    const b1 = numberOptions(rng, f / 1000, [(T * (1 + (p[4] - p[3]) / 100)) / 1000, (T * (1 - p[4] / 100)) / 1000, T / 1000], (v) => million(v));

    const prev = Math.round((T * 1000) / (1 + p[3] / 100) / 1000) * 1000;
    const wrongPrev = Math.round((T * 1000 * (1 - p[3] / 100)) / 1000) * 1000;
    const diffPrev = Math.round((T * 1000 * (1 + (p[2] - p[3]) / 100)) / 1000) * 1000;
    const b2 = numberOptions(rng, prev, [wrongPrev, diffPrev, Math.round(T) * 1000], nearest1000);

    const avg = sum(p) / 5;
    const b3 = numberOptions(rng, avg, [sum(p.slice(0, 4)) / 4, sum(p) / 4, sum(p.map(Math.abs)) / 5], (v) => pct(v, 2));

    const k = rng.pick([2.5, 5, 7.5]);
    const sorted = [...spend].sort((a, b) => b - a);
    const top2 = sorted[0] + sorted[1];
    const delayed = Math.round((T + (k / 100) * top2) * 1000 / 1000) * 1000;
    const b4 = numberOptions(
      rng,
      delayed,
      [Math.round(T * (1 + k / 100)) * 1000, Math.round(T + (k / 100) * sorted[0]) * 1000, Math.round(T + (k / 100) * (sorted[3] + sorted[4])) * 1000],
      nearest1000,
    );

    const years = [y - 3, y - 2, y - 1, y].map(String).concat(`${y + 1} (forecast)`);
    return {
      id,
      category: 'numerical',
      title: `${company}: research spending`,
      exhibits: [
        {
          type: 'line',
          title: 'Change in total research spend compared with the previous year (%)',
          unit: '% change on previous year',
          categories: years,
          series: [{ name: '% change', values: p }],
          valueSuffix: '%',
        },
        {
          type: 'table',
          title: `Research spend by project in ${y} (₦ thousand)`,
          columns: ['Project', 'Spend (₦ thousand)'],
          rows: [...names.map((n, i) => [n, num(spend[i], 1, true)]), ['Total', num(T, 1, true)]],
          note: `The ${y + 1} figure on the chart is a forecast.`,
        },
      ],
      questions: [
        q({
          id: `${id}-1`,
          prompt: `If the forecast proves accurate, what will total research spend be in ${y + 1}?`,
          built: b1,
          formula: `${y + 1} spend = ${y} spend × (1 + change ÷ 100)`,
          explanation: `The ${y} total is ₦${num(T, 1)} thousand. The chart forecasts a ${p[4]}% change, giving ${million(f / 1000)}.`,
          solution: [`${y} total = ${spend.map((s) => num(s, 1)).join(' + ')} = ${num(T, 1)} (₦ thousand)`, `${num(T, 1)} × ${num(1 + p[4] / 100, 3)} = ${num(f, 1)} thousand = ${million(f / 1000)}`],
          wrong: notes(b1, [[million((T * (1 + (p[4] - p[3]) / 100)) / 1000), `This uses the difference between the ${y + 1} and ${y} bars. Each value is already the change on the previous year.`]]),
        }),
        q({
          id: `${id}-2`,
          prompt: `What was total research spend in ${y - 1}, to the nearest ₦1,000?`,
          built: b2,
          formula: `${y - 1} spend = ${y} spend ÷ (1 + ${y} change ÷ 100)`,
          explanation: `Spend changed by ${p[3]}% from ${y - 1} to ${y}, so divide the ${y} total by ${num(1 + p[3] / 100, 3)}: ${naira(prev, 0)}.`,
          solution: [`${y} total = ₦${num(T * 1000, 0)}`, `${y} was ${p[3]}% on ${y - 1}: ${y - 1} × ${num(1 + p[3] / 100, 3)} = ${num(T * 1000, 0)}`, `${y - 1} = ${num(T * 1000, 0)} ÷ ${num(1 + p[3] / 100, 3)} = ${naira(prev, 0)}`],
          wrong: notes(b2, [
            [naira(wrongPrev, 0), `This reverses the change by taking ${Math.abs(p[3])}% off the ${y} figure. A percentage change must be undone by dividing, because it was worked out on the ${y - 1} figure.`],
            [naira(diffPrev, 0), 'This uses the difference between two bars. Each bar is already the change on the year before.'],
          ]),
        }),
        q({
          id: `${id}-3`,
          prompt: `If the forecast proves accurate, what is the average annual percentage change in research spend across the five years shown?`,
          built: b3,
          formula: 'Average = sum of the five changes ÷ 5',
          explanation: `(${p.join(' + ').replace(/\+ -/g, '− ')}) ÷ 5 = ${pct(avg, 2)}.`,
          solution: [`Sum = ${num(sum(p), 1)}`, `${num(sum(p), 1)} ÷ 5 = ${pct(avg, 2)}`],
          wrong: notes(b3, [[pct(sum(p.map(Math.abs)) / 5, 2), 'This treats the falls as rises. Negative changes must be subtracted.']]),
        }),
        q({
          id: `${id}-4`,
          prompt: `Delays at the end of ${y} increased the cost of each of the two most expensive projects by ${k}%. What was the revised total research spend for ${y}, to the nearest ₦1,000?`,
          built: b4,
          explanation: `The two most expensive projects cost ₦${num(top2, 1)} thousand together. ${k}% of that is ₦${num((k / 100) * top2, 2)} thousand, giving ${naira(delayed, 0)}.`,
          solution: [`Two largest: ${num(sorted[0], 1)} + ${num(sorted[1], 1)} = ${num(top2, 1)}`, `${k}% × ${num(top2, 1)} = ${num((k / 100) * top2, 2)}`, `${num(T, 1)} + ${num((k / 100) * top2, 2)} = ${num(T + (k / 100) * top2, 2)} thousand ≈ ${naira(delayed, 0)}`],
          wrong: notes(b4, [[naira(Math.round(T * (1 + k / 100)) * 1000, 0), `This adds ${k}% to every project, not just the two most expensive.`]]),
        }),
      ],
      provenance: gen,
    };
  },
};

/* Leisure park: revenue by stream + attendance ------------------------- */

export const leisurePark: RawTemplate = {
  id: 'num-leisure-park',
  category: 'numerical',
  build(seed) {
    const rng = createRng(seed);
    const id = `${this.id}-${seed}`;
    const park = rng.pick(['Lekki Leisure Park', 'Riverside Fun Park', 'Plateau Adventure Park', 'Coastline Water Park']);
    const y = rng.int(2018, 2021);
    const yrs = [y, y + 1, y + 2, y + 3];
    let rides: number[];
    let food: number[];
    let games: number[];
    do {
      rides = yrs.map(() => rng.int(40, 95) / 10);
      food = yrs.map(() => rng.int(15, 45) / 10);
      games = yrs.map(() => rng.int(8, 30) / 10);
    } while (Math.abs(sum(rides) - sum(food) - sum(games)) < 1);
    let att: number[];
    do {
      att = [rng.step(900, 1500, 10)];
      for (let i = 1; i < 5; i++) att.push(att[i - 1] + rng.pick([-80, -50, -30, 40, 60, 90, 110]));
    } while (att[4] === att[0] || new Set(att.slice(0, 4)).size < 4);

    const diff = round(Math.abs(sum(rides) - sum(food) - sum(games)), 1);
    const b1 = numberOptions(rng, diff, [diff / 10, diff * 10, round(sum(rides) - sum(food), 1)], (v) => billion(v, 2));

    const k = rng.int(0, 3);
    const per = (food[k] * 1e9) / (att[k] * 1000);
    const other = k === 3 ? 2 : k + 1;
    const b2 = numberOptions(rng, per, [per * 10, per / 10, (food[k] * 1e9) / (att[other] * 1000)], (v) => naira(v, 2));

    const fee = rng.pick([1500, 2000, 2500]);
    const feeRev = att.slice(0, 4).map((a) => (a * 1000 * fee) / 1e6);
    const sortedRev = [...feeRev].sort((a, b) => a - b);
    const cut = rng.int(1, 2);
    // A round threshold that sits strictly between the cut-th and (cut+1)-th lowest years.
    const [lo, hi] = [sortedRev[cut - 1], sortedRev[cut]];
    const threshold = [10, 5, 1].map((u) => Math.floor(lo / u) * u + u).find((t) => t > lo && t < hi) ?? round((lo + hi) / 2, 1);
    const below = yrs.filter((_, i) => feeRev[i] < threshold);
    const label = (ys: number[]) => ys.join(' and ');
    const subsets = [[0], [1], [2], [3], [0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].map((s) => label(s.map((i) => yrs[i])));
    const b3 = textOptions(rng, label(below), rng.shuffle(subsets.filter((s) => s !== label(below))));

    const ch = ((att[4] - att[0]) / 4) * 1000;
    const dir = (v: number) => (v >= 0 ? 'increase' : 'decrease');
    const fmt = (v: number) => `${num(Math.abs(v), 0)} ${dir(v)}`;
    const b4 = textOptions(rng, fmt(ch), [fmt(-ch), fmt(((att[4] - att[0]) / 5) * 1000), fmt(((att[3] - att[0]) / 3) * 1000), fmt(((att[4] - att[1]) / 3) * 1000), fmt(ch * 1.1)]);

    return {
      id,
      category: 'numerical',
      title: `${park}`,
      exhibits: [
        {
          type: 'bar',
          title: `${park}: revenue by source (₦ billion)`,
          unit: '₦ billion',
          categories: yrs.map(String),
          series: [
            { name: 'Rides', values: rides },
            { name: 'Food and drink', values: food },
            { name: 'Games', values: games },
          ],
        },
        {
          type: 'table',
          title: 'Visitors each year (thousands)',
          columns: ['Year', 'Visitors (thousands)'],
          rows: [...yrs.map((yr, i) => [String(yr), num(att[i], 0)]), [`${y + 4} (forecast)`, num(att[4], 0)]],
        },
      ],
      questions: [
        q({
          id: `${id}-1`,
          prompt: `Over ${y}–${y + 3} inclusive, by how much did revenue from Rides differ from the combined revenue of Food and drink and Games?`,
          built: b1,
          explanation: `Rides earned ₦${num(sum(rides), 1)} billion; Food and drink plus Games earned ₦${num(sum(food) + sum(games), 1)} billion. The difference is ${billion(diff)}.`,
          solution: [`Rides: ${rides.join(' + ')} = ${num(sum(rides), 1)}`, `Food and drink: ${food.join(' + ')} = ${num(sum(food), 1)}`, `Games: ${games.join(' + ')} = ${num(sum(games), 1)}`, `|${num(sum(rides), 1)} − ${num(sum(food), 1)} − ${num(sum(games), 1)}| = ${num(diff, 1)}`],
          wrong: notes(b1, [[billion(round(sum(rides) - sum(food), 1)), 'This leaves out Games. The question compares Rides with Food and drink and Games together.']]),
        }),
        q({
          id: `${id}-2`,
          prompt: `What was the average amount spent on food and drink per visitor in ${yrs[k]}?`,
          built: b2,
          formula: 'Average = revenue ÷ visitors (convert both to units first)',
          explanation: `₦${num(food[k], 1)} billion ÷ ${num(att[k] * 1000, 0)} visitors = ${naira(per, 2)}.`,
          solution: [`Revenue = ₦${num(food[k] * 1e9, 0)}`, `Visitors = ${num(att[k] * 1000, 0)}`, `${num(food[k] * 1e9, 0)} ÷ ${num(att[k] * 1000, 0)} = ${naira(per, 2)}`],
          wrong: notes(b2, [
            [naira(per * 10, 2), 'Check the units: revenue is in billions and visitors are in thousands.'],
            [naira(per / 10, 2), 'Check the units: revenue is in billions and visitors are in thousands.'],
          ]),
        }),
        q({
          id: `${id}-3`,
          prompt: `Each visitor pays an entrance fee of ₦${num(fee, 0)}. In which year or years was entrance fee revenue less than ₦${num(threshold, 0)} million?`,
          built: b3,
          explanation: `Only ${label(below)} had entrance fee revenue below ₦${num(threshold, 0)} million.`,
          solution: yrs.map((yr, i) => `${yr}: ${num(att[i] * 1000, 0)} × ₦${num(fee, 0)} = ₦${num(feeRev[i], 1)} million`),
        }),
        q({
          id: `${id}-4`,
          prompt: `If the ${y + 4} forecast proves accurate, what will be the average annual change in visitor numbers from ${y} to ${y + 4}?`,
          built: b4,
          formula: 'Average annual change = (last − first) ÷ number of yearly changes',
          explanation: `From ${num(att[0], 0)} thousand to ${num(att[4], 0)} thousand is four yearly changes: ${fmt(ch)} a year on average.`,
          solution: [`Change = ${num(att[4], 0)} − ${num(att[0], 0)} = ${num(att[4] - att[0], 0)} thousand`, `${num(att[4] - att[0], 0)} ÷ 4 = ${num((att[4] - att[0]) / 4, 1)} thousand = ${fmt(ch)}`],
          wrong: notes(b4, [[fmt(((att[4] - att[0]) / 5) * 1000), 'Five years contain only four year-on-year changes, so divide by 4, not 5.']]),
        }),
      ],
      provenance: gen,
    };
  },
};

/* Department budget: pie of shares + table of totals -------------------- */

export const departmentBudget: RawTemplate = {
  id: 'num-dept-budget',
  category: 'numerical',
  build(seed) {
    const rng = createRng(seed);
    const id = `${this.id}-${seed}`;
    const company = rng.pick(COMPANIES);
    const y = rng.int(2021, 2025);
    const depts = ['Operations', 'Engineering', 'Marketing', 'Finance', 'IT'];
    let s: number[];
    do s = composition(rng.next, 100, 5, 5, 10);
    while (new Set(s).size < 4);
    const T0 = rng.step(400, 900, 10);
    const T1 = round(T0 * (1 + rng.pick([4, 5, 6, 8, 10]) / 100), 1);
    const T2 = round(T1 * (1 + rng.pick([2.5, 5, 7.5, 12.5]) / 100), 1);

    const [a, b, c] = rng.sample([0, 1, 2, 3, 4], 3);
    const v1 = (s[a] * T2) / 100;
    const b1 = numberOptions(rng, v1, [(s[a] * T1) / 100, (s[a] * T0) / 100, (s[a] * (T2 - T1)) / 100], (v) => million(v, 2));

    const inc = (s[b] * (T2 - T1)) / 100;
    const b2 = numberOptions(rng, inc, [(s[b] * (T2 - T0)) / 100, T2 - T1, ((T2 - T1) / T1) * s[b]], (v) => million(v, 2));

    const cutPct = rng.pick([10, 20, 25, 30]);
    const saved = (cutPct / 100) * (s[a] * T1) / 100;
    const newC = (s[c] * T1) / 100 + saved / 2;
    const b3 = numberOptions(rng, newC, [(s[c] * T1) / 100 + saved, (s[c] * T1) / 100, (s[c] * T1 * (1 + cutPct / 100)) / 100], (v) => million(v, 2));

    const up = rng.pick([5, 10, 15]);
    const need = (((s[b] * T1) / 100) * (1 + up / 100) * 100) / T2;
    const b4 = numberOptions(rng, need, [s[b] * (1 + up / 100), s[b] + up, (((s[b] * T0) / 100) * (1 + up / 100) * 100) / T2], (v) => pct(v, 2));

    return {
      id,
      category: 'numerical',
      title: `${company}: departmental budget`,
      exhibits: [
        { type: 'pie', title: `Share of the ${y} budget by department (%)`, slices: depts.map((d, i) => ({ label: d, value: s[i] })) },
        {
          type: 'table',
          title: 'Total budget (₦ million)',
          columns: ['Year', 'Total budget (₦ million)'],
          rows: [[String(y - 1), num(T0, 1)], [String(y), num(T1, 1)], [`${y + 1} (planned)`, num(T2, 1)]],
          note: 'Unless a question says otherwise, assume each department keeps the same share of the budget every year.',
        },
      ],
      questions: [
        q({
          id: `${id}-1`,
          prompt: `What will the ${depts[a]} budget be in ${y + 1}?`,
          built: b1,
          explanation: `${s[a]}% of ₦${num(T2, 1)} million = ${million(v1)}.`,
          solution: [`${depts[a]} share = ${s[a]}%`, `${s[a]}% × ${num(T2, 1)} = ${num(v1, 2)}`],
          wrong: notes(b1, [[million((s[a] * T1) / 100), `This uses the ${y} total, not the planned ${y + 1} total.`]]),
        }),
        q({
          id: `${id}-2`,
          prompt: `By how much will the ${depts[b]} budget increase from ${y} to ${y + 1}?`,
          built: b2,
          explanation: `The total rises by ₦${num(T2 - T1, 1)} million and ${depts[b]} gets ${s[b]}% of it: ${million(inc)}.`,
          solution: [`Total increase = ${num(T2, 1)} − ${num(T1, 1)} = ${num(T2 - T1, 1)}`, `${s[b]}% × ${num(T2 - T1, 1)} = ${num(inc, 2)}`],
          wrong: notes(b2, [[million(T2 - T1), 'This is the increase in the whole budget, not one department’s share of it.']]),
        }),
        q({
          id: `${id}-3`,
          prompt: `In ${y}, the ${depts[a]} budget was cut by ${cutPct}% and the money saved was shared equally between ${depts[c]} and one other department. What was the ${depts[c]} budget after the change?`,
          built: b3,
          explanation: `${depts[a]} had ₦${num((s[a] * T1) / 100, 2)} million; ${cutPct}% of that is ₦${num(saved, 2)} million. Half goes to ${depts[c]}: ₦${num((s[c] * T1) / 100, 2)} + ₦${num(saved / 2, 2)} = ${million(newC)}.`,
          solution: [`${depts[a]}: ${s[a]}% × ${num(T1, 1)} = ${num((s[a] * T1) / 100, 2)}`, `Saved: ${cutPct}% × ${num((s[a] * T1) / 100, 2)} = ${num(saved, 2)}`, `${depts[c]}: ${s[c]}% × ${num(T1, 1)} = ${num((s[c] * T1) / 100, 2)}`, `${num((s[c] * T1) / 100, 2)} + ${num(saved, 2)} ÷ 2 = ${num(newC, 2)}`],
          wrong: notes(b3, [[million((s[c] * T1) / 100 + saved), `This gives all of the saving to ${depts[c]}. It is shared equally between two departments.`]]),
        }),
        q({
          id: `${id}-4`,
          prompt: `${depts[b]} wants its ${y + 1} budget to be ${up}% higher than its ${y} budget. What share of the planned ${y + 1} total would it need?`,
          built: b4,
          formula: `Share = required amount ÷ ${y + 1} total × 100`,
          explanation: `${depts[b]} had ₦${num((s[b] * T1) / 100, 2)} million in ${y}. ${up}% more is ₦${num(((s[b] * T1) / 100) * (1 + up / 100), 2)} million, which is ${pct(need, 2)} of ₦${num(T2, 1)} million.`,
          solution: [`${y}: ${s[b]}% × ${num(T1, 1)} = ${num((s[b] * T1) / 100, 2)}`, `× ${num(1 + up / 100, 2)} = ${num(((s[b] * T1) / 100) * (1 + up / 100), 2)}`, `÷ ${num(T2, 1)} × 100 = ${pct(need, 2)}`],
          wrong: notes(b4, [[pct(s[b] * (1 + up / 100), 2), `This raises the share by ${up}%, but the total budget also grows, so the share needed is smaller.`]]),
        }),
      ],
      provenance: gen,
    };
  },
};

/* Exports priced in dollars + exchange-rate line ------------------------ */

export const exportEarnings: RawTemplate = {
  id: 'num-exports',
  category: 'numerical',
  build(seed) {
    const rng = createRng(seed);
    const id = `${this.id}-${seed}`;
    const company = rng.pick(['Benue Agro', 'Kora Foods', 'Zaria Mills', 'Akure Beverages']);
    const products = ['Cocoa', 'Sesame', 'Cashew', 'Ginger'];
    const t = products.map(() => rng.step(120, 900, 10));
    const pr = products.map(() => rng.step(900, 3600, 50));
    let r: number[];
    do {
      r = [rng.step(1380, 1600, 10)];
      for (let i = 1; i < 4; i++) r.push(r[i - 1] + rng.pick([-40, -20, 20, 40, 60, 80]));
    } while (r[3] <= r[0] || new Set(r).size < 4);
    const [x, z] = rng.sample([0, 1, 2, 3], 2);

    const v1 = (t[x] * pr[x] * r[2]) / 1e6;
    const b1 = numberOptions(rng, v1, [(t[x] * pr[x] * r[1]) / 1e6, (t[x] * pr[x] * r[3]) / 1e6, (t[x] * pr[x] * r[2]) / 1e7], (v) => million(v, 1));

    const usd = sum(t.map((tt, i) => tt * pr[i])) / 1000;
    const b2 = numberOptions(rng, usd, [(sum(t) * sum(pr)) / 4 / 1000, usd - (t[x] * pr[x]) / 1000, (sum(t) * pr[x]) / 1000], (v) => `US$${num(v, 1)} thousand`);

    const k = rng.pick([5, 8, 10, 12, 15]);
    const v3 = (t[z] * pr[z] * (1 - k / 100) * r[3]) / 1e6;
    const b3 = numberOptions(rng, v3, [(t[z] * pr[z] * r[3]) / 1e6, (t[z] * pr[z] * (1 - k / 100) * r[2]) / 1e6, (t[z] * pr[z] * (1 - k / 100) ** 2 * r[3]) / 1e6], (v) => million(v, 1));

    const ch = ((r[3] - r[0]) / r[0]) * 100;
    const b4 = numberOptions(rng, ch, [((r[3] - r[0]) / r[3]) * 100, ((r[3] - r[1]) / r[1]) * 100], (v) => pct(v, 2));

    return {
      id,
      category: 'numerical',
      title: `${company}: export earnings`,
      exhibits: [
        { type: 'line', title: 'Average exchange rate each quarter (₦ per US$1)', unit: '₦ per US$1', categories: ['Q1', 'Q2', 'Q3', 'Q4'], series: [{ name: '₦ per US$1', values: r }] },
        {
          type: 'table',
          title: 'Exports in Q3',
          columns: ['Product', 'Tonnes exported', 'Price (US$ per tonne)'],
          rows: products.map((p, i) => [p, num(t[i], 0), num(pr[i], 0)]),
          note: 'Export earnings are converted to naira at the average rate for the quarter in which they are earned.',
        },
      ],
      questions: [
        q({
          id: `${id}-1`,
          prompt: `What were ${products[x]} export earnings in Q3, in naira?`,
          built: b1,
          formula: 'Naira = tonnes × US$ price × exchange rate',
          explanation: `${num(t[x], 0)} × US$${num(pr[x], 0)} × ${num(r[2], 0)} = ${million(v1, 1)}.`,
          solution: [`US$ value = ${num(t[x], 0)} × ${num(pr[x], 0)} = US$${num(t[x] * pr[x], 0)}`, `× ${num(r[2], 0)} = ₦${num(t[x] * pr[x] * r[2], 0)} = ${million(v1, 1)}`],
          wrong: notes(b1, [[million((t[x] * pr[x] * r[1]) / 1e6, 1), 'This uses the Q2 rate. The exports were earned in Q3.']]),
        }),
        q({
          id: `${id}-2`,
          prompt: 'What was the total US dollar value of all four products exported in Q3?',
          built: b2,
          explanation: `Multiply tonnes by price for each product and add: US$${num(usd, 1)} thousand.`,
          solution: products.map((p, i) => `${p}: ${num(t[i], 0)} × ${num(pr[i], 0)} = ${num(t[i] * pr[i], 0)}`).concat(`Total = US$${num(usd * 1000, 0)} = US$${num(usd, 1)} thousand`),
          wrong: notes(b2, [[`US$${num((sum(t) * sum(pr)) / 4 / 1000, 1)} thousand`, 'This multiplies total tonnes by the average price. Each product must be multiplied by its own price.']]),
        }),
        q({
          id: `${id}-3`,
          prompt: `In Q4, ${products[z]} exported the same tonnage as in Q3, but its US$ price fell by ${k}%. What were ${products[z]} export earnings in Q4, in naira?`,
          built: b3,
          explanation: `New price = US$${num(pr[z] * (1 - k / 100), 1)}. ${num(t[z], 0)} × ${num(pr[z] * (1 - k / 100), 1)} × ${num(r[3], 0)} (Q4 rate) = ${million(v3, 1)}.`,
          solution: [`Q4 price = ${num(pr[z], 0)} × ${num(1 - k / 100, 2)} = ${num(pr[z] * (1 - k / 100), 1)}`, `${num(t[z], 0)} × ${num(pr[z] * (1 - k / 100), 1)} × ${num(r[3], 0)} = ${million(v3, 1)}`],
          wrong: notes(b3, [[million((t[z] * pr[z] * (1 - k / 100) * r[2]) / 1e6, 1), 'This uses the Q3 exchange rate. Q4 earnings convert at the Q4 rate.']]),
        }),
        q({
          id: `${id}-4`,
          prompt: 'By what percentage did the naira price of US$1 rise from Q1 to Q4?',
          built: b4,
          formula: 'Percentage change = (Q4 − Q1) ÷ Q1 × 100',
          explanation: `${num(r[0], 0)} to ${num(r[3], 0)} is a rise of ${pct(ch, 2)}.`,
          solution: [`${num(r[3], 0)} − ${num(r[0], 0)} = ${num(r[3] - r[0], 0)}`, `${num(r[3] - r[0], 0)} ÷ ${num(r[0], 0)} × 100 = ${pct(ch, 2)}`],
          wrong: notes(b4, [[pct(((r[3] - r[0]) / r[3]) * 100, 2), 'This divides by the Q4 rate. Percentage change is worked out on the starting value.']]),
        }),
      ],
      provenance: gen,
    };
  },
};

/* Factory output and defects -------------------------------------------- */

export const factoryDefects: RawTemplate = {
  id: 'num-defects',
  category: 'numerical',
  build(seed) {
    const rng = createRng(seed);
    const id = `${this.id}-${seed}`;
    const company = rng.pick(COMPANIES);
    const plants = ['Aba', 'Kano', 'Ibadan', 'Onitsha'];
    let u: number[];
    let d: number[];
    let good: number[];
    do {
      u = plants.map(() => rng.step(40, 160, 5));
      d = plants.map(() => rng.pick([1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 8]));
      good = u.map((v, i) => v * 1000 * (1 - d[i] / 100));
    } while (new Set(u).size < 4 || new Set(good).size < 4);
    const cost = plants.map(() => rng.step(800, 3000, 50));
    const units = (v: number) => `${num(v, 0)} units`;

    const def = u.map((v, i) => (v * 1000 * d[i]) / 100);
    const totalDef = sum(def);
    const b1 = numberOptions(rng, totalDef, [(sum(u) * 1000 * sum(d)) / 4 / 100, totalDef - def[0], totalDef * 10], units);

    const best = good.indexOf(Math.max(...good));
    const b2 = textOptions(rng, plants[best], plants.filter((_, i) => i !== best), 4, plants);

    const f = rng.int(0, 3);
    const c3 = (def[f] * cost[f]) / 1e6;
    const b3 = numberOptions(rng, c3, [(u[f] * 1000 * cost[f]) / 1e6 / 10, (def[f] * cost[(f + 1) % 4]) / 1e6, c3 * 10], (v) => million(v, 2));

    const g = (f + rng.int(1, 3)) % 4;
    const extra = def[g] / 2;
    const b4 = numberOptions(rng, extra, [def[g], (u[g] * 1000 * (100 - d[g] / 2)) / 100, extra * 2.5], units);

    return {
      id,
      category: 'numerical',
      title: `${company}: output and defects`,
      exhibits: [
        { type: 'bar', title: 'Units produced last month (thousands)', unit: 'Units (thousands)', categories: plants, series: [{ name: 'Units produced', values: u }] },
        {
          type: 'table',
          title: 'Quality and cost by factory',
          columns: ['Factory', 'Defect rate', 'Cost per unit'],
          rows: plants.map((p, i) => [p, pct(d[i]), naira(cost[i], 0)]),
          note: 'Defect rate = percentage of units produced that fail inspection.',
        },
      ],
      questions: [
        q({
          id: `${id}-1`,
          prompt: 'How many defective units were produced across all four factories last month?',
          built: b1,
          explanation: `Work out each factory’s defective units and add them: ${units(totalDef)}.`,
          solution: plants.map((p, i) => `${p}: ${num(u[i] * 1000, 0)} × ${d[i]}% = ${num(def[i], 0)}`).concat(`Total = ${units(totalDef)}`),
          wrong: notes(b1, [[units((sum(u) * 1000 * sum(d)) / 4 / 100), 'This applies the average defect rate to total output. Each factory has a different rate and output, so work them out separately.']]),
        }),
        q({
          id: `${id}-2`,
          prompt: 'Which factory produced the most units that passed inspection?',
          built: b2,
          explanation: `${plants[best]} produced ${num(good[best], 0)} good units, more than any other factory.`,
          solution: plants.map((p, i) => `${p}: ${num(u[i] * 1000, 0)} × ${num(1 - d[i] / 100, 3)} = ${num(good[i], 0)}`),
        }),
        q({
          id: `${id}-3`,
          prompt: `What was the production cost of the defective units made at ${plants[f]}?`,
          built: b3,
          explanation: `${plants[f]} made ${num(def[f], 0)} defective units at ₦${num(cost[f], 0)} each: ${million(c3)}.`,
          solution: [`Defective units = ${num(u[f] * 1000, 0)} × ${d[f]}% = ${num(def[f], 0)}`, `${num(def[f], 0)} × ₦${num(cost[f], 0)} = ₦${num(def[f] * cost[f], 0)}`],
        }),
        q({
          id: `${id}-4`,
          prompt: `If ${plants[g]} halved its defect rate with the same output, how many more units would pass inspection?`,
          built: b4,
          explanation: `Halving the rate halves the defective units: ${num(def[g], 0)} ÷ 2 = ${units(extra)} more good units.`,
          solution: [`Current defective = ${num(u[g] * 1000, 0)} × ${d[g]}% = ${num(def[g], 0)}`, `New defective = ${num(u[g] * 1000, 0)} × ${d[g] / 2}% = ${num(def[g] / 2, 0)}`, `Difference = ${num(extra, 0)}`],
          wrong: notes(b4, [[units(def[g]), 'This is the current number of defective units. Halving the rate saves only half of them.']]),
        }),
      ],
      provenance: gen,
    };
  },
};

/* Sales visits and conversion -------------------------------------------- */

export const salesVisits: RawTemplate = {
  id: 'num-sales-visits',
  category: 'numerical',
  build(seed) {
    const rng = createRng(seed);
    const id = `${this.id}-${seed}`;
    const company = rng.pick(COMPANIES);
    const people = rng.sample(['Ada', 'Bayo', 'Chika', 'Dele', 'Efe', 'Funke', 'Gbenga', 'Halima'], 4);
    let visits: number[];
    let conv: number[];
    let avg: number[];
    let value: number[];
    do {
      visits = people.map(() => rng.int(40, 90));
      conv = people.map(() => rng.pick([15, 20, 25, 30, 35, 40]));
      avg = people.map(() => rng.step(40, 150, 5));
      value = people.map((_, i) => (visits[i] * conv[i] * avg[i] * 1000) / 100);
    } while (new Set(value).size < 4);
    const [a, b] = rng.sample([0, 1, 2, 3], 2);

    const b1 = numberOptions(rng, value[a], [visits[a] * avg[a] * 1000, (visits[a] * conv[b] * avg[a] * 1000) / 100, value[a] / 10], (v) => naira(v, 0));

    const team = sum(value);
    const b2 = numberOptions(rng, team / 1e6, [(sum(visits) * sum(conv) * sum(avg) * 1000) / 16 / 100 / 1e6, (team - value[3]) / 1e6], (v) => million(v, 2));

    const perVisit = (conv[b] / 100) * avg[b] * 1000;
    let target = Math.round((perVisit * (visits[b] + rng.int(5, 20)) + perVisit * rng.pick([0.3, 0.5, 0.7])) / 10000) * 10000;
    if (Number.isInteger(target / perVisit)) target += 10000;
    const needed = Math.ceil(target / perVisit);
    const b3 = textOptions(
      rng,
      `${needed} visits`,
      [`${needed - 1} visits`, `${needed + 1} visits`, `${Math.ceil(target / (avg[b] * 1000))} visits`, `${needed + 2} visits`],
    );

    const c = rng.pick([2.5, 4, 5]);
    const hi = value.indexOf(Math.max(...value));
    const lo = value.indexOf(Math.min(...value));
    const gap = ((value[hi] - value[lo]) * c) / 100;
    const b4 = numberOptions(rng, gap, [value[hi] - value[lo], (value[hi] * c) / 100, gap * 2], (v) => naira(v, 0));

    return {
      id,
      category: 'numerical',
      title: `${company}: sales team`,
      exhibits: [
        { type: 'bar', title: 'Sales visits made in October', unit: 'Visits', categories: people, series: [{ name: 'Visits', values: visits }] },
        {
          type: 'table',
          title: 'Sales performance in October',
          columns: ['Salesperson', 'Visits that led to a sale', 'Average sale value'],
          rows: people.map((p, i) => [p, `${conv[i]}%`, `₦${num(avg[i], 0)} thousand`]),
        },
      ],
      questions: [
        q({
          id: `${id}-1`,
          prompt: `What was the total value of ${people[a]}’s sales in October?`,
          built: b1,
          formula: 'Sales value = visits × conversion rate × average sale',
          explanation: `${visits[a]} × ${conv[a]}% × ₦${num(avg[a], 0)} thousand = ${naira(value[a], 0)}.`,
          solution: [`Sales = ${visits[a]} × ${conv[a]}% = ${num((visits[a] * conv[a]) / 100, 2)}`, `× ₦${num(avg[a] * 1000, 0)} = ${naira(value[a], 0)}`],
          wrong: notes(b1, [[naira(visits[a] * avg[a] * 1000, 0), 'This assumes every visit led to a sale. Only the percentage shown did.']]),
        }),
        q({
          id: `${id}-2`,
          prompt: 'What was the total value of sales made by the whole team in October?',
          built: b2,
          explanation: `Work out each person’s sales value and add them: ${million(team / 1e6)}.`,
          solution: people.map((p, i) => `${p}: ${visits[i]} × ${conv[i]}% × ${num(avg[i], 0)} thousand = ${naira(value[i], 0)}`).concat(`Total = ${naira(team, 0)}`),
        }),
        q({
          id: `${id}-3`,
          prompt: `${people[b]} wants sales of at least ${naira(target, 0)} in November. With the same conversion rate and average sale value, how many complete visits must ${people[b]} make?`,
          built: b3,
          explanation: `Each visit is worth ${conv[b]}% × ₦${num(avg[b] * 1000, 0)} = ${naira(perVisit, 0)} on average. ${naira(target, 0)} ÷ ${naira(perVisit, 0)} = ${num(target / perVisit, 2)}, so ${needed} complete visits are needed (round up, because ${needed - 1} visits would fall short).`,
          solution: [`Value per visit = ${num(perVisit, 0)}`, `${num(target, 0)} ÷ ${num(perVisit, 0)} = ${num(target / perVisit, 2)}`, `Round up to ${needed}`],
          wrong: notes(b3, [[`${needed - 1} visits`, `This rounds down. ${needed - 1} visits would bring in less than the target.`]]),
        }),
        q({
          id: `${id}-4`,
          prompt: `Each salesperson earns commission of ${c}% of their sales value. How much more commission did the highest earner receive than the lowest?`,
          built: b4,
          explanation: `${people[hi]} sold ${naira(value[hi], 0)} and ${people[lo]} sold ${naira(value[lo], 0)}. ${c}% of the ${naira(value[hi] - value[lo], 0)} difference is ${naira(gap, 0)}.`,
          solution: [`Difference in sales = ${num(value[hi], 0)} − ${num(value[lo], 0)} = ${num(value[hi] - value[lo], 0)}`, `${c}% × ${num(value[hi] - value[lo], 0)} = ${naira(gap, 0)}`],
          wrong: notes(b4, [[naira(value[hi] - value[lo], 0), 'This is the difference in sales, not in commission.']]),
        }),
      ],
      provenance: gen,
    };
  },
};

/* Loan offers ------------------------------------------------------------ */

export const loanOffers: RawTemplate = {
  id: 'num-loans',
  category: 'numerical',
  build(seed) {
    const rng = createRng(seed);
    const id = `${this.id}-${seed}`;
    const lenders = ['Harbour Bank', 'Crest Finance', 'Unity Savings', 'Pillar Credit'];
    const P = rng.step(500000, 3000000, 50000);
    let r: number[];
    let fee: number[];
    let total1: number[];
    do {
      r = rng.sample([12, 13, 14, 15, 16, 18, 20, 22], 4);
      fee = lenders.map(() => rng.step(5000, 60000, 2500));
      total1 = r.map((x, i) => (P * x) / 100 + fee[i]);
    } while (new Set(total1).size < 4 || total1.indexOf(Math.min(...total1)) === r.indexOf(Math.min(...r)) && rng.chance(0.6));

    const a = rng.int(0, 3);
    const ci = P * ((1 + r[a] / 100) ** 2 - 1);
    const b1 = numberOptions(rng, ci, [(2 * P * r[a]) / 100, P * (1 + r[a] / 100) ** 2, (P * r[a]) / 100], (v) => naira(v, 0));

    const cheap = total1.indexOf(Math.min(...total1));
    const lowRate = r.indexOf(Math.min(...r));
    const b2 = textOptions(rng, lenders[cheap], lenders.filter((_, i) => i !== cheap), 4, lenders);

    const dear = total1.indexOf(Math.max(...total1));
    const gap = total1[dear] - total1[cheap];
    const b3 = numberOptions(rng, gap, [(P * (Math.max(...r) - Math.min(...r))) / 100, gap + fee[cheap], Math.abs(fee[dear] - fee[cheap])], (v) => naira(v, 0));

    const b = (a + rng.int(1, 3)) % 4;
    const monthly = (P * (1 + r[b] / 100) + fee[b]) / 12;
    const b4 = numberOptions(rng, monthly, [(P * (1 + r[b] / 100)) / 12, (P + fee[b]) / 12, (P * (1 + r[b] / 100 / 12) + fee[b]) / 12], (v) => naira(v, 2));

    return {
      id,
      category: 'numerical',
      title: 'Comparing loan offers',
      exhibits: [
        { type: 'bar', horizontal: true, title: 'Annual interest rate offered (%)', unit: 'Annual interest rate (%)', categories: lenders, series: [{ name: 'Rate', values: r }], valueSuffix: '%' },
        {
          type: 'table',
          title: 'Arrangement fee (paid once, when the loan starts)',
          columns: ['Lender', 'Arrangement fee'],
          rows: lenders.map((l, i) => [l, naira(fee[i], 0)]),
          note: 'Interest is charged once a year on the amount owed at the start of that year. Nothing is repaid until the end of the loan unless a question says otherwise.',
        },
      ],
      questions: [
        q({
          id: `${id}-1`,
          prompt: `How much interest would be charged in total on a ${naira(P, 0)} loan from ${lenders[a]} over two years?`,
          built: b1,
          formula: 'Interest = P × (1 + r)² − P',
          explanation: `Year 1 interest is charged on ${naira(P, 0)}; year 2 interest is charged on the larger balance. Total interest = ${naira(ci, 0)}.`,
          solution: [`After year 1: ${num(P, 0)} × ${num(1 + r[a] / 100, 2)} = ${num(P * (1 + r[a] / 100), 0)}`, `After year 2: × ${num(1 + r[a] / 100, 2)} = ${num(P * (1 + r[a] / 100) ** 2, 0)}`, `Interest = ${num(P * (1 + r[a] / 100) ** 2, 0)} − ${num(P, 0)} = ${naira(ci, 0)}`],
          wrong: notes(b1, [
            [naira((2 * P * r[a]) / 100, 0), 'This is simple interest. Here interest is charged on the amount owed at the start of each year, which includes year 1’s interest.'],
            [naira(P * (1 + r[a] / 100) ** 2, 0), 'This is the total owed, including the original loan. The question asks for the interest only.'],
          ]),
        }),
        q({
          id: `${id}-2`,
          prompt: `Including the arrangement fee, which lender is cheapest for borrowing ${naira(P, 0)} for one year?`,
          built: b2,
          explanation: `${lenders[cheap]} costs ${naira(total1[cheap], 0)} in interest and fees, the least of the four.`,
          solution: lenders.map((l, i) => `${l}: ${r[i]}% × ${num(P, 0)} + ${num(fee[i], 0)} = ${num(total1[i], 0)}`),
          wrong: cheap !== lowRate ? notes(b2, [[lenders[lowRate], `${lenders[lowRate]} has the lowest rate, but its fee makes it dearer overall.`]]) : undefined,
        }),
        q({
          id: `${id}-3`,
          prompt: `For a one-year loan of ${naira(P, 0)}, what is the difference in total cost (interest plus fee) between the most and least expensive lenders?`,
          built: b3,
          explanation: `${lenders[dear]} costs ${naira(total1[dear], 0)} and ${lenders[cheap]} costs ${naira(total1[cheap], 0)}: a difference of ${naira(gap, 0)}.`,
          solution: lenders.map((l, i) => `${l}: ${num(total1[i], 0)}`).concat(`${num(total1[dear], 0)} − ${num(total1[cheap], 0)} = ${num(gap, 0)}`),
        }),
        q({
          id: `${id}-4`,
          prompt: `A customer borrows ${naira(P, 0)} from ${lenders[b]} for one year and repays the loan, one year’s interest and the fee in 12 equal monthly instalments. How much is each instalment?`,
          built: b4,
          explanation: `Total repaid = ${naira(P, 0)} + ${r[b]}% interest + ${naira(fee[b], 0)} fee = ${naira(P * (1 + r[b] / 100) + fee[b], 0)}. Divided by 12: ${naira(monthly, 2)}.`,
          solution: [`Interest = ${r[b]}% × ${num(P, 0)} = ${num((P * r[b]) / 100, 0)}`, `Total = ${num(P, 0)} + ${num((P * r[b]) / 100, 0)} + ${num(fee[b], 0)} = ${num(P * (1 + r[b] / 100) + fee[b], 0)}`, `÷ 12 = ${naira(monthly, 2)}`],
          wrong: notes(b4, [[naira((P * (1 + r[b] / 100)) / 12, 2), 'This leaves out the arrangement fee.']]),
        }),
      ],
      provenance: gen,
    };
  },
};

/* Population by age ------------------------------------------------------ */

export const populationAge: RawTemplate = {
  id: 'num-population',
  category: 'numerical',
  build(seed) {
    const rng = createRng(seed);
    const id = `${this.id}-${seed}`;
    const kids = rng.int(38, 45);
    const youth = rng.int(17, 22);
    const old = rng.int(3, 5);
    const shares = [kids, youth, 100 - kids - youth - old, old];
    const groups = ['0–14', '15–24', '25–64', '65 and over'];
    const districts = rng.sample(['Lagoon district', 'River district', 'Hill district', 'Valley district', 'Harbour district'], 3);
    let pop: number[];
    let g: number[];
    do {
      pop = districts.map(() => rng.int(25, 95) / 10);
      g = districts.map(() => rng.int(18, 34) / 10);
    } while (new Set(pop).size < 3);
    const [x, yI, z] = [0, 1, 2];
    const people = (v: number) => `${num(v, 0)} people`;
    const thousand = (v: number) => `${num(v, 0)} thousand`;

    const v1 = pop[x] * 1e6 * (shares[0] / 100);
    const b1 = numberOptions(rng, v1, [pop[x] * 1e6 * (shares[1] / 100), pop[x] * 1e5 * (shares[0] / 100), pop[z] * 1e6 * (shares[0] / 100)], people);

    const v2 = pop[yI] * (1 + g[yI] / 100) ** 2;
    const b2 = numberOptions(rng, v2 * 1000, [pop[yI] * (1 + (2 * g[yI]) / 100) * 1000, pop[yI] * (1 + g[yI] / 100) * 1000, pop[yI] * (1 + g[yI] / 100) ** 3 * 1000], thousand);

    const v3 = (pop[z] / (1 + g[z] / 100)) * 1000;
    const b3 = numberOptions(rng, v3, [pop[z] * (1 - g[z] / 100) * 1000, pop[z] * 1000, (pop[z] / (1 + g[yI] / 100)) * 1000], thousand);

    const work = (shares[1] + shares[2]) / 100;
    const hi = pop[x] >= pop[z] ? x : z;
    const lo = hi === x ? z : x;
    const v4 = (pop[hi] - pop[lo]) * work * 1000;
    const b4 = numberOptions(rng, v4, [(pop[hi] - pop[lo]) * (shares[2] / 100) * 1000, (pop[hi] - pop[lo]) * 1000, (pop[hi] - pop[lo]) * (1 - shares[0] / 100) * 1000], thousand);

    return {
      id,
      category: 'numerical',
      title: 'Population by district',
      exhibits: [
        { type: 'pie', title: 'Population by age group (%)', slices: groups.map((l, i) => ({ label: l, value: shares[i] })) },
        {
          type: 'table',
          title: 'District populations this year',
          columns: ['District', 'Population (million)', 'Growth per year'],
          rows: districts.map((d, i) => [d, num(pop[i], 1, true), pct(g[i])]),
          note: 'Assume the age breakdown is the same in every district and that growth rates stay the same each year.',
        },
      ],
      questions: [
        q({
          id: `${id}-1`,
          prompt: `How many people in the ${districts[x]} are aged 0–14?`,
          built: b1,
          explanation: `${shares[0]}% of ${num(pop[x], 1)} million = ${people(v1)}.`,
          solution: [`${num(pop[x] * 1e6, 0)} × ${shares[0]}% = ${num(v1, 0)}`],
        }),
        q({
          id: `${id}-2`,
          prompt: `What will the population of the ${districts[yI]} be in two years’ time?`,
          built: b2,
          formula: 'Population after n years = now × (1 + growth)ⁿ',
          explanation: `${num(pop[yI], 1)} million × ${num(1 + g[yI] / 100, 3)}² = ${thousand(v2 * 1000)}.`,
          solution: [`Year 1: ${num(pop[yI] * 1000, 0)} × ${num(1 + g[yI] / 100, 3)} = ${num(pop[yI] * (1 + g[yI] / 100) * 1000, 1)}`, `Year 2: × ${num(1 + g[yI] / 100, 3)} = ${num(v2 * 1000, 1)} thousand`],
          wrong: notes(b2, [[thousand(pop[yI] * (1 + (2 * g[yI]) / 100) * 1000), 'This adds twice the growth rate at once. Growth in year 2 applies to the larger, year-1 population.']]),
        }),
        q({
          id: `${id}-3`,
          prompt: `What was the population of the ${districts[z]} one year ago?`,
          built: b3,
          formula: 'Last year = this year ÷ (1 + growth)',
          explanation: `${num(pop[z], 1)} million ÷ ${num(1 + g[z] / 100, 3)} = ${thousand(v3)}.`,
          solution: [`${num(pop[z] * 1000, 0)} ÷ ${num(1 + g[z] / 100, 3)} = ${num(v3, 1)} thousand`],
          wrong: notes(b3, [[thousand(pop[z] * (1 - g[z] / 100) * 1000), `This takes ${g[z]}% off this year’s population. Growth was measured on last year’s figure, so divide instead.`]]),
        }),
        q({
          id: `${id}-4`,
          prompt: `How many more people aged 15–64 live in the ${districts[hi]} than in the ${districts[lo]}?`,
          built: b4,
          explanation: `Ages 15–64 make up ${shares[1]}% + ${shares[2]}% = ${shares[1] + shares[2]}%. The populations differ by ${num(pop[hi] - pop[lo], 1)} million, so the difference is ${thousand(v4)}.`,
          solution: [`15–64 share = ${shares[1]} + ${shares[2]} = ${shares[1] + shares[2]}%`, `Difference = (${num(pop[hi], 1)} − ${num(pop[lo], 1)}) × ${shares[1] + shares[2]}% = ${num(v4, 0)} thousand`],
          wrong: notes(b4, [[thousand((pop[hi] - pop[lo]) * (shares[2] / 100) * 1000), 'This counts only ages 25–64. The 15–24 group is also aged 15–64.']]),
        }),
      ],
      provenance: gen,
    };
  },
};
