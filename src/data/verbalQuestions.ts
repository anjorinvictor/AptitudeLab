// Verbal reasoning question bank: passages with True / False / Cannot say statements.
//
// All passages are original, written for AptitudeLab in the format of the
// Dragnet verbal reasoning tests. Organisations named in them are fictional.
// Judge each statement on the passage alone, never on outside knowledge.
//
// To add a passage, copy one of the entries below, give it a new id, pick a
// tier (1 Easy, 2 Normal, 3 Hard) and write four statements.

import type { Question, QuestionGroup, Tier } from '../types';

type Answer = 'T' | 'F' | 'C';

/** [statement, answer, evidence from the passage, explanation] */
type Statement = [string, Answer, string, string];

export const VERBAL_OPTIONS = [
  { id: 'T', label: 'True' },
  { id: 'F', label: 'False' },
  { id: 'C', label: 'Cannot say' },
];

const WORD: Record<Answer, string> = { T: 'True', F: 'False', C: 'Cannot say' };

const WHY_WRONG: Record<Answer, Partial<Record<Answer, string>>> = {
  T: {
    F: 'The passage supports this statement, so it cannot be False. False is only right when the passage says the opposite.',
    C: 'There is enough information here: the evidence quoted above confirms the statement.',
  },
  F: {
    T: 'The passage says the opposite of this statement, so it cannot be True.',
    C: 'This is not a case of missing information. The passage directly contradicts the statement, so the answer is False.',
  },
  C: {
    T: 'The passage does not say this. Filling the gap with an assumption or with outside knowledge is the most common mistake in verbal reasoning tests.',
    F: 'The passage does not contradict the statement either. It simply does not give enough information to decide.',
  },
};

const provenance = { kind: 'original' as const, note: 'Original passage written for AptitudeLab in the Dragnet verbal reasoning format.' };

function passage(id: string, tier: Tier, title: string, text: string[], statements: Statement[]): QuestionGroup {
  const questions: Question[] = statements.map(([prompt, answer, evidence, explanation], i) => ({
    id: `${id}-${i + 1}`,
    category: 'verbal',
    prompt,
    options: VERBAL_OPTIONS,
    answer,
    evidence,
    explanation,
    solution: [`Find the relevant part of the passage: "${evidence}"`, explanation, `The answer is ${WORD[answer]}.`],
    wrongAnswerNotes: WHY_WRONG[answer],
    provenance,
  }));
  return { id, category: 'verbal', tier, title, passage: text, questions, provenance };
}

/* ============================== Tier 1: Easy ============================== */

const easy: QuestionGroup[] = [
  passage('v-library', 1, 'University library', [
    'The university library is open from 8 a.m. to 10 p.m. on weekdays and from 10 a.m. to 6 p.m. on Saturdays. It is closed on Sundays and public holidays. During the four weeks before final examinations, weekday opening is extended to midnight.',
    'Students must show a valid identity card to enter the building. Up to six books may be borrowed at a time, for a maximum of two weeks. Reference books and past examination papers cannot be taken out of the library, but they can be photocopied at the service desk for a small charge. Laptops may be used in all reading rooms except the silent study area on the second floor.',
  ], [
    ['The library is open on Sunday afternoons.', 'F', 'It is closed on Sundays and public holidays.', 'The passage says the library is closed on Sundays, which contradicts the statement.'],
    ['A student may borrow six books at once.', 'T', 'Up to six books may be borrowed at a time.', '"Up to six" includes six, so the statement is supported.'],
    ['Past examination papers can be photocopied.', 'T', 'Reference books and past examination papers cannot be taken out of the library, but they can be photocopied at the service desk.', 'The papers cannot leave the library, but the passage says they can be photocopied.'],
    ['The library building has more than three floors.', 'C', 'Laptops may be used in all reading rooms except the silent study area on the second floor.', 'The passage mentions a second floor but never says how many floors there are in total.'],
  ]),

  passage('v-cassava', 1, 'Cassava processing', [
    'Cassava is a root crop grown widely in West Africa. Its roots are rich in starch but contain natural compounds that can release cyanide, so they must be processed before they are eaten. Common methods include peeling, soaking, grating, fermenting and drying.',
    'Garri, one of the best-known cassava products, is made by grating the peeled roots, pressing out the liquid, allowing the mash to ferment and then roasting it. Fresh cassava roots spoil within two to three days of harvest, which is why processing usually happens close to the farm. Dried products such as garri can be stored for several months.',
  ], [
    ['Raw cassava roots can safely be eaten without any processing.', 'F', 'They must be processed before they are eaten.', 'The passage says the roots contain compounds that can release cyanide and must be processed first.'],
    ['Fermentation is one of the steps in making garri.', 'T', 'Garri … is made by grating the peeled roots, pressing out the liquid, allowing the mash to ferment and then roasting it.', 'Fermenting the mash is listed as one of the steps.'],
    ['Garri is the most popular cassava product in West Africa.', 'C', 'Garri, one of the best-known cassava products…', '"One of the best-known" does not tell us it is the most popular. The passage gives no ranking.'],
    ['Processed cassava products can be kept for longer than fresh roots.', 'T', 'Fresh cassava roots spoil within two to three days of harvest … Dried products such as garri can be stored for several months.', 'Several months is longer than two to three days, so the statement follows from the passage.'],
  ]),

  passage('v-induction', 1, 'Staff induction', [
    'All new employees at Halden Engineering attend a three-day induction programme in their first week. The first day covers company policies, payroll and the staff handbook. The second day is devoted to health and safety, and employees must pass a short written test before they are allowed onto any work site. On the third day, new staff meet their line managers and are introduced to their teams.',
    'Employees who miss any part of the induction must complete it within their first month. Each new employee is also assigned a "buddy", an experienced colleague who can answer everyday questions during the first three months.',
  ], [
    ['New employees learn about payroll on the first day of induction.', 'T', 'The first day covers company policies, payroll and the staff handbook.', 'Payroll is listed among the first-day topics.'],
    ['Employees may visit a work site before passing the safety test.', 'F', 'Employees must pass a short written test before they are allowed onto any work site.', 'The passage says the test must be passed first.'],
    ['Buddies are chosen from the new employee’s own team.', 'C', 'Each new employee is also assigned a "buddy", an experienced colleague…', 'The passage says a buddy is an experienced colleague but not which team the buddy comes from.'],
    ['The induction programme lasts a full working week.', 'F', 'All new employees … attend a three-day induction programme in their first week.', 'The programme lasts three days, not a full week. It takes place during the first week.'],
  ]),

  passage('v-rainwater', 1, 'Rainwater harvesting', [
    'Rainwater harvesting is the collection and storage of rain that falls on roofs and other surfaces. In its simplest form, gutters channel water from a roof into a storage tank. The stored water can be used for washing, cleaning, flushing toilets and watering gardens.',
    'If it is to be used for drinking, it must first be filtered and treated, because roofs collect dust, leaves and droppings from birds. Harvesting systems reduce demand on piped water supplies and can lower household water bills. They are most useful in areas with a distinct rainy season, where water collected during the wet months can be used during the dry months.',
  ], [
    ['Harvested rainwater can be drunk straight from the tank.', 'F', 'If it is to be used for drinking, it must first be filtered and treated.', 'The passage says drinking water must be filtered and treated first.'],
    ['Rainwater harvesting can lower household water bills.', 'T', 'Harvesting systems … can lower household water bills.', 'The passage states this directly.'],
    ['Plastic tanks are better than concrete tanks for storing rainwater.', 'C', 'Gutters channel water from a roof into a storage tank.', 'The passage mentions a storage tank but says nothing about what tanks are made of.'],
    ['Rainwater harvesting is especially useful where there is a distinct rainy season.', 'T', 'They are most useful in areas with a distinct rainy season.', 'The passage says these systems are most useful in such areas.'],
  ]),

  passage('v-airport-rail', 1, 'Airport train service', [
    'A new commuter train service will begin running between the city centre and the airport next month. Trains will leave every twenty minutes between 5 a.m. and 11 p.m., and the journey will take thirty-five minutes. There will be three stops along the route.',
    'Tickets can be bought from machines at each station or through the operator’s mobile app; tickets cannot be bought on board. Passengers travelling with more than two large suitcases are asked to use the dedicated luggage carriage at the rear of the train. The operator expects the service to reduce road traffic on the airport expressway.',
  ], [
    ['Passengers can buy tickets on the train.', 'F', 'Tickets cannot be bought on board.', 'The passage rules this out directly.'],
    ['The journey from the city centre to the airport takes less than an hour.', 'T', 'The journey will take thirty-five minutes.', 'Thirty-five minutes is less than an hour.'],
    ['The new service will reduce traffic on the airport expressway.', 'C', 'The operator expects the service to reduce road traffic on the airport expressway.', 'The operator expects this, but an expectation is not a fact. The passage cannot tell us whether it will happen.'],
    ['A passenger can catch a train to the airport at midnight.', 'F', 'Trains will leave every twenty minutes between 5 a.m. and 11 p.m.', 'The last trains leave at 11 p.m., so there is no train at midnight.'],
  ]),

  passage('v-recycling', 1, 'Ward recycling scheme', [
    'Residents of Ward 4 can now take part in a free recycling scheme. Each household has been given two bins: a blue bin for paper and cardboard, and a green bin for plastic bottles and metal cans. Glass is not collected and should be taken to one of the bottle banks in the ward.',
    'Bins are emptied every Thursday morning and should be placed at the roadside by 7 a.m. Items should be rinsed before they are placed in the green bin. Households that repeatedly put general waste into the recycling bins may have their recycling collection suspended.',
  ], [
    ['Glass bottles should be put in the green bin.', 'F', 'Glass is not collected and should be taken to one of the bottle banks in the ward.', 'Glass goes to a bottle bank, not into either bin.'],
    ['Households do not have to pay to use the scheme.', 'T', 'Residents of Ward 4 can now take part in a free recycling scheme.', 'A free scheme costs households nothing.'],
    ['Most households in Ward 4 have joined the scheme.', 'C', 'Residents of Ward 4 can now take part…', 'The passage says residents can take part but gives no figures on how many have.'],
    ['Plastic bottles should be rinsed before they are recycled.', 'T', 'Items should be rinsed before they are placed in the green bin.', 'Plastic bottles go in the green bin, and green-bin items should be rinsed.'],
  ]),

  passage('v-honeybees', 1, 'Honeybee colonies', [
    'Honeybees live in colonies that can contain tens of thousands of insects. Each colony has a single queen, whose main role is to lay eggs. Worker bees, which are all female, collect nectar and pollen, build the wax comb, care for the young and defend the hive. Male bees, called drones, do not collect food; their main role is to mate with queens from other colonies.',
    'Honeybees communicate the location of flowers to one another through a movement known as the waggle dance. As they move from flower to flower, bees transfer pollen, which helps many crops to produce fruit and seeds.',
  ], [
    ['A honeybee colony normally has several queens.', 'F', 'Each colony has a single queen.', 'The passage says each colony has one queen.'],
    ['All worker bees are female.', 'T', 'Worker bees, which are all female…', 'The passage states this directly.'],
    ['Honeybees help many crops to produce fruit and seeds.', 'T', 'Bees transfer pollen, which helps many crops to produce fruit and seeds.', 'The passage states this directly.'],
    ['The waggle dance is the only way honeybees communicate.', 'C', 'Honeybees communicate the location of flowers to one another through a movement known as the waggle dance.', 'The passage describes one way bees communicate. It does not say it is the only way.'],
  ]),

  passage('v-online-course', 1, 'Online project management course', [
    'An online course in project management is open to all staff. The course consists of eight modules, each of which takes about two hours to complete. Staff may study at their own pace but must finish all modules within six months of enrolling.',
    'Each module ends with a short quiz, and a pass mark of 70 per cent is required before the next module can be opened. Staff who complete the course receive a certificate. The cost of the course is covered by the company, but study must take place outside normal working hours.',
  ], [
    ['The whole course takes about sixteen hours to complete.', 'T', 'The course consists of eight modules, each of which takes about two hours to complete.', 'Eight modules of about two hours each is about sixteen hours.'],
    ['Staff may study the course during normal working hours.', 'F', 'Study must take place outside normal working hours.', 'The passage says the opposite.'],
    ['Staff who fail a module quiz are not allowed to retake it.', 'C', 'A pass mark of 70 per cent is required before the next module can be opened.', 'The passage gives the pass mark but says nothing about retakes.'],
    ['Staff must pay for the course themselves.', 'F', 'The cost of the course is covered by the company.', 'The company pays, not the staff member.'],
  ]),
];

/* ============================= Tier 2: Normal ============================= */

const normal: QuestionGroup[] = [
  passage('v-mini-grids', 2, 'Solar mini-grids', [
    'Solar mini-grids are small electricity networks that generate power from solar panels, store surplus energy in batteries and distribute it to homes and businesses in a defined area. They are most commonly installed in rural communities that are too far from the national grid for a connection to be economical. Because the panels and batteries represent a large upfront cost, developers usually rely on a mix of private investment and public subsidy.',
    'Customers typically pay through prepaid meters, which allow them to buy electricity in small amounts. Mini-grid tariffs per kilowatt-hour are higher than national grid tariffs, a point critics frequently raise. Supporters respond that the comparison is misleading, since many mini-grid customers previously relied on diesel generators, which cost considerably more to run. Battery life remains a significant constraint: most batteries need replacing several times during the lifetime of the solar panels, adding to the long-term cost of the system.',
  ], [
    ['Mini-grids are usually installed where a connection to the national grid would not be economical.', 'T', 'They are most commonly installed in rural communities that are too far from the national grid for a connection to be economical.', 'The passage gives this as the most common setting for mini-grids.'],
    ['Mini-grid customers pay less per kilowatt-hour than national grid customers.', 'F', 'Mini-grid tariffs per kilowatt-hour are higher than national grid tariffs.', 'The passage says the opposite: mini-grid tariffs are higher.'],
    ['Mini-grid batteries usually need replacing before the solar panels do.', 'T', 'Most batteries need replacing several times during the lifetime of the solar panels.', 'If batteries are replaced several times during the panels’ lifetime, they wear out first.'],
    ['Most mini-grid developers make a profit within five years.', 'C', 'Developers usually rely on a mix of private investment and public subsidy.', 'The passage discusses funding and costs but says nothing about profits or how long they take.'],
  ]),

  passage('v-hybrid-work', 2, 'Hybrid working policy', [
    'A logistics company introduced a hybrid working policy two years ago. Under the policy, office-based staff may work from home for up to two days a week, provided their manager approves a written schedule. Staff in warehouse and driving roles are not covered, as their duties cannot be carried out remotely. In the first year, 64 per cent of eligible employees took up the option.',
    'An internal survey found that those who worked from home reported lower commuting costs and slightly higher job satisfaction, although managers reported that coordinating meetings had become more difficult. The company has since introduced two fixed "anchor days" each week when all office-based staff are expected on site. Senior leadership has said the policy will be reviewed annually, and that any changes will be agreed with staff representatives before being introduced.',
  ], [
    ['Warehouse staff can work from home one day a week.', 'F', 'Staff in warehouse and driving roles are not covered, as their duties cannot be carried out remotely.', 'Warehouse staff are excluded from the policy.'],
    ['More than half of eligible employees used the hybrid option in its first year.', 'T', 'In the first year, 64 per cent of eligible employees took up the option.', '64 per cent is more than half.'],
    ['The hybrid policy has reduced the company’s office running costs.', 'C', 'Those who worked from home reported lower commuting costs.', 'The passage mentions employees’ commuting costs, not the company’s office costs.'],
    ['Office-based staff may choose any days to work from home without approval.', 'F', 'Provided their manager approves a written schedule … two fixed "anchor days" each week when all office-based staff are expected on site.', 'Schedules need a manager’s approval, and staff are expected on site on anchor days.'],
  ]),

  passage('v-antibiotics', 2, 'Antibiotic resistance', [
    'Antibiotics are medicines that kill bacteria or stop them from multiplying. They have no effect on viruses, which is why they are not prescribed for illnesses such as the common cold. Each time antibiotics are used, the bacteria most sensitive to the drug are killed first, while any bacteria with natural resistance are more likely to survive. These resistant bacteria can then multiply and spread.',
    'Resistance is also encouraged by the use of antibiotics in livestock farming, where the drugs have sometimes been given to healthy animals to promote growth. Several countries have now restricted this practice. Health agencies warn that, without new antibiotics and more careful use of existing ones, routine surgery could become considerably riskier, because it relies on antibiotics to prevent infection.',
  ], [
    ['Antibiotics are an effective treatment for the common cold.', 'F', 'They have no effect on viruses, which is why they are not prescribed for illnesses such as the common cold.', 'The passage says antibiotics do not work against the cold.'],
    ['Using antibiotics in livestock farming can contribute to antibiotic resistance.', 'T', 'Resistance is also encouraged by the use of antibiotics in livestock farming.', 'The passage states this directly.'],
    ['Resistant bacteria are unable to spread.', 'F', 'These resistant bacteria can then multiply and spread.', 'The passage says resistant bacteria can spread.'],
    ['Health agencies are currently developing new antibiotics.', 'C', 'Health agencies warn that, without new antibiotics…', 'The agencies warn that new antibiotics are needed. The passage does not say who, if anyone, is developing them.'],
  ]),

  passage('v-mangroves', 2, 'Mangrove forests', [
    'Mangroves are trees and shrubs that grow in the salty, tidal waters of tropical and subtropical coastlines. Their dense, tangled roots slow the movement of water, which causes sediment to settle and helps protect coastlines from erosion and storm surges. The roots also provide shelter for young fish, many of which move to open water or coral reefs as they mature. Mangrove soils store large amounts of carbon, in some cases more per hectare than tropical rainforests.',
    'Despite these benefits, mangrove forests have been cleared in many regions for shrimp farming, coastal development and firewood. Restoration projects have had mixed results: seedlings planted in the wrong part of the tidal zone frequently die, and projects that ignore the needs of local communities are more likely to fail.',
  ], [
    ['Mangrove roots help to reduce coastal erosion.', 'T', 'Their dense, tangled roots … help protect coastlines from erosion and storm surges.', 'The passage states this directly.'],
    ['Mangroves grow mainly in freshwater lakes.', 'F', 'Mangroves are trees and shrubs that grow in the salty, tidal waters of tropical and subtropical coastlines.', 'They grow in salty coastal water, not freshwater lakes.'],
    ['Mangrove soils never store more carbon per hectare than tropical rainforests.', 'F', 'Mangrove soils store large amounts of carbon, in some cases more per hectare than tropical rainforests.', '"In some cases more" directly contradicts "never more".'],
    ['Shrimp farming is the main cause of mangrove loss worldwide.', 'C', 'Mangrove forests have been cleared in many regions for shrimp farming, coastal development and firewood.', 'Shrimp farming is one of three causes listed. The passage does not say which is the main one.'],
  ]),

  passage('v-mobile-money', 2, 'Mobile money', [
    'Mobile money services allow people to store, send and receive money using a mobile phone, without needing a bank account. Users deposit cash with registered agents, often small shop owners, who credit the equivalent value to the user’s mobile wallet. The service works on basic handsets as well as smartphones, which has helped it spread in areas where bank branches are scarce.',
    'Transaction fees are usually charged on withdrawals and transfers, while deposits are typically free. Regulators require providers to verify the identity of users before they can hold larger balances, a measure intended to reduce fraud and money laundering. Some providers now offer small loans and savings products through the same platform, using a customer’s transaction history to judge their creditworthiness.',
  ], [
    ['A smartphone is needed to use mobile money.', 'F', 'The service works on basic handsets as well as smartphones.', 'Basic handsets work too, so a smartphone is not needed.'],
    ['Mobile money agents are often shop owners.', 'T', 'Users deposit cash with registered agents, often small shop owners.', 'The passage states this directly.'],
    ['Users are normally charged a fee for depositing cash.', 'F', 'Deposits are typically free.', 'The passage says deposits are typically free.'],
    ['Mobile money loans have lower interest rates than bank loans.', 'C', 'Some providers now offer small loans and savings products through the same platform.', 'The passage mentions loans but gives no interest rates and makes no comparison with banks.'],
  ]),

  passage('v-permit-to-work', 2, 'Permit-to-work systems', [
    'A permit-to-work system is a formal written procedure used to control hazardous work, such as hot work near flammable materials or entry into confined spaces. Before the work begins, an authorised person assesses the hazards, specifies the precautions required and issues a permit that states exactly what work may be done, where and for how long. The workers carrying out the task must sign the permit to confirm they understand its conditions.',
    'If the scope of the work changes, the permit is no longer valid and a new assessment must be made. When the job is finished, the permit is formally closed, and the area is handed back only after it has been inspected and confirmed safe. Investigations into major industrial accidents have repeatedly found that poor communication between shifts, particularly during handovers of incomplete work, was a contributing factor.',
  ], [
    ['A permit remains valid if the workers extend the job to a nearby area.', 'F', 'If the scope of the work changes, the permit is no longer valid and a new assessment must be made.', 'Extending the job changes its scope, which ends the permit’s validity.'],
    ['Workers sign the permit to confirm they understand its conditions.', 'T', 'The workers carrying out the task must sign the permit to confirm they understand its conditions.', 'The passage states this directly.'],
    ['Most industrial accidents are caused by poor shift handovers.', 'C', 'Investigations into major industrial accidents have repeatedly found that poor communication between shifts … was a contributing factor.', 'A repeated contributing factor in major accidents is not the same as the cause of most accidents. The passage gives no proportion.'],
    ['A permit states how long the work may continue.', 'T', 'Issues a permit that states exactly what work may be done, where and for how long.', '"For how long" means the permit states the duration.'],
  ]),

  passage('v-heat-island', 2, 'Urban heat islands', [
    'Cities are often warmer than the surrounding countryside, an effect known as the urban heat island. Materials such as asphalt and concrete absorb heat during the day and release it slowly at night, so the difference in temperature between city and countryside tends to be greatest after sunset. Waste heat from vehicles, air conditioners and industry adds to the effect, as does the lack of vegetation, since plants cool the air by releasing water vapour.',
    'Measures to reduce urban heat include planting street trees, creating parks and using reflective materials on roofs. However, the benefits of these measures depend on local conditions; in very humid cities, for example, additional vegetation can increase discomfort by raising humidity. Researchers have also noted that poorer neighbourhoods often have fewer trees and are therefore more exposed to extreme heat.',
  ], [
    ['The temperature difference between city and countryside is usually greatest around midday.', 'F', 'The difference in temperature between city and countryside tends to be greatest after sunset.', 'The passage places the greatest difference after sunset, not at midday.'],
    ['Air conditioners can add to the urban heat island effect.', 'T', 'Waste heat from vehicles, air conditioners and industry adds to the effect.', 'The passage states this directly.'],
    ['Planting more vegetation always makes a city more comfortable.', 'F', 'In very humid cities, for example, additional vegetation can increase discomfort by raising humidity.', 'The passage gives a case where vegetation makes things less comfortable, so "always" is contradicted.'],
    ['Reflective roofs are cheaper to install than street trees.', 'C', 'Measures to reduce urban heat include planting street trees, creating parks and using reflective materials on roofs.', 'Both measures are mentioned, but the passage says nothing about their cost.'],
  ]),

  passage('v-assessment-centres', 2, 'Assessment centres', [
    'Many large employers use assessment centres as the final stage of their graduate recruitment process. Candidates who have passed online aptitude tests and an initial interview are invited to spend a day completing a series of exercises, which may include group discussions, presentations, case studies and further interviews. Each exercise is observed by trained assessors, who score candidates against a set of competencies agreed in advance.',
    'Because several assessors observe each candidate, employers argue that assessment centres reduce the influence of any one person’s bias. Candidates are not usually competing directly against each other: it is possible for every candidate attending on a given day to receive an offer, or for none to do so. Some employers now run assessment centres online, although others believe that in-person events give a better sense of how a candidate interacts with colleagues.',
  ], [
    ['Candidates attend an assessment centre before taking online aptitude tests.', 'F', 'Candidates who have passed online aptitude tests and an initial interview are invited…', 'The aptitude tests come first; the assessment centre is the final stage.'],
    ['Assessors score candidates against competencies agreed before the event.', 'T', 'Trained assessors … score candidates against a set of competencies agreed in advance.', '"Agreed in advance" means agreed before the event.'],
    ['Online assessment centres give less accurate results than in-person ones.', 'C', 'Others believe that in-person events give a better sense of how a candidate interacts with colleagues.', 'Some employers hold this belief, but the passage gives no evidence about accuracy.'],
    ['A group discussion may be one of the exercises at an assessment centre.', 'T', 'A series of exercises, which may include group discussions, presentations, case studies and further interviews.', 'Group discussions are listed as a possible exercise.'],
  ]),
];

/* ============================== Tier 3: Hard ============================== */

const hard: QuestionGroup[] = [
  passage('v-interest-rates', 3, 'Interest rates and inflation', [
    'When inflation rises above its target, a central bank will often raise its main interest rate. Higher rates make borrowing more expensive for households and businesses, which tends to reduce spending and, over time, slow the rise in prices. Higher rates can also attract foreign investors seeking better returns, increasing demand for the local currency. However, the effects of a rate change take time to work through the economy, and estimates of the delay vary from several months to two years.',
    'Raising rates is not without cost: businesses may postpone investment, and unemployment can rise. Critics argue that when inflation is driven mainly by supply problems, such as poor harvests or higher import costs, interest rate increases are less effective, because they reduce demand without addressing the underlying shortage.',
  ], [
    ['A rise in interest rates has an immediate effect on prices.', 'F', 'The effects of a rate change take time to work through the economy, and estimates of the delay vary from several months to two years.', 'The passage says the effects are delayed, which contradicts "immediate".'],
    ['Rising unemployment is a possible consequence of higher interest rates.', 'T', 'Raising rates is not without cost: businesses may postpone investment, and unemployment can rise.', '"Unemployment can rise" means it is a possible consequence.'],
    ['Critics believe interest rate rises have no effect on inflation caused by poor harvests.', 'F', 'Critics argue that when inflation is driven mainly by supply problems … interest rate increases are less effective.', 'The critics say "less effective", not "no effect". The statement overstates their view, so it contradicts the passage.'],
    ['Most inflation in developing economies is caused by supply problems.', 'C', 'When inflation is driven mainly by supply problems, such as poor harvests or higher import costs…', 'The passage discusses supply-driven inflation in general. It says nothing about how common it is in any group of economies.'],
  ]),

  passage('v-clinical-trials', 3, 'Clinical trials', [
    'Before a new medicine is approved, it normally passes through several phases of clinical trials. Phase I trials involve a small number of volunteers, often healthy, and are designed mainly to test safety and find a suitable dose. Phase II trials give the medicine to a larger group of patients who have the condition being studied, to gather early evidence of whether it works.',
    'Phase III trials compare the new medicine with an existing treatment or a placebo in hundreds or thousands of patients, usually in a randomised design in which neither patients nor doctors know who is receiving which treatment. Only a minority of medicines that enter Phase I go on to be approved. Monitoring continues after approval, because rare side effects may only become apparent once a medicine is used by very large numbers of people.',
  ], [
    ['Phase I trials are mainly intended to show whether a medicine works.', 'F', 'Phase I trials … are designed mainly to test safety and find a suitable dose.', 'Their main aim is safety and dose. Early evidence of whether a medicine works comes in Phase II.'],
    ['Some side effects may not be detected until after a medicine is approved.', 'T', 'Rare side effects may only become apparent once a medicine is used by very large numbers of people.', 'Monitoring continues after approval precisely because of this.'],
    ['Phase II trials involve more patients than Phase III trials.', 'C', 'Phase II trials give the medicine to a larger group of patients … Phase III trials … in hundreds or thousands of patients.', 'Phase II is "larger" than Phase I, but no Phase II numbers are given, so it cannot be compared with Phase III.'],
    ['Fewer than half of the medicines that enter Phase I are approved.', 'T', 'Only a minority of medicines that enter Phase I go on to be approved.', 'A minority is fewer than half.'],
  ]),

  passage('v-urban-flooding', 3, 'Urban flooding', [
    'Many fast-growing coastal cities face increasingly frequent flooding. Part of the problem is natural: low-lying land, heavy seasonal rainfall and, in some places, rising sea levels. But human activity plays a large role. As wetlands and open ground are built over, less rainwater soaks into the soil and more runs off into drains. Where drains are blocked by solid waste or were designed for a smaller population, they overflow quickly.',
    'Engineers distinguish between "grey" infrastructure, such as concrete channels and pumping stations, and "green" infrastructure, such as restored wetlands and permeable paving. Green approaches are often cheaper to maintain, but they require land, which is scarce and expensive in dense urban areas. Most planners now argue that cities need a combination of both.',
  ], [
    ['Building over wetlands increases the amount of rainwater that runs into drains.', 'T', 'As wetlands and open ground are built over, less rainwater soaks into the soil and more runs off into drains.', 'The passage states this directly.'],
    ['Green infrastructure is cheaper to build than grey infrastructure.', 'C', 'Green approaches are often cheaper to maintain…', 'The passage compares maintenance costs, not building costs. Building costs are never mentioned.'],
    ['A shortage of land can be a drawback of green infrastructure in dense cities.', 'T', 'They require land, which is scarce and expensive in dense urban areas.', 'Needing scarce land is a drawback.'],
    ['Most planners believe green infrastructure alone can solve urban flooding.', 'F', 'Most planners now argue that cities need a combination of both.', 'Planners call for both grey and green, not green alone.'],
  ]),

  passage('v-four-day-week', 3, 'The four-day week', [
    'A number of companies have experimented with a four-day working week, in which staff work fewer hours for the same pay. In one widely reported trial, participating firms reduced working time by a fifth while aiming to maintain output. At the end of the trial, most of the firms chose to continue with the shorter week, and employees reported lower levels of stress and burnout.',
    'Supporters say the results show that productivity per hour rises when people work fewer hours. Sceptics point out that firms volunteered to take part, so they may have been those most likely to benefit, and that the arrangement is harder to apply in roles such as nursing or retail, where a person’s presence is the output. Few trials have lasted longer than a year, so long-term effects remain uncertain.',
  ], [
    ['Employees in the trial were paid less for working fewer hours.', 'F', 'Staff work fewer hours for the same pay.', 'Pay stayed the same.'],
    ['The firms in the trial were chosen at random.', 'F', 'Sceptics point out that firms volunteered to take part.', 'Firms that volunteer were not chosen at random.'],
    ['Output fell at most of the firms in the trial.', 'C', 'Participating firms reduced working time by a fifth while aiming to maintain output.', 'The firms aimed to maintain output, but the passage never reports what actually happened to it.'],
    ['The long-term effects of a four-day week are not yet known.', 'T', 'Few trials have lasted longer than a year, so long-term effects remain uncertain.', '"Remain uncertain" means they are not yet known.'],
  ]),

  passage('v-carbon-offsets', 3, 'Carbon offsetting', [
    'Carbon offsetting allows a company or individual to compensate for its greenhouse gas emissions by paying for an equivalent reduction elsewhere, for example by funding tree planting or a project that captures methane from landfill. Offsets are measured in tonnes of carbon dioxide equivalent.',
    'Critics raise two main concerns. The first is "additionality": if a forest would have been protected anyway, paying to protect it does not reduce emissions. The second is permanence: carbon stored in trees can be released again if the forest is later cleared or burns. Independent standards have been developed to verify offset projects, but investigations have found that some certified projects delivered far smaller reductions than claimed. Many climate scientists argue that offsets should be used only for emissions that cannot yet be avoided, rather than as a substitute for reducing emissions directly.',
  ], [
    ['Paying to protect a forest that was never under threat may not reduce emissions.', 'T', 'If a forest would have been protected anyway, paying to protect it does not reduce emissions.', 'A forest never under threat would have been protected anyway, so the passage supports the statement.'],
    ['Every certified offset project delivers the reductions it claims.', 'F', 'Investigations have found that some certified projects delivered far smaller reductions than claimed.', 'Some certified projects fell short, so "every" is contradicted.'],
    ['Tree-planting projects are less reliable than landfill methane projects.', 'C', 'For example by funding tree planting or a project that captures methane from landfill.', 'Both are given as examples. The permanence concern is about trees, but the passage never compares the reliability of the two types.'],
    ['Many climate scientists think offsets should replace direct cuts in emissions.', 'F', 'Many climate scientists argue that offsets should be used only for emissions that cannot yet be avoided, rather than as a substitute for reducing emissions directly.', 'They argue the opposite: offsets should not be a substitute for direct cuts.'],
  ]),

  passage('v-data-protection', 3, 'Data protection policy', [
    'Under a company’s data protection policy, personal information about customers may be collected only for a specific, stated purpose and must not be used for any other purpose without the customer’s consent. Staff may access customer records only when they need to do so for their work. Records must be kept accurate and up to date, and must be deleted once they are no longer needed for the purpose for which they were collected.',
    'Any loss or unauthorised disclosure of personal data must be reported to the data protection officer within 24 hours of being discovered, even if the member of staff is unsure whether a breach has occurred. The policy applies to information held on paper as well as electronically. Failure to follow the policy may lead to disciplinary action.',
  ], [
    ['Customer details collected for deliveries may be used for marketing if the customer agrees.', 'T', 'Must not be used for any other purpose without the customer’s consent.', 'Use for another purpose is allowed with consent, so marketing is allowed if the customer agrees.'],
    ['Staff should report a suspected data loss only once they are certain a breach has occurred.', 'F', 'Must be reported … even if the member of staff is unsure whether a breach has occurred.', 'The policy says to report even when unsure.'],
    ['The company has suffered a data breach in the past.', 'C', 'Any loss or unauthorised disclosure of personal data must be reported…', 'The passage sets out what to do about breaches but says nothing about whether one has ever happened.'],
    ['Customer records may be kept indefinitely in case they become useful later.', 'F', 'Must be deleted once they are no longer needed for the purpose for which they were collected.', 'Records must be deleted when no longer needed, so they cannot be kept indefinitely.'],
  ]),

  passage('v-desalination', 3, 'Desalination', [
    'Desalination removes salt from seawater or brackish groundwater to produce fresh water. The most widely used method today is reverse osmosis, in which water is forced at high pressure through membranes that hold back salt. Older thermal plants, which boil seawater and condense the vapour, use considerably more energy and are now mostly found where fuel is cheap.',
    'Although the energy needed for reverse osmosis has fallen substantially over recent decades, desalinated water is still generally more expensive than water from rivers or underground sources. Each plant also produces brine, a concentrated salt solution that must be disposed of, often by returning it to the sea, where it can harm marine life if it is not properly diluted. For many arid coastal regions, however, desalination is one of the few reliable sources of new water.',
  ], [
    ['Thermal desalination uses more energy than reverse osmosis.', 'T', 'Older thermal plants … use considerably more energy.', 'The comparison in the passage is with reverse osmosis, the method just described.'],
    ['Desalinated water is now generally cheaper than river water.', 'F', 'Desalinated water is still generally more expensive than water from rivers or underground sources.', 'The passage says the opposite.'],
    ['Most new desalination plants are powered by renewable energy.', 'C', 'The energy needed for reverse osmosis has fallen substantially over recent decades.', 'The passage discusses how much energy is used, not where it comes from.'],
    ['Reverse osmosis needs more energy today than it did a few decades ago.', 'F', 'The energy needed for reverse osmosis has fallen substantially over recent decades.', 'It needs less energy now, not more.'],
  ]),

  passage('v-trainee-scheme', 3, 'Engineering trainee scheme', [
    'Graduates who join the firm’s engineering trainee scheme spend two years rotating through four placements of six months each. At least one placement must be at an operational site, and at least one must be in a design or planning office. Trainees may state preferences for their placements, but final allocation is decided by the scheme manager according to business needs.',
    'At the end of each placement, the trainee’s supervisor completes a written assessment. Trainees who receive two unsatisfactory assessments may be asked to leave the scheme. On completing the scheme, trainees are offered a permanent role, subject to the availability of suitable vacancies. Trainees who already hold a master’s degree may, with approval, complete the scheme in eighteen months.',
  ], [
    ['Every trainee spends at least six months at an operational site.', 'T', 'Four placements of six months each. At least one placement must be at an operational site.', 'Each placement lasts six months, and at least one must be at an operational site.'],
    ['Trainees decide which placements they will do.', 'F', 'Trainees may state preferences … but final allocation is decided by the scheme manager.', 'Trainees can state preferences; the scheme manager decides.'],
    ['Most trainees state preferences for their placements.', 'C', 'Trainees may state preferences for their placements.', 'Trainees are allowed to state preferences, but the passage does not say how many do.'],
    ['A trainee who receives two unsatisfactory assessments will definitely have to leave.', 'F', 'Trainees who receive two unsatisfactory assessments may be asked to leave the scheme.', '"May be asked" means it is possible, not certain, so "definitely" contradicts the passage.'],
  ]),
];

export const verbalGroups: QuestionGroup[] = [...easy, ...normal, ...hard];
