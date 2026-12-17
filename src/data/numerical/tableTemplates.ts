// Numerical reasoning templates whose data is shown as a table.
// Each template builds a fresh data set and four questions from a seed.
// Numbers are chosen so the working can be done by hand, as in the real test.

import { createRng } from '../../lib/rng';
import { naira, num, pct, round } from '../../lib/format';
import { notes, numberOptions, textOptions } from '../../lib/options';
import { COMPANIES, nMillion, numericalQuestion as q, type RawTemplate } from './helpers';

const gen = { kind: 'generated' as const, note: 'Generated practice set in the style of the Dragnet numerical tests.' };

/* 1. Quarterly sales by product line ------------------------------------ */

const PRODUCT_SETS = [
  ['Juices', 'Yoghurt', 'Snacks'],
  ['Paint', 'Primer', 'Varnish'],
  ['Cables', 'Switches', 'Sockets'],
  ['Rice', 'Flour', 'Semolina'],
  ['Tiles', 'Basins', 'Toilets'],
];

export const quarterlySales: RawTemplate = {
  id: 'num-quarterly-sales',
  category: 'numerical',
  build(seed) {
    const rng = createRng(seed);
    const company = rng.pick(COMPANIES);
    const products = rng.pick(PRODUCT_SETS);
    const growths = rng.sample([10, 15, 20, 25, 30, 40, 50], 3);
    const rows = products.map((name, i) => {
      const q1 = rng.step(80, 240, 20);
      const q4 = (q1 * (100 + growths[i])) / 100;
      const q2 = rng.step(q1 - 20, q1 + 30, 5);
      const q3 = rng.step(Math.min(q2, q4) - 10, Math.max(q2, q4) + 10, 5);
      return { name, values: [q1, q2, q3, q4] };
    });
    const id = `${this.id}-${seed}`;
    const total = rows.reduce((s, r) => s + r.values.reduce((a, b) => a + b, 0), 0);
    const q1to3 = rows.reduce((s, r) => s + r.values[0] + r.values[1] + r.values[2], 0);
    const q4Total = rows.reduce((s, r) => s + r.values[3], 0);

    // Q1: annual total
    const b1 = numberOptions(rng, total, [q1to3, total - rows[0].values[3], total + 20, total - 10, q4Total * 4], (v) => nMillion(v, 0));

    // Q2: percentage change Q1 -> Q4 for one product
    const p = rng.int(0, 2);
    const [a1, , , a4] = rows[p].values;
    const change = ((a4 - a1) / a1) * 100;
    const wrongBase = ((a4 - a1) / a4) * 100;
    const b2 = numberOptions(rng, change, [wrongBase, (a4 / a1) * 100, change + 5, change / 2], (v) => pct(v));

    // Q3: share of one product in Q4 total
    const s = (p + 1) % 3;
    const share = (rows[s].values[3] / q4Total) * 100;
    const annualShare = (rows[s].values.reduce((x, y) => x + y, 0) / total) * 100;
    const q1Share = (rows[s].values[0] / rows.reduce((x, r) => x + r.values[0], 0)) * 100;
    const b3 = numberOptions(rng, share, [annualShare, q1Share, (rows[(s + 1) % 3].values[3] / q4Total) * 100], (v) => pct(v));

    // Q4: projected fall next quarter
    const d = rng.pick([10, 20, 25, 30]);
    const y = (p + 2) % 3;
    const base = rows[y].values[3];
    const projected = (base * (100 - d)) / 100;
    const b4 = numberOptions(rng, projected, [base - d, (base * (100 + d)) / 100, (base * d) / 100], (v) => nMillion(v, 1));

    return {
      id,
      category: 'numerical',
      title: `${company}: quarterly sales`,
      exhibits: [
        {
          type: 'bar',
          title: `${company}: sales by product line, last financial year (₦ million)`,
          unit: '₦ million',
          categories: ['Q1', 'Q2', 'Q3', 'Q4'],
          series: rows.map((r) => ({ name: r.name, values: r.values })),
        },
      ],
      questions: [
        q({
          id: `${id}-1`,
          prompt: `What were ${company}'s total sales across all three product lines for the whole year?`,
          built: b1,
          formula: 'Annual total = sum of every quarterly figure for every product line',
          explanation: `Adding all twelve quarterly figures gives ${nMillion(total, 0)}.`,
          solution: [
            ...rows.map((r) => `${r.name}: ${r.values.join(' + ')} = ${r.values.reduce((a, b) => a + b, 0)}`),
            `Total: ${rows.map((r) => r.values.reduce((a, b) => a + b, 0)).join(' + ')} = ${total} (₦ million)`,
          ],
          wrong: notes(b1, [[nMillion(q1to3, 0), 'This total leaves out Q4. The question asks for the whole year, so all four quarters are needed.']]),
        }),
        q({
          id: `${id}-2`,
          prompt: `What was the percentage change in ${rows[p].name} sales from Q1 to Q4?`,
          built: b2,
          formula: 'Percentage change = (new − old) ÷ old × 100',
          explanation: `${rows[p].name} rose from ${a1} to ${a4}, a change of ${pct(change)} measured against the Q1 figure.`,
          solution: [`Change = ${a4} − ${a1} = ${a4 - a1}`, `Percentage change = ${a4 - a1} ÷ ${a1} × 100 = ${pct(change)}`],
          wrong: notes(b2, [
            [pct(wrongBase), 'This divides by the Q4 figure. Percentage change is always measured against the starting (Q1) value.'],
            [pct((a4 / a1) * 100), 'This is Q4 as a percentage of Q1, not the change between them. Subtract 100 to get the change.'],
          ]),
        }),
        q({
          id: `${id}-3`,
          prompt: `What percentage of total Q4 sales came from ${rows[s].name}?`,
          built: b3,
          formula: 'Share = part ÷ whole × 100',
          explanation: `${rows[s].name} made ${rows[s].values[3]} of the ${q4Total} total in Q4, which is ${pct(share)}.`,
          solution: [
            `Q4 total = ${rows.map((r) => r.values[3]).join(' + ')} = ${q4Total}`,
            `${rows[s].name} share = ${rows[s].values[3]} ÷ ${q4Total} × 100 = ${pct(share)}`,
          ],
          wrong: notes(b3, [
            [pct(annualShare), `This is ${rows[s].name}'s share of the whole year, not of Q4 only.`],
            [pct(q1Share), 'This uses the Q1 column instead of Q4.'],
          ]),
        }),
        q({
          id: `${id}-4`,
          prompt: `If ${rows[y].name} sales fall by ${d}% in the following quarter compared with Q4, what will they be?`,
          built: b4,
          formula: `New value = Q4 value × (100 − ${d}) ÷ 100`,
          explanation: `A ${d}% fall leaves ${100 - d}% of ${base}, which is ${nMillion(projected, 1)}.`,
          solution: [`Q4 ${rows[y].name} sales = ${base}`, `${base} × ${100 - d}% = ${base} × ${(100 - d) / 100} = ${num(projected, 1)} (₦ million)`],
          wrong: notes(b4, [
            [nMillion(base - d, 1), `This subtracts ${d} (₦ million) rather than ${d}%.`],
            [nMillion((base * (100 + d)) / 100, 1), 'This applies an increase instead of a fall.'],
            [nMillion((base * d) / 100, 1), `This is the size of the fall (${d}% of ${base}), not the new figure.`],
          ]),
        }),
      ],
      provenance: gen,
    };
  },
};

/* 2. Currency conversion ------------------------------------------------- */

export const currencyRates: RawTemplate = {
  id: 'num-currency',
  category: 'numerical',
  build(seed) {
    const rng = createRng(seed);
    const id = `${this.id}-${seed}`;
    const ngn = rng.pick([1200, 1250, 1400, 1500, 1600]);
    const gbp = rng.pick([0.75, 0.8]);
    const eur = rng.pick([0.8, 0.9]);
    const ghs = rng.pick([12, 15]);
    const zar = rng.pick([16, 18, 20]);
    const kes = rng.pick([125, 130]);

    const d1 = rng.step(200, 1200, 40);
    const pounds = round(d1 * gbp, 2);
    const naira1 = d1 * ngn;
    const b1 = numberOptions(rng, naira1, [pounds * ngn, pounds * ngn * gbp, d1 * ngn * 1.1], (v) => naira(v, 0));

    const d2 = rng.step(20000, 90000, 1000);
    const euros = round(d2 * eur, 2);
    const b2 = numberOptions(rng, d2, [euros, euros * eur, d2 * 1.1, d2 * 0.9], (v) => `$${num(v, 2)}`);

    const cedisPerRand = ghs / zar;
    const b3 = numberOptions(rng, cedisPerRand, [zar / ghs, ghs - zar + 1, (ghs / zar) * 1.5], (v) => num(v, 2, true));

    const fee = rng.pick([1, 2, 5]);
    const d4 = rng.step(1000, 4000, 100);
    const nIn = d4 * ngn;
    const out = d4 * gbp * (1 - fee / 100);
    const b4 = numberOptions(rng, out, [d4 * gbp, d4 * gbp * (1 + fee / 100), d4 * gbp * (1 - fee / 10)], (v) => `£${num(v, 2)}`);

    return {
      id,
      category: 'numerical',
      title: 'Currency conversion',
      exhibits: [
        {
          type: 'table',
          title: 'Exchange rates: units of each currency per 1 US dollar',
          columns: ['Currency', 'Code', 'Units per US$1'],
          rows: [
            ['Nigerian naira', 'NGN', num(ngn, 2)],
            ['British pound', 'GBP', num(gbp, 2, true)],
            ['Euro', 'EUR', num(eur, 2, true)],
            ['Ghanaian cedi', 'GHS', num(ghs, 2, true)],
            ['South African rand', 'ZAR', num(zar, 2, true)],
            ['Kenyan shilling', 'KES', num(kes, 2, true)],
          ],
          note: 'Practice rates only; not live market rates.',
        },
      ],
      questions: [
        q({
          id: `${id}-1`,
          prompt: `How many naira is £${num(pounds, 2)} worth?`,
          built: b1,
          formula: 'Convert to US dollars first, then to naira: pounds ÷ GBP rate × NGN rate',
          explanation: `£${num(pounds, 2)} is $${num(d1)}, and $${num(d1)} is ${naira(naira1, 0)}.`,
          solution: [`£${num(pounds, 2)} ÷ ${gbp} = $${num(d1)}`, `$${num(d1)} × ${num(ngn)} = ${naira(naira1, 0)}`],
          wrong: notes(b1, [[naira(pounds * ngn, 0), 'This multiplies pounds by the naira rate directly. The rates are per US dollar, so pounds must be converted to dollars first.']]),
        }),
        q({
          id: `${id}-2`,
          prompt: `A supplier quotes €${num(euros, 2)}. What is this in US dollars?`,
          built: b2,
          formula: 'US dollars = euros ÷ EUR rate',
          explanation: `Each dollar buys ${eur} euros, so €${num(euros, 2)} ÷ ${eur} = $${num(d2)}.`,
          solution: [`€${num(euros, 2)} ÷ ${eur} = $${num(d2)}`],
          wrong: notes(b2, [[`$${num(euros * eur, 2)}`, 'This multiplies by the rate. To go from euros to dollars you divide, because the rate is euros per dollar.']]),
        }),
        q({
          id: `${id}-3`,
          prompt: 'How many Ghanaian cedis are equal to one South African rand?',
          built: b3,
          formula: 'Cedis per rand = GHS rate ÷ ZAR rate',
          explanation: `US$1 = ${ghs} cedis = ${zar} rand, so 1 rand = ${ghs} ÷ ${zar} = ${num(cedisPerRand, 2, true)} cedis.`,
          solution: [`US$1 = GHS ${ghs} = ZAR ${zar}`, `1 ZAR = ${ghs} ÷ ${zar} = ${num(cedisPerRand, 2, true)} GHS`],
          wrong: notes(b3, [[num(zar / ghs, 2, true), 'This is the number of rand per cedi: the division is the wrong way round.']]),
        }),
        q({
          id: `${id}-4`,
          prompt: `A business converts ${naira(nIn, 0)} into pounds. The bureau deducts a ${fee}% fee from the converted amount. How many pounds does the business receive?`,
          built: b4,
          formula: 'Pounds = naira ÷ NGN rate × GBP rate × (1 − fee)',
          explanation: `${naira(nIn, 0)} is $${num(d4)}, which is £${num(d4 * gbp, 2)} before the fee and £${num(out, 2)} after it.`,
          solution: [
            `${naira(nIn, 0)} ÷ ${num(ngn)} = $${num(d4)}`,
            `$${num(d4)} × ${gbp} = £${num(d4 * gbp, 2)}`,
            `Fee: £${num(d4 * gbp, 2)} × ${fee}% = £${num((d4 * gbp * fee) / 100, 2)}`,
            `Received: £${num(d4 * gbp, 2)} − £${num((d4 * gbp * fee) / 100, 2)} = £${num(out, 2)}`,
          ],
          wrong: notes(b4, [
            [`£${num(d4 * gbp, 2)}`, 'This is the amount before the fee is deducted.'],
            [`£${num(d4 * gbp * (1 + fee / 100), 2)}`, 'This adds the fee instead of deducting it.'],
          ]),
        }),
      ],
      provenance: gen,
    };
  },
};

/* 3. Staff absence by department ---------------------------------------- */

export const staffAbsence: RawTemplate = {
  id: 'num-absence',
  category: 'numerical',
  build(seed) {
    const rng = createRng(seed);
    const id = `${this.id}-${seed}`;
    const company = rng.pick(COMPANIES);
    const names = ['Administration', 'Production', 'Sales', 'Maintenance'];
    const averages = rng.sample([5, 6, 7, 8, 9, 10, 11, 12], 4);
    const depts = names.map((name, i) => {
      const staff = rng.step(20, 120, 10);
      return { name, staff, avg: averages[i], days: staff * averages[i] };
    });
    const totalStaff = depts.reduce((s, d) => s + d.staff, 0);

    const top = depts.reduce((a, b) => (b.avg > a.avg ? b : a));
    const mostDays = depts.reduce((a, b) => (b.days > a.days ? b : a));
    const b1 = textOptions(rng, top.name, names.filter((n) => n !== top.name), 4, names);

    const x = rng.pick(depts);
    const share = (x.staff / totalStaff) * 100;
    const b2 = numberOptions(rng, share, [(x.days / depts.reduce((s, d) => s + d.days, 0)) * 100, x.staff / 10, (x.staff / (totalStaff - x.staff)) * 100], (v) => pct(v));

    const cost = rng.step(8000, 15000, 1000);
    const y = rng.pick(depts.filter((d) => d !== x));
    const b3 = numberOptions(rng, y.days * cost, [y.staff * cost, y.avg * cost, y.days * cost * 10, y.days * cost * 1.1], (v) => naira(v, 0));

    const z = rng.pick(depts.filter((d) => d.avg >= 7));
    const cut = rng.pick([1, 2, 3]);
    const b4 = numberOptions(rng, z.staff * cut, [cut, z.staff, z.staff * (z.avg - cut), z.staff * cut * 2], (v) => `${num(v, 0)} days`);

    return {
      id,
      category: 'numerical',
      title: `${company}: staff absence`,
      exhibits: [
        {
          type: 'bar',
          horizontal: true,
          title: `${company}: total days lost to absence last year, by department`,
          unit: 'Days absent',
          categories: depts.map((d) => d.name),
          series: [{ name: 'Days absent', values: depts.map((d) => d.days) }],
        },
        {
          type: 'table',
          title: 'Number of staff in each department',
          columns: ['Department', 'Number of staff'],
          rows: [...depts.map((d) => [d.name, d.staff]), ['Total', totalStaff]],
        },
      ],
      questions: [
        q({
          id: `${id}-1`,
          prompt: 'Which department had the highest average number of days absent per member of staff?',
          built: b1,
          formula: 'Average per person = total days absent ÷ number of staff',
          explanation: `${top.name} averages ${top.avg} days per person, more than any other department.`,
          solution: depts.map((d) => `${d.name}: ${num(d.days, 0)} ÷ ${d.staff} = ${d.avg} days`),
          wrong:
            mostDays !== top
              ? notes(b1, [[mostDays.name, `${mostDays.name} lost the most days in total, but it also has more staff. Per person, its average is ${mostDays.avg} days.`]])
              : undefined,
        }),
        q({
          id: `${id}-2`,
          prompt: `What percentage of the company's staff work in ${x.name}?`,
          built: b2,
          formula: 'Share = department staff ÷ total staff × 100',
          explanation: `${x.staff} of the ${totalStaff} staff work in ${x.name}: ${pct(share)}.`,
          solution: [`Total staff = ${depts.map((d) => d.staff).join(' + ')} = ${totalStaff}`, `${x.staff} ÷ ${totalStaff} × 100 = ${pct(share)}`],
          wrong: notes(b2, [[pct((x.days / depts.reduce((s, d) => s + d.days, 0)) * 100), `This is ${x.name}'s share of absence days, not of staff.`]]),
        }),
        q({
          id: `${id}-3`,
          prompt: `Covering each day of absence costs ${naira(cost, 0)}. What was the cost of covering absence in ${y.name}?`,
          built: b3,
          formula: 'Cost = days absent × cost per day',
          explanation: `${num(y.days, 0)} days × ${naira(cost, 0)} = ${naira(y.days * cost, 0)}.`,
          solution: [`${y.name} days absent = ${num(y.days, 0)}`, `${num(y.days, 0)} × ${naira(cost, 0)} = ${naira(y.days * cost, 0)}`],
          wrong: notes(b3, [[naira(y.staff * cost, 0), 'This multiplies the number of staff, not the number of days absent, by the cost.']]),
        }),
        q({
          id: `${id}-4`,
          prompt: `${z.name} wants to cut its average absence by ${cut} day${cut > 1 ? 's' : ''} per person next year, with the same number of staff. By how many days must its total absence fall?`,
          built: b4,
          formula: 'Reduction = number of staff × reduction per person',
          explanation: `Each of ${z.staff} staff must lose ${cut} fewer day${cut > 1 ? 's' : ''}: ${z.staff} × ${cut} = ${z.staff * cut} days.`,
          solution: [`Current average = ${num(z.days, 0)} ÷ ${z.staff} = ${z.avg}`, `Target average = ${z.avg - cut}`, `Reduction = ${z.staff} × ${cut} = ${z.staff * cut} days`],
          wrong: notes(b4, [[`${num(z.staff * (z.avg - cut), 0)} days`, 'This is the new total, not the reduction.']]),
        }),
      ],
      provenance: gen,
    };
  },
};

/* 4. Contractor quotes ---------------------------------------------------- */

export const contractorQuotes: RawTemplate = {
  id: 'num-quotes',
  category: 'numerical',
  build(seed) {
    const rng = createRng(seed);
    const id = `${this.id}-${seed}`;
    const job = rng.pick(['refurbishing a warehouse roof', 'building a perimeter wall', 'rewiring an office block', 'resurfacing a car park']);
    let quotes: { name: string; materials: number; labour: number; equipment: number; total: number }[];
    do {
      quotes = ['Contractor P', 'Contractor Q', 'Contractor R', 'Contractor S'].map((name) => {
        const materials = rng.step(1200, 2400, 60);
        const labour = rng.step(600, 1200, 60);
        const equipment = rng.step(120, 480, 60);
        return { name, materials, labour, equipment, total: materials + labour + equipment };
      });
    } while (new Set(quotes.map((x) => x.total)).size < 4 || new Set(quotes.map((x) => x.equipment)).size < 4);

    const lowest = quotes.reduce((a, b) => (b.total < a.total ? b : a));
    const lowestMaterials = quotes.reduce((a, b) => (b.materials < a.materials ? b : a));
    const b1 = textOptions(rng, lowest.name, quotes.filter((x) => x !== lowest).map((x) => x.name), 4, quotes.map((x) => x.name));

    const x = rng.pick(quotes);
    const share = (x.labour / x.total) * 100;
    const b2 = numberOptions(rng, share, [(x.labour / x.materials) * 100, (x.materials / x.total) * 100, (x.labour / (x.total - x.labour)) * 100], (v) => pct(v));

    const disc = rng.pick([10, 15, 20, 25]);
    const y = rng.pick(quotes.filter((o) => o !== x));
    const newTotal = y.total - (y.labour * disc) / 100;
    const b3 = numberOptions(rng, newTotal * 1000, [y.total * (1 - disc / 100) * 1000, y.total * 1000, (y.total - disc) * 1000], (v) => naira(v, 0));

    const eqHi = quotes.reduce((a, b) => (b.equipment > a.equipment ? b : a));
    const eqLo = quotes.reduce((a, b) => (b.equipment < a.equipment ? b : a));
    const diffPct = ((eqHi.equipment - eqLo.equipment) / eqLo.equipment) * 100;
    const b4 = numberOptions(rng, diffPct, [((eqHi.equipment - eqLo.equipment) / eqHi.equipment) * 100, (eqHi.equipment / eqLo.equipment) * 100], (v) => pct(v));

    return {
      id,
      category: 'numerical',
      title: 'Contractor quotes',
      exhibits: [
        {
          type: 'bar',
          title: `Quotes received for ${job}, by cost item (₦ thousand)`,
          unit: '₦ thousand',
          categories: quotes.map((o) => o.name),
          series: [
            { name: 'Materials', values: quotes.map((o) => o.materials) },
            { name: 'Labour', values: quotes.map((o) => o.labour) },
            { name: 'Equipment hire', values: quotes.map((o) => o.equipment) },
          ],
        },
      ],
      questions: [
        q({
          id: `${id}-1`,
          prompt: 'Which contractor submitted the lowest total quote?',
          built: b1,
          explanation: `${lowest.name}'s total of ₦${num(lowest.total)} thousand is the lowest.`,
          solution: quotes.map((o) => `${o.name}: ${num(o.materials)} + ${num(o.labour)} + ${num(o.equipment)} = ${num(o.total)}`),
          wrong: lowestMaterials !== lowest ? notes(b1, [[lowestMaterials.name, `${lowestMaterials.name} has the cheapest materials, but the question asks about the total.`]]) : undefined,
        }),
        q({
          id: `${id}-2`,
          prompt: `What percentage of ${x.name}'s total quote is for labour?`,
          built: b2,
          formula: 'Share = labour ÷ total × 100',
          explanation: `Labour is ₦${num(x.labour)} thousand of ₦${num(x.total)} thousand: ${pct(share)}.`,
          solution: [`${num(x.labour)} ÷ ${num(x.total)} × 100 = ${pct(share)}`],
          wrong: notes(b2, [[pct((x.labour / x.materials) * 100), 'This compares labour with materials, not with the total quote.']]),
        }),
        q({
          id: `${id}-3`,
          prompt: `The client negotiates a ${disc}% discount on ${y.name}'s labour cost only. What is ${y.name}'s new total quote?`,
          built: b3,
          formula: 'New total = original total − (labour × discount)',
          explanation: `The discount removes ₦${num((y.labour * disc) / 100)} thousand from the labour line, leaving a total of ${naira(newTotal * 1000, 0)}.`,
          solution: [
            `Discount = ${num(y.labour)} × ${disc}% = ${num((y.labour * disc) / 100)} (₦ thousand)`,
            `New total = ${num(y.total)} − ${num((y.labour * disc) / 100)} = ${num(newTotal)} thousand = ${naira(newTotal * 1000, 0)}`,
          ],
          wrong: notes(b3, [[naira(y.total * (1 - disc / 100) * 1000, 0), 'This applies the discount to the whole quote. It only applies to labour.']]),
        }),
        q({
          id: `${id}-4`,
          prompt: 'By what percentage does the highest equipment hire charge exceed the lowest?',
          built: b4,
          formula: 'Percentage difference = (higher − lower) ÷ lower × 100',
          explanation: `${eqHi.name} charges ₦${num(eqHi.equipment)} thousand and ${eqLo.name} ₦${num(eqLo.equipment)} thousand, a difference of ${pct(diffPct)} of the lower figure.`,
          solution: [`Difference = ${num(eqHi.equipment)} − ${num(eqLo.equipment)} = ${num(eqHi.equipment - eqLo.equipment)}`, `${num(eqHi.equipment - eqLo.equipment)} ÷ ${num(eqLo.equipment)} × 100 = ${pct(diffPct)}`],
          wrong: notes(b4, [[pct(((eqHi.equipment - eqLo.equipment) / eqHi.equipment) * 100), '"Exceeds the lowest by" means the difference is measured against the lowest figure, not the highest.']]),
        }),
      ],
      provenance: gen,
    };
  },
};

/* 5. Vehicle fleet fuel use --------------------------------------------- */

export const fleetFuel: RawTemplate = {
  id: 'num-fleet',
  category: 'numerical',
  build(seed) {
    const rng = createRng(seed);
    const id = `${this.id}-${seed}`;
    const company = rng.pick(COMPANIES);
    const effs = rng.sample([6, 8, 9, 10, 12, 14, 15], 4);
    const vehicles = ['Van 1', 'Van 2', 'Truck 1', 'Pick-up 1'].map((name, i) => {
      const litres = rng.step(100, 400, 10);
      return { name, litres, km: litres * effs[i], eff: effs[i] };
    });
    const best = vehicles.reduce((a, b) => (b.eff > a.eff ? b : a));
    const furthest = vehicles.reduce((a, b) => (b.km > a.km ? b : a));
    const b1 = textOptions(rng, best.name, vehicles.filter((v) => v !== best).map((v) => v.name), 4, vehicles.map((v) => v.name));

    const price = rng.step(800, 1300, 50);
    const x = rng.pick(vehicles);
    const b2 = numberOptions(rng, x.litres * price, [x.km * price, x.litres * price * 1.1, (x.litres * price) / 10], (v) => naira(v, 0));

    const totalKm = vehicles.reduce((s, v) => s + v.km, 0);
    const b3 = numberOptions(rng, totalKm, [vehicles.reduce((s, v) => s + v.litres, 0), totalKm - x.km, totalKm + 100], (v) => `${num(v, 0)} km`);

    const y = rng.pick(vehicles.filter((v) => v !== x));
    const extraKm = y.eff * rng.step(20, 80, 10);
    const extraL = extraKm / y.eff;
    const b4 = numberOptions(rng, extraL, [extraKm * y.eff, extraL * 2, extraKm / 10], (v) => `${num(v, 1)} litres`);

    return {
      id,
      category: 'numerical',
      title: `${company}: fleet fuel use`,
      exhibits: [
        {
          type: 'bar',
          horizontal: true,
          title: `${company}: distance driven by each vehicle in March (km)`,
          unit: 'Distance (km)',
          categories: vehicles.map((v) => v.name),
          series: [{ name: 'Distance (km)', values: vehicles.map((v) => v.km) }],
        },
        {
          type: 'table',
          title: 'Fuel used in March',
          columns: ['Vehicle', 'Fuel used (litres)'],
          rows: vehicles.map((v) => [v.name, num(v.litres, 0)]),
        },
      ],
      questions: [
        q({
          id: `${id}-1`,
          prompt: 'Which vehicle was the most fuel-efficient (covered the most kilometres per litre)?',
          built: b1,
          formula: 'Fuel efficiency = distance ÷ fuel used',
          explanation: `${best.name} covered ${best.eff} km per litre, the highest of the four.`,
          solution: vehicles.map((v) => `${v.name}: ${num(v.km, 0)} ÷ ${v.litres} = ${v.eff} km per litre`),
          wrong: furthest !== best ? notes(b1, [[furthest.name, `${furthest.name} drove furthest, but it also used more fuel. Efficiency is distance per litre.`]]) : undefined,
        }),
        q({
          id: `${id}-2`,
          prompt: `Fuel costs ${naira(price, 0)} per litre. How much did ${x.name}'s fuel cost in March?`,
          built: b2,
          formula: 'Cost = litres × price per litre',
          explanation: `${x.litres} litres × ${naira(price, 0)} = ${naira(x.litres * price, 0)}.`,
          solution: [`${x.litres} × ${naira(price, 0)} = ${naira(x.litres * price, 0)}`],
          wrong: notes(b2, [[naira(x.km * price, 0), 'This multiplies the distance, not the fuel used, by the price.']]),
        }),
        q({
          id: `${id}-3`,
          prompt: 'What was the total distance driven by the whole fleet in March?',
          built: b3,
          explanation: `Adding the four distances gives ${num(totalKm, 0)} km.`,
          solution: [`${vehicles.map((v) => num(v.km, 0)).join(' + ')} = ${num(totalKm, 0)} km`],
          wrong: notes(b3, [[`${num(vehicles.reduce((s, v) => s + v.litres, 0), 0)} km`, 'This adds up the fuel column, not the distance column.']]),
        }),
        q({
          id: `${id}-4`,
          prompt: `In April, ${y.name} drives an extra ${extraKm} km at the same fuel efficiency as in March. How much extra fuel will it use?`,
          built: b4,
          formula: 'Fuel = distance ÷ efficiency',
          explanation: `${y.name} does ${y.eff} km per litre, so ${extraKm} km needs ${num(extraL, 1)} litres.`,
          solution: [`Efficiency = ${num(y.km, 0)} ÷ ${y.litres} = ${y.eff} km per litre`, `${extraKm} ÷ ${y.eff} = ${num(extraL, 1)} litres`],
          wrong: notes(b4, [[`${num(extraKm * y.eff, 1)} litres`, 'This multiplies by the efficiency. Fuel needed is distance divided by km per litre.']]),
        }),
      ],
      provenance: gen,
    };
  },
};

/* 6. Investment returns -------------------------------------------------- */

export const investments: RawTemplate = {
  id: 'num-investments',
  category: 'numerical',
  build(seed) {
    const rng = createRng(seed);
    const id = `${this.id}-${seed}`;
    const rates = rng.sample([4, 5, 6, 8, 10, 12, 15, 20], 4);
    let funds: { name: string; amount: number; rate: number; ret: number }[];
    do {
      funds = ['Fund A', 'Fund B', 'Fund C', 'Fund D'].map((name, i) => {
        const amount = rng.step(200, 1500, 50);
        return { name, amount, rate: rates[i], ret: (amount * rates[i]) / 100 };
      });
    } while (new Set(funds.map((f) => f.ret)).size < 4);

    const x = rng.pick(funds);
    const b1 = numberOptions(rng, x.ret * 1000, [x.amount * 1000 * (1 + x.rate / 100), x.rate * 1000, x.ret * 100], (v) => naira(v, 0));

    const totalAfter = funds.reduce((s, f) => s + f.amount + f.ret, 0);
    const totalIn = funds.reduce((s, f) => s + f.amount, 0);
    const b2 = numberOptions(rng, totalAfter * 1000, [totalIn * 1000, funds.reduce((s, f) => s + f.ret, 0) * 1000, totalIn * 1.1 * 1000], (v) => naira(v, 0));

    const y = rng.pick(funds.filter((f) => f !== x));
    const compound = y.amount * (1 + y.rate / 100) ** 2;
    const simple = y.amount * (1 + (2 * y.rate) / 100);
    const b3 = numberOptions(rng, compound * 1000, [simple * 1000, y.amount * (1 + y.rate / 100) * 1000, compound * 100], (v) => naira(v, 0));

    const best = funds.reduce((a, b) => (b.ret > a.ret ? b : a));
    const highestRate = funds.reduce((a, b) => (b.rate > a.rate ? b : a));
    const b4 = textOptions(rng, best.name, funds.filter((f) => f !== best).map((f) => f.name), 4, funds.map((f) => f.name));

    return {
      id,
      category: 'numerical',
      title: 'Investment portfolio',
      exhibits: [
        {
          type: 'bar',
          title: 'A savings club’s investments at the start of the year (₦ thousand)',
          unit: '₦ thousand',
          categories: funds.map((f) => f.name),
          series: [{ name: 'Amount invested', values: funds.map((f) => f.amount) }],
        },
        {
          type: 'table',
          title: 'Annual return on each fund',
          columns: ['Fund', ...funds.map((f) => f.name)],
          rows: [['Annual return', ...funds.map((f) => `${f.rate}%`)]],
          note: 'Returns are paid once, at the end of each year.',
        },
      ],
      questions: [
        q({
          id: `${id}-1`,
          prompt: `How much will ${x.name} earn in its first year?`,
          built: b1,
          formula: 'Return = amount invested × annual rate',
          explanation: `${x.rate}% of ₦${num(x.amount)} thousand is ${naira(x.ret * 1000, 0)}.`,
          solution: [`${num(x.amount)} × ${x.rate}% = ${num(x.ret, 2)} (₦ thousand) = ${naira(x.ret * 1000, 0)}`],
          wrong: notes(b1, [[naira(x.amount * 1000 * (1 + x.rate / 100), 0), 'This is the total value after a year (amount plus return), not the return alone.']]),
        }),
        q({
          id: `${id}-2`,
          prompt: 'What is the total value of all four funds at the end of the first year?',
          built: b2,
          formula: 'Value = amount + amount × rate, for each fund',
          explanation: `The club invested ₦${num(totalIn)} thousand and earned ₦${num(totalAfter - totalIn, 2)} thousand, so the funds are worth ${naira(totalAfter * 1000, 0)}.`,
          solution: [
            ...funds.map((f) => `${f.name}: ${num(f.amount)} + ${num(f.ret, 2)} = ${num(f.amount + f.ret, 2)}`),
            `Total = ${num(totalAfter, 2)} (₦ thousand) = ${naira(totalAfter * 1000, 0)}`,
          ],
          wrong: notes(b2, [[naira(totalIn * 1000, 0), 'This is the amount invested before any returns were added.']]),
        }),
        q({
          id: `${id}-3`,
          prompt: `If ${y.name}'s return is reinvested, what will it be worth after two years at the same rate?`,
          built: b3,
          formula: 'Value after 2 years = amount × (1 + rate)²',
          explanation: `Reinvesting means the second year's ${y.rate}% is earned on the year-one total, giving ${naira(compound * 1000, 0)}.`,
          solution: [
            `After year 1: ${num(y.amount)} × ${1 + y.rate / 100} = ${num(y.amount * (1 + y.rate / 100), 2)}`,
            `After year 2: ${num(y.amount * (1 + y.rate / 100), 2)} × ${1 + y.rate / 100} = ${num(compound, 2)} (₦ thousand)`,
          ],
          wrong: notes(b3, [[naira(simple * 1000, 0), 'This adds the first-year return twice. With reinvestment, year two earns interest on the year-one interest too.']]),
        }),
        q({
          id: `${id}-4`,
          prompt: 'Which fund earns the largest return in naira in the first year?',
          built: b4,
          explanation: `${best.name} earns ₦${num(best.ret, 2)} thousand, the most of the four.`,
          solution: funds.map((f) => `${f.name}: ${num(f.amount)} × ${f.rate}% = ${num(f.ret, 2)}`),
          wrong: highestRate !== best ? notes(b4, [[highestRate.name, `${highestRate.name} has the highest rate, but it has less invested, so it earns less in naira.`]]) : undefined,
        }),
      ],
      provenance: gen,
    };
  },
};

/* 7. Customer survey ----------------------------------------------------- */

export const customerSurvey: RawTemplate = {
  id: 'num-survey',
  category: 'numerical',
  build(seed) {
    const rng = createRng(seed);
    const id = `${this.id}-${seed}`;
    const company = rng.pick(COMPANIES);
    const groups = ['18–24', '25–34', '35–44', '45–54', '55 and over'];
    let rows: { g: string; n: number; p: number; sat: number }[];
    do {
      rows = groups.map((g) => {
        const n = rng.step(80, 400, 20);
        const p = rng.step(40, 90, 5);
        return { g, n, p, sat: (n * p) / 100 };
      });
    } while (new Set(rows.map((r) => r.n - r.sat)).size < 5);
    const total = rows.reduce((s, r) => s + r.n, 0);
    const totalSat = rows.reduce((s, r) => s + r.sat, 0);

    const x = rng.pick(rows);
    const b1 = numberOptions(rng, x.sat, [x.n - x.sat, x.p, (x.n * (x.p + 10)) / 100], (v) => num(v, 0));

    const overall = (totalSat / total) * 100;
    const avgOfPcts = rows.reduce((s, r) => s + r.p, 0) / rows.length;
    const b2 = numberOptions(rng, overall, [avgOfPcts, overall + 5], (v) => pct(v));

    const [a, b] = rng.sample(rows, 2);
    const diff = Math.abs(a.sat - b.sat);
    const more = a.sat >= b.sat ? a : b;
    const less = more === a ? b : a;
    const b3 = numberOptions(rng, diff, [Math.abs(a.n - b.n), Math.abs(a.p - b.p), a.sat + b.sat], (v) => num(v, 0));

    const fewestUnsat = rows.reduce((m, r) => (r.n - r.sat < m.n - m.sat ? r : m));
    const highestPct = rows.reduce((m, r) => (r.p > m.p ? r : m));
    const b4 = textOptions(rng, fewestUnsat.g, groups.filter((g) => g !== fewestUnsat.g), 5, groups);

    return {
      id,
      category: 'numerical',
      title: `${company}: customer survey`,
      exhibits: [
        {
          type: 'bar',
          title: `${company}: customer survey respondents by age group`,
          unit: 'Respondents',
          categories: rows.map((r) => r.g),
          series: [{ name: 'Respondents', values: rows.map((r) => r.n) }],
        },
        {
          type: 'table',
          title: 'Percentage of respondents who were satisfied',
          columns: ['Age group', ...rows.map((r) => r.g)],
          rows: [['Satisfied', ...rows.map((r) => `${r.p}%`)]],
          note: 'Every respondent answered either satisfied or not satisfied.',
        },
      ],
      questions: [
        q({
          id: `${id}-1`,
          prompt: `How many respondents aged ${x.g} said they were satisfied?`,
          built: b1,
          formula: 'Number satisfied = respondents × percentage satisfied',
          explanation: `${x.p}% of ${x.n} respondents is ${x.sat}.`,
          solution: [`${x.n} × ${x.p}% = ${x.sat}`],
          wrong: notes(b1, [[num(x.n - x.sat, 0), 'This is the number who were not satisfied.']]),
        }),
        q({
          id: `${id}-2`,
          prompt: 'What percentage of all respondents were satisfied?',
          built: b2,
          formula: 'Overall % = total satisfied ÷ total respondents × 100',
          explanation: `${num(totalSat, 0)} of ${num(total, 0)} respondents were satisfied: ${pct(overall)}. The groups are different sizes, so the five percentages cannot simply be averaged.`,
          solution: [
            ...rows.map((r) => `${r.g}: ${r.n} × ${r.p}% = ${r.sat}`),
            `Total satisfied = ${num(totalSat, 0)}; total respondents = ${num(total, 0)}`,
            `${num(totalSat, 0)} ÷ ${num(total, 0)} × 100 = ${pct(overall)}`,
          ],
          wrong: notes(b2, [[pct(avgOfPcts), 'This averages the five percentages. That ignores the different group sizes, so it gives the wrong overall figure.']]),
        }),
        q({
          id: `${id}-3`,
          prompt: `How many more satisfied respondents were there in the ${more.g} group than in the ${less.g} group?`,
          built: b3,
          explanation: `${more.g}: ${more.sat} satisfied. ${less.g}: ${less.sat} satisfied. Difference: ${diff}.`,
          solution: [`${more.g}: ${more.n} × ${more.p}% = ${more.sat}`, `${less.g}: ${less.n} × ${less.p}% = ${less.sat}`, `${more.sat} − ${less.sat} = ${diff}`],
          wrong: notes(b3, [[num(Math.abs(a.n - b.n), 0), 'This is the difference in respondents, not in satisfied respondents.']]),
        }),
        q({
          id: `${id}-4`,
          prompt: 'Which age group had the fewest respondents who were not satisfied?',
          built: b4,
          formula: 'Not satisfied = respondents × (100% − satisfied %)',
          explanation: `${fewestUnsat.g} had ${fewestUnsat.n - fewestUnsat.sat} respondents who were not satisfied, the fewest of any group.`,
          solution: rows.map((r) => `${r.g}: ${r.n} − ${r.sat} = ${r.n - r.sat}`),
          wrong:
            highestPct !== fewestUnsat
              ? notes(b4, [[highestPct.g, `${highestPct.g} has the highest satisfaction rate, but ${highestPct.n - highestPct.sat} of its respondents were not satisfied, more than the ${fewestUnsat.n - fewestUnsat.sat} in the ${fewestUnsat.g} group. The question asks about numbers of people, not percentages.`]])
              : undefined,
        }),
      ],
      provenance: gen,
    };
  },
};

/* 8. Price list with bulk discount ------------------------------------- */

export const priceList: RawTemplate = {
  id: 'num-price-list',
  category: 'numerical',
  build(seed) {
    const rng = createRng(seed);
    const id = `${this.id}-${seed}`;
    const company = rng.pick(COMPANIES);
    const items = rng.sample(
      [['Safety helmet', 4000, 9000], ['Hi-vis vest', 1500, 4000], ['Safety boots', 12000, 25000], ['Work gloves (pair)', 800, 2500], ['Ear defenders', 3000, 7000], ['Safety goggles', 1200, 3500]] as const,
      4,
    ).map(([name, lo, hi]) => ({ name, price: rng.step(lo, hi, 100) }));
    const threshold = rng.pick([20, 25, 50]);
    const disc = rng.pick([10, 15, 20]);

    const x = rng.pick(items);
    const qty = threshold + rng.step(0, 30, 5);
    const gross = x.price * qty;
    const net = (gross * (100 - disc)) / 100;
    const b1 = numberOptions(rng, net, [gross, gross - disc * qty, (gross * disc) / 100], (v) => naira(v, 0));

    const y = rng.pick(items.filter((i) => i !== x));
    const small = rng.int(3, threshold - 1);
    const vatBase = y.price * small;
    const withVat = vatBase * 1.075;
    const b2 = numberOptions(rng, withVat, [vatBase, vatBase * 0.075, vatBase * 1.75, ((vatBase * (100 - disc)) / 100) * 1.075], (v) => naira(v, 2));

    const z = rng.pick(items);
    const budget = z.price * rng.int(6, threshold - 1) + rng.step(100, z.price - 100, 100);
    const units = Math.floor(budget / z.price);
    const b3 = numberOptions(rng, units, [units + 1, units - 1, units + 2, units - 2], (v) => `${num(v, 0)}`);

    const inc = rng.pick([5, 10, 12, 15, 20, 25]);
    const w = rng.pick(items);
    const newPrice = (w.price * (100 + inc)) / 100;
    const b4 = numberOptions(rng, newPrice, [w.price + inc, (w.price * inc) / 100, (w.price * (100 - inc)) / 100], (v) => naira(v, 2));

    return {
      id,
      category: 'numerical',
      title: `${company}: safety equipment prices`,
      exhibits: [
        {
          type: 'bar',
          horizontal: true,
          title: `${company}: price list for personal protective equipment (₦ per unit)`,
          unit: '₦ per unit',
          categories: items.map((i) => i.name),
          series: [{ name: 'Price per unit (₦)', values: items.map((i) => i.price) }],
          note: `Orders of ${threshold} or more units of a single item receive a ${disc}% discount on that item. VAT, where charged, is 7.5%.`,
        },
      ],
      questions: [
        q({
          id: `${id}-1`,
          prompt: `What is the cost, before VAT, of an order for ${qty} units of ${x.name.toLowerCase()}?`,
          built: b1,
          formula: `Cost = units × price × (100 − ${disc})% when the order is ${threshold} units or more`,
          explanation: `${qty} units qualifies for the ${disc}% bulk discount, so the cost is ${naira(net, 0)}.`,
          solution: [`${qty} × ${naira(x.price, 0)} = ${naira(gross, 0)}`, `${qty} ≥ ${threshold}, so apply ${disc}% off: ${naira(gross, 0)} × ${(100 - disc) / 100} = ${naira(net, 0)}`],
          wrong: notes(b1, [
            [naira(gross, 0), `This misses the bulk discount: ${qty} units is at least ${threshold}.`],
            [naira((gross * disc) / 100, 0), 'This is the discount itself, not the price after discount.'],
          ]),
        }),
        q({
          id: `${id}-2`,
          prompt: `What is the cost, including VAT, of ${small} units of ${y.name.toLowerCase()}?`,
          built: b2,
          formula: 'Cost with VAT = units × price × 1.075',
          explanation: `${small} units is below the discount threshold. ${naira(vatBase, 0)} plus 7.5% VAT is ${naira(withVat, 2)}.`,
          solution: [`${small} × ${naira(y.price, 0)} = ${naira(vatBase, 0)}`, `VAT = ${naira(vatBase, 0)} × 7.5% = ${naira(vatBase * 0.075, 2)}`, `Total = ${naira(withVat, 2)}`],
          wrong: notes(b2, [
            [naira(vatBase, 2), 'This leaves out VAT.'],
            [naira(((vatBase * (100 - disc)) / 100) * 1.075, 2), `This applies the bulk discount, but ${small} units is fewer than ${threshold}.`],
          ]),
        }),
        q({
          id: `${id}-3`,
          prompt: `A site manager has ${naira(budget, 0)} to spend on ${z.name.toLowerCase()} before VAT. What is the largest number of units that can be bought?`,
          built: b3,
          formula: 'Units = budget ÷ price, rounded down to a whole unit',
          explanation: `${naira(budget, 0)} ÷ ${naira(z.price, 0)} = ${num(budget / z.price, 2)}, so ${units} whole units can be bought. That is below the discount threshold, so no discount applies.`,
          solution: [`${naira(budget, 0)} ÷ ${naira(z.price, 0)} = ${num(budget / z.price, 2)}`, `Round down: ${units} units`],
          wrong: notes(b3, [[`${num(units + 1, 0)}`, 'This rounds up. You cannot buy part of a unit, and one more would go over budget.']]),
        }),
        q({
          id: `${id}-4`,
          prompt: `The supplier raises the price of ${w.name.toLowerCase()} by ${inc}%. What is the new price per unit?`,
          built: b4,
          formula: `New price = old price × (100 + ${inc})%`,
          explanation: `${naira(w.price, 0)} increased by ${inc}% is ${naira(newPrice, 2)}.`,
          solution: [`Increase = ${naira(w.price, 0)} × ${inc}% = ${naira((w.price * inc) / 100, 2)}`, `New price = ${naira(w.price, 0)} + ${naira((w.price * inc) / 100, 2)} = ${naira(newPrice, 2)}`],
          wrong: notes(b4, [[naira((w.price * inc) / 100, 2), 'This is the size of the increase, not the new price.']]),
        }),
      ],
      provenance: gen,
    };
  },
};
