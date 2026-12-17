// Numerical reasoning templates whose data is shown as a chart.

import { createRng } from '../../lib/rng';
import { naira, num, pct } from '../../lib/format';
import { notes, numberOptions, textOptions } from '../../lib/options';
import { COMPANIES, MONTHS, MONTHS_LONG, composition, nMillion, numericalQuestion as q, type RawTemplate, ratio } from './helpers';

const gen = { kind: 'generated' as const, note: 'Generated practice set in the style of the Dragnet numerical tests.' };

/* 1. Graduate hires by department (grouped bar) ------------------------- */

export const graduateHires: RawTemplate = {
  id: 'num-hires',
  category: 'numerical',
  build(seed) {
    const rng = createRng(seed);
    const id = `${this.id}-${seed}`;
    const company = rng.pick(COMPANIES);
    const y1 = rng.int(2019, 2024);
    const names = ['Engineering', 'Finance', 'Operations', 'IT'];
    const changes = rng.sample([-25, 25, 50, 75, 100], 4);
    const depts = names.map((name, i) => {
      const a = rng.step(12, 60, 4);
      return { name, a, b: (a * (100 + changes[i])) / 100, change: changes[i] };
    });
    const totA = depts.reduce((s, d) => s + d.a, 0);
    const totB = depts.reduce((s, d) => s + d.b, 0);

    const b1 = numberOptions(rng, totB, [totA, totA + totB, totB - depts[0].b], (v) => num(v, 0));

    const best = depts.reduce((m, d) => (d.change > m.change ? d : m));
    const mostNew = depts.reduce((m, d) => (d.b - d.a > m.b - m.a ? d : m));
    const b2 = textOptions(rng, best.name, names.filter((n) => n !== best.name), 4, names);

    const [p, r] = rng.sample(depts, 2);
    const right = ratio(p.a, r.a);
    const b3 = textOptions(rng, right, [ratio(r.a, p.a), ratio(p.b, r.b), `${p.a} : ${r.a + 2}`, ratio(p.a + 4, r.a)].filter((x) => x !== right));

    const cost = rng.pick([150000, 200000, 250000, 300000]);
    const x = rng.pick(depts);
    const both = (x.a + x.b) * cost;
    const b4 = numberOptions(rng, both, [x.b * cost, x.a * cost, both * 10, both / 10], (v) => naira(v, 0));

    return {
      id,
      category: 'numerical',
      title: `${company}: graduate hires`,
      exhibits: [
        {
          type: 'bar',
          title: `${company}: graduates hired by department`,
          unit: 'Graduates hired',
          categories: names,
          series: [
            { name: String(y1), values: depts.map((d) => d.a) },
            { name: String(y1 + 1), values: depts.map((d) => d.b) },
          ],
        },
      ],
      questions: [
        q({
          id: `${id}-1`,
          prompt: `How many graduates did ${company} hire in total in ${y1 + 1}?`,
          built: b1,
          explanation: `Adding the four ${y1 + 1} bars gives ${totB}.`,
          solution: [`${depts.map((d) => d.b).join(' + ')} = ${totB}`],
          wrong: notes(b1, [
            [num(totA, 0), `This is the ${y1} total. Check the legend: the question asks about ${y1 + 1}.`],
            [num(totA + totB, 0), 'This adds both years together.'],
          ]),
        }),
        q({
          id: `${id}-2`,
          prompt: `Which department had the largest percentage increase in graduate hires from ${y1} to ${y1 + 1}?`,
          built: b2,
          formula: 'Percentage change = (new − old) ÷ old × 100',
          explanation: `${best.name} went from ${best.a} to ${best.b}, an increase of ${best.change}%, the largest of the four.`,
          solution: depts.map((d) => `${d.name}: (${d.b} − ${d.a}) ÷ ${d.a} × 100 = ${d.change}%`),
          wrong: mostNew !== best ? notes(b2, [[mostNew.name, `${mostNew.name} added the most hires in number (${mostNew.b - mostNew.a}), but from a larger base, so its percentage increase is smaller.`]]) : undefined,
        }),
        q({
          id: `${id}-3`,
          prompt: `In ${y1}, what was the ratio of ${p.name} hires to ${r.name} hires, in its simplest form?`,
          built: b3,
          formula: 'Divide both numbers by their highest common factor',
          explanation: `${p.a} : ${r.a} simplifies to ${right}.`,
          solution: [`${y1}: ${p.name} = ${p.a}, ${r.name} = ${r.a}`, `Highest common factor = ${p.a / Number(right.split(' : ')[0])}`, `${p.a} : ${r.a} = ${right}`],
          wrong: notes(b3, [
            [ratio(r.a, p.a), `This is ${r.name} to ${p.name}: the order is reversed.`],
            [ratio(p.b, r.b), `This uses the ${y1 + 1} figures.`],
          ]),
        }),
        q({
          id: `${id}-4`,
          prompt: `Recruiting each graduate costs ${naira(cost, 0)}. What was the total recruitment cost for ${x.name} over both years?`,
          built: b4,
          formula: 'Cost = (hires in both years) × cost per hire',
          explanation: `${x.name} hired ${x.a} + ${x.b} = ${x.a + x.b} graduates, costing ${naira(both, 0)}.`,
          solution: [`${x.a} + ${x.b} = ${x.a + x.b}`, `${x.a + x.b} × ${naira(cost, 0)} = ${naira(both, 0)}`],
          wrong: notes(b4, [[naira(x.b * cost, 0), `This covers ${y1 + 1} only.`], [naira(x.a * cost, 0), `This covers ${y1} only.`]]),
        }),
      ],
      provenance: gen,
    };
  },
};

/* 2. Website visitors (single-series line) ------------------------------ */

export const websiteVisitors: RawTemplate = {
  id: 'num-visitors',
  category: 'numerical',
  build(seed) {
    const rng = createRng(seed);
    const id = `${this.id}-${seed}`;
    const company = rng.pick(COMPANIES);
    const start = rng.int(0, 6);
    const months = MONTHS.slice(start, start + 6);
    const longMonths = MONTHS_LONG.slice(start, start + 6);
    const fallAt = rng.int(1, 5); // index of the month that is lower than the one before
    const v: number[] = [rng.step(30, 60, 2)];
    for (let i = 1; i < 5; i++) v.push(i === fallAt ? v[i - 1] - rng.int(2, 6) : v[i - 1] + rng.int(3, 9));
    let last = v[4] + (fallAt === 5 ? -rng.int(2, 6) : rng.int(3, 9));
    while ((v.reduce((s, x) => s + x, 0) + last) % 6 !== 0) last += fallAt === 5 ? -1 : 1;
    v.push(last);

    const pairs = months.slice(1).map((m, i) => `${months[i]} to ${m}`);
    const b1 = textOptions(rng, pairs[fallAt - 1], pairs.filter((_, i) => i !== fallAt - 1), 5, pairs);

    const avg = v.reduce((s, x) => s + x, 0) / 6;
    const b2 = numberOptions(rng, avg * 1000, [((v[0] + v[5]) / 2) * 1000, (v.reduce((s, x) => s + x, 0) / 5) * 1000, v[5] * 1000], (x) => num(x, 0));

    const change = ((v[5] - v[0]) / v[0]) * 100;
    const b3 = numberOptions(rng, change, [((v[5] - v[0]) / v[5]) * 100, (v[5] / v[0]) * 100], (x) => pct(x));

    const rate = rng.pick([2, 4, 5]);
    const spend = rng.pick([5000, 6000, 8000, 10000]);
    const revenue = ((v[5] * 1000 * rate) / 100) * spend;
    const b4 = numberOptions(rng, revenue, [((v[4] * 1000 * rate) / 100) * spend, revenue * 10, v[5] * 1000 * spend / 100], (x) => naira(x, 0));

    return {
      id,
      category: 'numerical',
      title: `${company}: online shop visitors`,
      exhibits: [
        {
          type: 'line',
          title: `${company} online shop: visitors per month (thousands)`,
          unit: 'Visitors (thousands)',
          categories: months,
          series: [{ name: 'Visitors', values: v }],
        },
      ],
      questions: [
        q({
          id: `${id}-1`,
          prompt: 'Between which two consecutive months did the number of visitors fall?',
          built: b1,
          explanation: `Visitors went from ${v[fallAt - 1]},000 in ${longMonths[fallAt - 1]} to ${v[fallAt]},000 in ${longMonths[fallAt]}. Every other month rose.`,
          solution: v.slice(1).map((x, i) => `${months[i]} to ${months[i + 1]}: ${v[i]} → ${x} (${x - v[i] > 0 ? '+' : ''}${x - v[i]})`),
        }),
        q({
          id: `${id}-2`,
          prompt: `What was the average number of visitors per month from ${longMonths[0]} to ${longMonths[5]}?`,
          built: b2,
          formula: 'Average = total ÷ number of months',
          explanation: `The six months total ${v.reduce((s, x) => s + x, 0)} thousand visitors, an average of ${num(avg * 1000, 0)}.`,
          solution: [`Total = ${v.join(' + ')} = ${v.reduce((s, x) => s + x, 0)} (thousand)`, `Average = ${v.reduce((s, x) => s + x, 0)} ÷ 6 = ${num(avg, 2)} thousand = ${num(avg * 1000, 0)}`],
          wrong: notes(b2, [[num(((v[0] + v[5]) / 2) * 1000, 0), 'This averages only the first and last months.']]),
        }),
        q({
          id: `${id}-3`,
          prompt: `By what percentage did monthly visitors increase from ${longMonths[0]} to ${longMonths[5]}?`,
          built: b3,
          formula: 'Percentage change = (new − old) ÷ old × 100',
          explanation: `Visitors rose by ${v[5] - v[0]} thousand from ${v[0]} thousand: ${pct(change)}.`,
          solution: [`${v[5]} − ${v[0]} = ${v[5] - v[0]}`, `${v[5] - v[0]} ÷ ${v[0]} × 100 = ${pct(change)}`],
          wrong: notes(b3, [
            [pct(((v[5] - v[0]) / v[5]) * 100), `This divides by the ${longMonths[5]} figure. Use the starting value.`],
            [pct((v[5] / v[0]) * 100), `This is ${longMonths[5]} as a percentage of ${longMonths[0]}, not the increase.`],
          ]),
        }),
        q({
          id: `${id}-4`,
          prompt: `${rate}% of ${longMonths[5]}'s visitors made a purchase, spending ${naira(spend, 0)} each on average. What revenue did these purchases bring in?`,
          built: b4,
          formula: 'Revenue = visitors × purchase rate × average spend',
          explanation: `${rate}% of ${num(v[5] * 1000, 0)} is ${num((v[5] * 1000 * rate) / 100, 0)} buyers, spending ${naira(revenue, 0)} in total.`,
          solution: [`Visitors = ${v[5]} thousand = ${num(v[5] * 1000, 0)}`, `Buyers = ${num(v[5] * 1000, 0)} × ${rate}% = ${num((v[5] * 1000 * rate) / 100, 0)}`, `Revenue = ${num((v[5] * 1000 * rate) / 100, 0)} × ${naira(spend, 0)} = ${naira(revenue, 0)}`],
          wrong: notes(b4, [[naira(((v[4] * 1000 * rate) / 100) * spend, 0), `This uses ${longMonths[4]}'s visitors instead of ${longMonths[5]}'s.`]]),
        }),
      ],
      provenance: gen,
    };
  },
};

/* 3. Energy use breakdown (pie) ----------------------------------------- */

export const energyBreakdown: RawTemplate = {
  id: 'num-energy',
  category: 'numerical',
  build(seed) {
    const rng = createRng(seed);
    const id = `${this.id}-${seed}`;
    const company = rng.pick(COMPANIES);
    const total = rng.step(1200, 4800, 400);
    const labels = ['Compressed air', 'Motors and pumps', 'Lighting', 'Cooling', 'Process heating'];
    let shares: number[];
    do shares = composition(rng.next, 100, 5, 5, 5);
    while (new Set(shares).size < 4);
    const slices = labels.map((label, i) => ({ label, value: shares[i] }));
    const mwh = (p: number) => (p * total) / 100;

    const [a, b] = rng.sample(slices.filter((s, i, arr) => arr.findIndex((t) => t.value === s.value) === i), 2);
    const big = a.value >= b.value ? a : b;
    const small = big === a ? b : a;

    const x = rng.pick(slices);
    const b1 = numberOptions(rng, mwh(x.value), [(x.value * total) / 10, x.value, mwh(x.value) / 2], (v) => `${num(v, 0)} MWh`);

    const [fname, frac] = rng.pick([['a quarter', 0.25], ['half', 0.5], ['a fifth', 0.2], ['a tenth', 0.1]] as const);
    const y = rng.pick(slices.filter((s) => s.value >= 10));
    const saved = y.value * frac;
    const b2 = numberOptions(rng, saved, [frac * 100, y.value, y.value - frac * 100 > 0 ? y.value - frac * 100 : y.value + 5], (v) => pct(v));

    const diff = mwh(big.value) - mwh(small.value);
    const b3 = numberOptions(rng, diff, [big.value - small.value, mwh(big.value) + mwh(small.value), diff * 2], (v) => `${num(v, 0)} MWh`);

    const price = rng.step(60000, 95000, 5000);
    const z = rng.pick(slices);
    const cost = mwh(z.value) * price;
    const b4 = numberOptions(rng, cost, [cost * 10, cost / 10, total * price], (v) => nMillion(v / 1e6, 2));

    return {
      id,
      category: 'numerical',
      title: `${company}: energy use`,
      exhibits: [
        {
          type: 'pie',
          title: `${company} plant: share of annual electricity use by system`,
          slices,
          note: `Total annual use: ${num(total, 0)} MWh.`,
        },
      ],
      questions: [
        q({
          id: `${id}-1`,
          prompt: `How much electricity did ${x.label.toLowerCase()} use in the year?`,
          built: b1,
          formula: 'Use = share × total',
          explanation: `${x.value}% of ${num(total, 0)} MWh is ${num(mwh(x.value), 0)} MWh.`,
          solution: [`${x.value}% × ${num(total, 0)} = ${num(mwh(x.value), 0)} MWh`],
        }),
        q({
          id: `${id}-2`,
          prompt: `If the plant cuts the electricity used by ${y.label.toLowerCase()} by ${fname}, what percentage of the plant's total use is saved?`,
          built: b2,
          formula: 'Saving as % of total = system share × fraction cut',
          explanation: `${y.label} is ${y.value}% of the total. Cutting it by ${fname} saves ${y.value}% × ${frac} = ${pct(saved)} of the total.`,
          solution: [`${y.value}% × ${frac} = ${pct(saved)}`],
          wrong: notes(b2, [[pct(frac * 100), `This is the cut as a share of ${y.label.toLowerCase()} alone, not of the whole plant.`]]),
        }),
        q({
          id: `${id}-3`,
          prompt: `How much more electricity did ${big.label.toLowerCase()} use than ${small.label.toLowerCase()}?`,
          built: b3,
          formula: 'Difference = (difference in share) × total',
          explanation: `The shares differ by ${big.value - small.value} percentage points, which is ${num(diff, 0)} MWh.`,
          solution: [`${big.value}% − ${small.value}% = ${big.value - small.value}%`, `${big.value - small.value}% × ${num(total, 0)} = ${num(diff, 0)} MWh`],
          wrong: notes(b3, [[`${num(big.value - small.value, 0)} MWh`, 'This is the difference in percentage points, not in MWh.']]),
        }),
        q({
          id: `${id}-4`,
          prompt: `Electricity costs ${naira(price, 0)} per MWh. What was the annual cost of electricity for ${z.label.toLowerCase()}?`,
          built: b4,
          formula: 'Cost = share × total MWh × price per MWh',
          explanation: `${z.label} used ${num(mwh(z.value), 0)} MWh, costing ${nMillion(cost / 1e6, 2)}.`,
          solution: [`${z.value}% × ${num(total, 0)} = ${num(mwh(z.value), 0)} MWh`, `${num(mwh(z.value), 0)} × ${naira(price, 0)} = ${naira(cost, 0)} = ${nMillion(cost / 1e6, 2)}`],
          wrong: notes(b4, [[nMillion((total * price) / 1e6, 2), 'This is the cost for the whole plant.']]),
        }),
      ],
      provenance: gen,
    };
  },
};

/* 4. Production against sales (two-series line) ------------------------- */

export const productionSales: RawTemplate = {
  id: 'num-production',
  category: 'numerical',
  build(seed) {
    const rng = createRng(seed);
    const id = `${this.id}-${seed}`;
    const company = rng.pick(COMPANIES);
    const start = rng.int(0, 7);
    const months = MONTHS.slice(start, start + 5);
    const longMonths = MONTHS_LONG.slice(start, start + 5);
    const over = rng.int(0, 4);
    const made: number[] = [];
    const sold: number[] = [];
    for (let i = 0; i < 5; i++) {
      const m = rng.step(440, 640, 20);
      made.push(m);
      sold.push(i === over ? m + rng.step(10, 40, 10) : m - rng.step(10, 60, 10));
    }
    const unit = rng.step(1500, 4000, 500);

    const b1 = textOptions(rng, longMonths[over], longMonths.filter((_, i) => i !== over), 5, longMonths);

    const net = made.reduce((s, x) => s + x, 0) - sold.reduce((s, x) => s + x, 0);
    const b2 = numberOptions(rng, net, [net + (sold[over] - made[over]) * 2, made[0] - sold[0], net + 20], (v) => `${num(v, 0)} units`);

    const k = rng.pick([0, 1, 2, 3, 4].filter((i) => i !== over));
    const rev = sold[k] * unit;
    const b3 = numberOptions(rng, rev, [made[k] * unit, rev * 10, rev / 10], (v) => naira(v, 0));

    const j = rng.pick([0, 1, 2, 3, 4].filter((i) => i !== over && i !== k));
    const share = (sold[j] / made[j]) * 100;
    const b4 = numberOptions(rng, share, [(made[j] / sold[j]) * 100, ((made[j] - sold[j]) / made[j]) * 100], (v) => pct(v));

    return {
      id,
      category: 'numerical',
      title: `${company}: production and sales`,
      exhibits: [
        {
          type: 'line',
          title: `${company}: units produced and units sold per month`,
          unit: 'Units',
          categories: months,
          series: [
            { name: 'Produced', values: made },
            { name: 'Sold', values: sold },
          ],
        },
      ],
      questions: [
        q({
          id: `${id}-1`,
          prompt: 'In which month did units sold exceed units produced?',
          built: b1,
          explanation: `In ${longMonths[over]}, ${sold[over]} units were sold but only ${made[over]} were produced. In every other month, production was higher.`,
          solution: months.map((m, i) => `${m}: produced ${made[i]}, sold ${sold[i]}`),
        }),
        q({
          id: `${id}-2`,
          prompt: `Unsold units go into stock. By how many units did stock change over the five months?`,
          built: b2,
          formula: 'Change in stock = total produced − total sold',
          explanation: `${made.reduce((s, x) => s + x, 0)} units were produced and ${sold.reduce((s, x) => s + x, 0)} sold, so stock rose by ${net}.`,
          solution: [
            `Produced: ${made.join(' + ')} = ${made.reduce((s, x) => s + x, 0)}`,
            `Sold: ${sold.join(' + ')} = ${sold.reduce((s, x) => s + x, 0)}`,
            `${made.reduce((s, x) => s + x, 0)} − ${sold.reduce((s, x) => s + x, 0)} = ${net}`,
          ],
          wrong: notes(b2, [[`${num(net + (sold[over] - made[over]) * 2, 0)} units`, `This treats ${longMonths[over]} as adding to stock. In that month more was sold than made, so stock fell.`]]),
        }),
        q({
          id: `${id}-3`,
          prompt: `Each unit sells for ${naira(unit, 0)}. What was the sales revenue in ${longMonths[k]}?`,
          built: b3,
          formula: 'Revenue = units sold × price',
          explanation: `${sold[k]} units sold × ${naira(unit, 0)} = ${naira(rev, 0)}.`,
          solution: [`${sold[k]} × ${naira(unit, 0)} = ${naira(rev, 0)}`],
          wrong: notes(b3, [[naira(made[k] * unit, 0), 'This uses units produced. Revenue comes from units sold.']]),
        }),
        q({
          id: `${id}-4`,
          prompt: `What percentage of ${longMonths[j]}'s production was sold in that month?`,
          built: b4,
          formula: 'Percentage sold = sold ÷ produced × 100',
          explanation: `${sold[j]} of ${made[j]} units were sold: ${pct(share)}.`,
          solution: [`${sold[j]} ÷ ${made[j]} × 100 = ${pct(share)}`],
          wrong: notes(b4, [[pct((made[j] / sold[j]) * 100), 'This divides the wrong way round.']]),
        }),
      ],
      provenance: gen,
    };
  },
};

/* 5. University intake by faculty (horizontal bar + table) -------------- */

export const facultyIntake: RawTemplate = {
  id: 'num-intake',
  category: 'numerical',
  build(seed) {
    const rng = createRng(seed);
    const id = `${this.id}-${seed}`;
    const faculties = ['Engineering', 'Sciences', 'Social Sciences', 'Arts', 'Management Sciences'];
    let rows: { f: string; n: number; p: number; women: number }[];
    do {
      rows = faculties.map((f) => {
        const n = rng.step(200, 900, 20);
        const p = rng.step(20, 70, 5);
        return { f, n, p, women: (n * p) / 100 };
      });
    } while (new Set(rows.map((r) => r.women)).size < 5);
    const year = rng.int(2021, 2026);
    const total = rows.reduce((s, r) => s + r.n, 0);

    const b1 = numberOptions(rng, total, [total - rows[0].n, total + 100, total - 100], (v) => num(v, 0));

    const x = rng.pick(rows);
    const b2 = numberOptions(rng, x.women, [x.n - x.women, x.p * 10, (x.n * (x.p + 5)) / 100], (v) => num(v, 0));

    const most = rows.reduce((m, r) => (r.women > m.women ? r : m));
    const highestP = rows.reduce((m, r) => (r.p > m.p ? r : m));
    const b3 = textOptions(rng, most.f, faculties.filter((f) => f !== most.f), 5, faculties);

    const [a, b] = rng.sample(rows, 2);
    const right = ratio(a.n, b.n);
    const b4 = textOptions(rng, right, [ratio(b.n, a.n), ratio(a.women, b.women), ratio(a.n + 20, b.n)].filter((r) => r !== right));

    return {
      id,
      category: 'numerical',
      title: 'University intake',
      exhibits: [
        {
          type: 'bar',
          horizontal: true,
          title: `First-year intake by faculty, ${year}/${String(year + 1).slice(2)} session`,
          unit: 'Students admitted',
          categories: faculties,
          series: [{ name: 'Students admitted', values: rows.map((r) => r.n) }],
        },
        {
          type: 'table',
          title: 'Percentage of each intake who are women',
          columns: faculties,
          rows: [rows.map((r) => `${r.p}%`)],
        },
      ],
      questions: [
        q({
          id: `${id}-1`,
          prompt: 'How many first-year students were admitted across all five faculties?',
          built: b1,
          explanation: `Adding the five bars gives ${num(total, 0)}.`,
          solution: [`${rows.map((r) => r.n).join(' + ')} = ${num(total, 0)}`],
        }),
        q({
          id: `${id}-2`,
          prompt: `How many women were admitted to ${x.f}?`,
          built: b2,
          formula: 'Women = intake × percentage who are women',
          explanation: `${x.p}% of ${x.n} is ${x.women}.`,
          solution: [`${x.n} × ${x.p}% = ${x.women}`],
          wrong: notes(b2, [[num(x.n - x.women, 0), 'This is the number of men.']]),
        }),
        q({
          id: `${id}-3`,
          prompt: 'Which faculty admitted the largest number of women?',
          built: b3,
          explanation: `${most.f} admitted ${most.women} women, more than any other faculty.`,
          solution: rows.map((r) => `${r.f}: ${r.n} × ${r.p}% = ${r.women}`),
          wrong: highestP !== most ? notes(b3, [[highestP.f, `${highestP.f} has the highest percentage of women, but a smaller intake, so fewer women in number.`]]) : undefined,
        }),
        q({
          id: `${id}-4`,
          prompt: `What is the ratio of ${a.f} students to ${b.f} students, in its simplest form?`,
          built: b4,
          formula: 'Divide both numbers by their highest common factor',
          explanation: `${a.n} : ${b.n} simplifies to ${right}.`,
          solution: [`${a.f} = ${a.n}, ${b.f} = ${b.n}`, `${a.n} : ${b.n} = ${right}`],
          wrong: notes(b4, [
            [ratio(b.n, a.n), 'The order is reversed.'],
            [ratio(a.women, b.women), 'This compares the number of women only.'],
          ]),
        }),
      ],
      provenance: gen,
    };
  },
};

/* 6. Revenue and costs (two-series bar) -------------------------------- */

export const revenueCosts: RawTemplate = {
  id: 'num-revenue',
  category: 'numerical',
  build(seed) {
    const rng = createRng(seed);
    const id = `${this.id}-${seed}`;
    const company = rng.pick(COMPANIES);
    const y0 = rng.int(2019, 2023);
    const years = [0, 1, 2, 3].map((i) => String(y0 + i));
    let rev: number[];
    let cost: number[];
    let profit: number[];
    do {
      rev = years.map(() => rng.step(40, 120, 4));
      cost = rev.map((r) => r - rng.step(4, Math.min(36, r - 8), 2));
      profit = rev.map((r, i) => r - cost[i]);
    } while (new Set(profit).size < 4 || new Set(rev).size < 4);

    const k = rng.int(0, 3);
    const b1 = numberOptions(rng, profit[k], [rev[k] + cost[k], profit[(k + 1) % 4], rev[k]], (v) => nMillion(v, 0));

    const best = profit.indexOf(Math.max(...profit));
    const bestRev = rev.indexOf(Math.max(...rev));
    const b2 = textOptions(rng, years[best], years.filter((_, i) => i !== best), 4, years);

    const growth = ((rev[3] - rev[0]) / rev[0]) * 100;
    const b3 = numberOptions(rng, Math.abs(growth), [Math.abs(((rev[3] - rev[0]) / rev[3]) * 100), Math.abs(growth) / 3, Math.abs(growth) + 10], (v) => pct(v));
    const direction = growth >= 0 ? 'increase' : 'decrease';

    const m = rng.pick([0, 1, 2, 3].filter((i) => i !== k));
    const margin = (profit[m] / rev[m]) * 100;
    const b4 = numberOptions(rng, margin, [(profit[m] / cost[m]) * 100, (cost[m] / rev[m]) * 100], (v) => pct(v));

    return {
      id,
      category: 'numerical',
      title: `${company}: revenue and costs`,
      exhibits: [
        {
          type: 'bar',
          title: `${company}: annual revenue and operating costs (₦ million)`,
          unit: '₦ million',
          categories: years,
          series: [
            { name: 'Revenue', values: rev },
            { name: 'Operating costs', values: cost },
          ],
        },
      ],
      questions: [
        q({
          id: `${id}-1`,
          prompt: `What was ${company}'s operating profit in ${years[k]}?`,
          built: b1,
          formula: 'Profit = revenue − operating costs',
          explanation: `${rev[k]} − ${cost[k]} = ${profit[k]} (₦ million).`,
          solution: [`${years[k]}: revenue ${rev[k]}, costs ${cost[k]}`, `Profit = ${rev[k]} − ${cost[k]} = ${profit[k]}`],
          wrong: notes(b1, [[nMillion(rev[k], 0), 'This is revenue, before costs are taken off.']]),
        }),
        q({
          id: `${id}-2`,
          prompt: 'In which year was operating profit highest?',
          built: b2,
          explanation: `${years[best]} had the largest gap between revenue and costs: ₦${profit[best]} million.`,
          solution: years.map((y, i) => `${y}: ${rev[i]} − ${cost[i]} = ${profit[i]}`),
          wrong: bestRev !== best ? notes(b2, [[years[bestRev], `${years[bestRev]} had the highest revenue, but its costs were also high, so its profit was lower.`]]) : undefined,
        }),
        q({
          id: `${id}-3`,
          prompt: `What was the percentage ${direction} in revenue from ${years[0]} to ${years[3]}?`,
          built: b3,
          formula: 'Percentage change = (new − old) ÷ old × 100',
          explanation: `Revenue went from ${rev[0]} to ${rev[3]}: a ${pct(Math.abs(growth))} ${direction}.`,
          solution: [`${rev[3]} − ${rev[0]} = ${rev[3] - rev[0]}`, `${Math.abs(rev[3] - rev[0])} ÷ ${rev[0]} × 100 = ${pct(Math.abs(growth))}`],
          wrong: notes(b3, [[pct(Math.abs(((rev[3] - rev[0]) / rev[3]) * 100)), `This divides by the ${years[3]} figure instead of the ${years[0]} figure.`]]),
        }),
        q({
          id: `${id}-4`,
          prompt: `What was the profit margin (profit as a percentage of revenue) in ${years[m]}?`,
          built: b4,
          formula: 'Profit margin = profit ÷ revenue × 100',
          explanation: `Profit of ${profit[m]} on revenue of ${rev[m]} is a margin of ${pct(margin)}.`,
          solution: [`Profit = ${rev[m]} − ${cost[m]} = ${profit[m]}`, `${profit[m]} ÷ ${rev[m]} × 100 = ${pct(margin)}`],
          wrong: notes(b4, [[pct((profit[m] / cost[m]) * 100), 'This divides by costs. Margin is measured against revenue.']]),
        }),
      ],
      provenance: gen,
    };
  },
};
