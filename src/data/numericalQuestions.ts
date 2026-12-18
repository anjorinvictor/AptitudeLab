// Numerical reasoning question bank.
//
// Two kinds of content live here:
//  1. numericalTemplates: generators that build a fresh data set and four
//     questions on every attempt, so a candidate rarely sees the same numbers twice.
//  2. numericalGroups: fixed, hand-written sets. Add your own here (see README).
//
// Each entry has a tier: 1 Easy, 2 Normal, 3 Hard. Extreme tests use tier 3.

import type { GroupTemplate, QuestionGroup, Tier } from '../types';
import { setOptionLevel } from '../lib/options';
import type { RawTemplate } from './numerical/helpers';
import {
  contractorQuotes,
  currencyRates,
  customerSurvey,
  fleetFuel,
  investments,
  priceList,
  quarterlySales,
  staffAbsence,
} from './numerical/tableTemplates';
import { monthlyCosts, regionalSales, sharePrices, weeklyExchange } from './numerical/moreTemplates';
import {
  departmentBudget,
  exportEarnings,
  factoryDefects,
  leisurePark,
  loanOffers,
  populationAge,
  researchSpend,
  salesVisits,
} from './numerical/hardTemplates';
import { energyBreakdown, facultyIntake, graduateHires, productionSales, revenueCosts, websiteVisitors } from './numerical/chartTemplates';

function withTier(raw: RawTemplate, tier: Tier): GroupTemplate {
  return {
    id: raw.id,
    category: 'numerical',
    tier,
    build(seed, level) {
      // Option spacing and count follow the difficulty the test is built for.
      setOptionLevel(level);
      try {
        return { ...raw.build(seed), tier };
      } finally {
        setOptionLevel(2);
      }
    },
  };
}

export const numericalTemplates: GroupTemplate[] = [
  // Tier 1 (Easy): one or two steps, mostly read from a chart.
  withTier(graduateHires, 1),
  withTier(websiteVisitors, 1),
  withTier(fleetFuel, 1),
  withTier(staffAbsence, 1),
  withTier(facultyIntake, 1),
  withTier(monthlyCosts, 1),
  withTier(quarterlySales, 1),
  withTier(productionSales, 1),
  withTier(contractorQuotes, 1),
  withTier(regionalSales, 1),
  // Tier 2 (Normal): percentages, conversions, combining a chart with a table.
  withTier(energyBreakdown, 2),
  withTier(revenueCosts, 2),
  withTier(customerSurvey, 2),
  withTier(priceList, 2),
  withTier(sharePrices, 2),
  withTier(weeklyExchange, 2),
  withTier(factoryDefects, 2),
  withTier(salesVisits, 2),
  // Tier 3 (Hard, Extreme): reverse percentages, forecasts, compounding, unit
  // changes and "None of these" options, as in the harder pack questions.
  withTier(currencyRates, 3),
  withTier(investments, 3),
  withTier(researchSpend, 3),
  withTier(leisurePark, 3),
  withTier(departmentBudget, 3),
  withTier(exportEarnings, 3),
  withTier(loanOffers, 3),
  withTier(populationAge, 3),
];

/** Short chart questions in the format of the last test, and multi-step ones for Hard and Extreme. */
export { quickTemplates, hardQuickTemplates } from './numerical/quick';

/** Hand-written numerical sets. Empty for now; the templates above supply the questions. */
export const numericalGroups: QuestionGroup[] = [];
