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
  // Tier 1: one or two steps, read straight off the exhibit.
  withTier(graduateHires, 1),
  withTier(websiteVisitors, 1),
  withTier(fleetFuel, 1),
  withTier(staffAbsence, 1),
  withTier(facultyIntake, 1),
  withTier(monthlyCosts, 1),
  // Tier 2: percentages, shares and differences.
  withTier(quarterlySales, 2),
  withTier(productionSales, 2),
  withTier(energyBreakdown, 2),
  withTier(revenueCosts, 2),
  withTier(contractorQuotes, 2),
  withTier(regionalSales, 2),
  // Tier 3: chained conversions, weighted averages, compounding and VAT.
  withTier(currencyRates, 3),
  withTier(investments, 3),
  withTier(customerSurvey, 3),
  withTier(priceList, 3),
  withTier(sharePrices, 3),
  withTier(weeklyExchange, 3),
];

/** Hand-written numerical sets. Empty for now; the templates above supply the questions. */
export const numericalGroups: QuestionGroup[] = [];
