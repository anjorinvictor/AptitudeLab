// Second batch of original verbal reasoning passages (8 per tier).

import type { QuestionGroup } from '../../types';
import { passage } from './passage';

const easy: QuestionGroup[] = [
  passage('v-bus-pass', 1, 'Student bus pass', [
    'Full-time students at the polytechnic can apply for a discounted bus pass. The pass costs ₦6,000 per month and allows unlimited travel on all routes run by the city bus company between 6 a.m. and 9 p.m. It is not valid on private minibuses.',
    'To apply, students must complete a form at the student affairs office and provide one passport photograph and a copy of their admission letter. Passes are usually ready within five working days. A lost pass can be replaced once per semester for a fee of ₦1,500.',
  ], [
    ['Part-time students can apply for the discounted bus pass.', 'C', 'Full-time students at the polytechnic can apply for a discounted bus pass.', 'The passage says full-time students can apply. It does not say whether part-time students can or cannot.'],
    ['The pass can be used on private minibuses.', 'F', 'It is not valid on private minibuses.', 'The passage rules this out directly.'],
    ['Applicants must provide a passport photograph.', 'T', 'Provide one passport photograph and a copy of their admission letter.', 'The passage lists a passport photograph as a requirement.'],
    ['A lost pass can be replaced for a fee.', 'T', 'A lost pass can be replaced once per semester for a fee of ₦1,500.', 'The passage states this directly.'],
  ]),

  passage('v-maize-storage', 1, 'Storing maize', [
    'After harvest, maize must be dried properly before it is stored. Grain that is stored while still damp can develop mould, some types of which produce toxins that are harmful to people and animals. Farmers often dry maize in the sun on clean mats or raised platforms, which keeps the grain away from soil and moisture.',
    'Once dried, maize can be kept in airtight bags, which stop insects from breathing and so reduce damage from weevils. Storage areas should be kept cool and dry, and bags should be raised off the floor.',
  ], [
    ['Maize stored while damp can develop mould.', 'T', 'Grain that is stored while still damp can develop mould.', 'The passage states this directly.'],
    ['Airtight bags reduce weevil damage by stopping insects from breathing.', 'T', 'Airtight bags, which stop insects from breathing and so reduce damage from weevils.', 'The passage gives exactly this explanation.'],
    ['Sun drying is the fastest way to dry maize.', 'C', 'Farmers often dry maize in the sun on clean mats or raised platforms.', 'The passage says sun drying is common, but it does not compare speeds with any other method.'],
    ['Bags of stored maize should be placed directly on the floor.', 'F', 'Bags should be raised off the floor.', 'The passage says the opposite.'],
  ]),

  passage('v-blood-drive', 1, 'Blood donation drive', [
    'The university health centre will hold a blood donation drive on Friday from 9 a.m. to 3 p.m. Donors must be aged between 18 and 60, weigh at least 50 kilograms and be in good health. Anyone who has had a tattoo in the last six months cannot donate on this occasion.',
    'Donors are advised to eat a meal and drink plenty of water before donating. The process takes about an hour in total, although the donation itself takes only around ten minutes. Each donor will receive a drink and a snack afterwards.',
  ], [
    ['A healthy 17-year-old can donate at the drive.', 'F', 'Donors must be aged between 18 and 60.', 'A 17-year-old is below the minimum age.'],
    ['The whole donation process takes about an hour.', 'T', 'The process takes about an hour in total.', 'The passage states this directly. Only the donation itself takes ten minutes.'],
    ['Donors are advised to eat before donating.', 'T', 'Donors are advised to eat a meal and drink plenty of water before donating.', 'The passage states this directly.'],
    ['This drive will collect more blood than the previous one.', 'C', 'The university health centre will hold a blood donation drive on Friday.', 'No previous drive is mentioned, and the passage gives no targets.'],
  ]),

  passage('v-solar-lamps', 1, 'Solar lamps in schools', [
    'A charity has supplied solar lamps to 40 rural primary schools. Each lamp is charged by a small solar panel during the day and can provide up to eight hours of light in the evening. Pupils may take the lamps home to do their homework, provided they return them to school the next morning.',
    'Teachers report that homework completion has improved since the lamps were introduced. The charity plans to extend the scheme to a further 60 schools next year if funding allows.',
  ], [
    ['Each lamp can give up to eight hours of light.', 'T', 'Can provide up to eight hours of light in the evening.', 'The passage states this directly.'],
    ['Pupils may keep the lamps at home permanently.', 'F', 'Provided they return them to school the next morning.', 'Lamps must come back the next morning.'],
    ['The scheme will reach 60 more schools next year.', 'C', 'The charity plans to extend the scheme to a further 60 schools next year if funding allows.', 'This is a plan that depends on funding. The passage cannot tell us whether it will happen.'],
    ['Teachers have noticed an improvement in homework completion.', 'T', 'Teachers report that homework completion has improved.', 'The passage states this directly.'],
  ]),

  passage('v-market-levy', 1, 'Market levy', [
    'The local council charges traders a daily levy of ₦200 to sell at the central market. Traders with permanent stalls pay a monthly fee instead, which covers rent and cleaning.',
    'The levy is collected each morning by council officers, who issue a printed receipt. Traders without a receipt may be asked to pay again. The council has said that money from the levy will be used to repair the market roof and improve drainage before the rainy season.',
  ], [
    ['Traders with permanent stalls pay the daily levy.', 'F', 'Traders with permanent stalls pay a monthly fee instead.', '"Instead" means they do not pay the daily levy.'],
    ['Officers give traders a receipt when they collect the levy.', 'T', 'Council officers, who issue a printed receipt.', 'The passage states this directly.'],
    ['The market roof will be repaired before the rainy season.', 'C', 'The council has said that money from the levy will be used to repair the market roof … before the rainy season.', 'The council has announced a plan. Whether the repair actually happens in time is not something the passage can confirm.'],
    ['The daily levy is ₦200.', 'T', 'A daily levy of ₦200.', 'The passage states this directly.'],
  ]),

  passage('v-sports-centre', 1, 'Campus sports centre', [
    'The campus sports centre is free for registered students, who must show their student card at reception. Staff members pay ₦3,000 per month. The swimming pool is open to students between 7 a.m. and 10 a.m. and between 4 p.m. and 7 p.m. Children under 12 are not allowed in the pool area.',
    'Lockers are available on a first-come, first-served basis, but users must bring their own padlocks. The centre will be closed for two weeks in August for maintenance.',
  ], [
    ['Students have to pay to use the sports centre.', 'F', 'The campus sports centre is free for registered students.', 'It is free for registered students.'],
    ['A student can swim at 5 p.m.', 'T', 'Between 4 p.m. and 7 p.m.', '5 p.m. falls inside the afternoon opening hours.'],
    ['There are enough lockers for every user.', 'C', 'Lockers are available on a first-come, first-served basis.', 'The passage does not give the number of lockers or users.'],
    ['The centre closes for a period in August.', 'T', 'The centre will be closed for two weeks in August for maintenance.', 'The passage states this directly.'],
  ]),

  passage('v-phone-guarantee', 1, 'Phone repair guarantee', [
    'A phone retailer offers free repairs on all phones it sells for twelve months from the date of purchase. The guarantee covers faults caused by manufacturing defects but does not cover damage from drops, water or unauthorised repairs. Customers must show their original receipt.',
    'Repairs normally take three to five working days, and a temporary phone can be borrowed during this time for a refundable deposit of ₦10,000. After the guarantee period ends, repairs are charged according to the cost of parts and labour.',
  ], [
    ['The guarantee covers a phone damaged by water.', 'F', 'Does not cover damage from drops, water or unauthorised repairs.', 'Water damage is specifically excluded.'],
    ['Customers need their original receipt to claim a free repair.', 'T', 'Customers must show their original receipt.', 'The passage states this directly.'],
    ['Most repairs are completed within three days.', 'C', 'Repairs normally take three to five working days.', 'The passage gives a range of three to five days, not how many repairs finish at the short end.'],
    ['A deposit is needed to borrow a temporary phone.', 'T', 'A temporary phone can be borrowed during this time for a refundable deposit of ₦10,000.', 'The passage states this directly.'],
  ]),

  passage('v-farm-coop', 1, 'Farmers’ cooperative', [
    'A farmers’ cooperative in the state has 120 members, most of whom grow cassava and yam. Members pay an annual subscription of ₦5,000. In return, they can buy fertiliser and seed at reduced prices and use the cooperative’s tractor for a small hourly fee.',
    'The cooperative also negotiates prices with buyers on behalf of its members, so individual farmers do not have to find buyers themselves. Members who do not pay their subscription by the end of March lose access to these services until they pay.',
  ], [
    ['The cooperative has more than 100 members.', 'T', 'A farmers’ cooperative in the state has 120 members.', '120 is more than 100.'],
    ['Members can use the tractor free of charge.', 'F', 'Use the cooperative’s tractor for a small hourly fee.', 'There is an hourly fee.'],
    ['The cooperative gets higher prices than members could get on their own.', 'C', 'The cooperative also negotiates prices with buyers on behalf of its members.', 'The passage says the cooperative negotiates, but not whether the prices are better.'],
    ['Members can buy fertiliser at reduced prices.', 'T', 'They can buy fertiliser and seed at reduced prices.', 'The passage states this directly.'],
  ]),
];

const normal: QuestionGroup[] = [
  passage('v-e-waste', 2, 'Electronic waste', [
    'Discarded phones, computers and other electronic devices, known as e-waste, are one of the fastest-growing waste streams in the world. E-waste contains valuable materials such as copper, gold and rare metals, but also hazardous substances including lead and mercury. In many countries, a large share of e-waste is processed informally, often by burning cables to recover copper, which releases toxic fumes.',
    'Formal recycling facilities can recover materials more safely and efficiently, but they require significant investment and a steady supply of collected devices. Some governments now require manufacturers to fund the collection and recycling of the products they sell, a policy known as extended producer responsibility.',
  ], [
    ['E-waste contains both valuable and hazardous materials.', 'T', 'E-waste contains valuable materials such as copper, gold and rare metals, but also hazardous substances.', 'The passage lists both kinds.'],
    ['Burning cables is a safe way to recover copper.', 'F', 'Burning cables to recover copper, which releases toxic fumes.', 'Releasing toxic fumes is not safe.'],
    ['Under extended producer responsibility, manufacturers pay for recycling their products.', 'T', 'Require manufacturers to fund the collection and recycling of the products they sell, a policy known as extended producer responsibility.', 'This is the definition the passage gives.'],
    ['Most of the world’s e-waste is processed informally.', 'C', 'In many countries, a large share of e-waste is processed informally.', '"A large share in many countries" is not the same as "most worldwide". The passage gives no global figure.'],
  ]),

  passage('v-ride-hailing', 2, 'Ride-hailing apps', [
    'Ride-hailing apps connect passengers with drivers who use their own cars. The app sets the fare for each trip, taking into account distance, time and demand; during busy periods, fares can rise sharply under a system known as surge pricing. Drivers keep the fare minus a commission, which typically ranges from 15 to 25 per cent.',
    'Because drivers are usually classed as independent contractors rather than employees, they do not normally receive paid leave or pensions. In several countries, drivers have challenged this classification in the courts, with mixed results. Passengers rate drivers after each trip, and drivers whose average rating falls below a set level may be removed from the platform.',
  ], [
    ['Drivers set their own fares.', 'F', 'The app sets the fare for each trip.', 'The app sets the fare, not the driver.'],
    ['Fares can be higher during busy periods.', 'T', 'During busy periods, fares can rise sharply under a system known as surge pricing.', 'The passage states this directly.'],
    ['Courts have always ruled that drivers are employees.', 'F', 'Drivers have challenged this classification in the courts, with mixed results.', '"Mixed results" means drivers did not always win.'],
    ['Most passengers prefer ride-hailing apps to taxis.', 'C', 'Ride-hailing apps connect passengers with drivers who use their own cars.', 'The passage never compares apps with taxis or describes passengers’ preferences.'],
  ]),

  passage('v-microplastics', 2, 'Microplastics', [
    'Microplastics are plastic particles smaller than five millimetres. Some are manufactured at that size, such as the beads once common in cosmetics, while others form when larger plastic items break down under sunlight and wave action. Microplastics have been found in oceans, rivers, soil, drinking water and the air.',
    'Laboratory studies show that some marine animals that swallow microplastics eat less and grow more slowly. The effects on human health are not yet well understood, and researchers stress that more studies are needed. Several countries have banned microbeads in cosmetics, but these account for only a small proportion of microplastic pollution.',
  ], [
    ['Microplastics have been found in drinking water.', 'T', 'Microplastics have been found in oceans, rivers, soil, drinking water and the air.', 'Drinking water is on the list.'],
    ['Banning cosmetic microbeads will remove most microplastic pollution.', 'F', 'These account for only a small proportion of microplastic pollution.', 'Microbeads are only a small part of the problem.'],
    ['Microplastics in soil reduce crop yields.', 'C', 'Microplastics have been found in … soil.', 'The passage says microplastics are found in soil but says nothing about crops.'],
    ['All microplastics form from larger plastic items breaking down.', 'F', 'Some are manufactured at that size.', 'Some are made small to begin with, so "all" is contradicted.'],
  ]),

  passage('v-complaints', 2, 'Complaints procedure', [
    'A telecoms company handles customer complaints in three stages. At the first stage, the customer contacts the support team, which aims to resolve the problem within five working days. If the customer is not satisfied, the complaint is passed to a senior complaints officer, who must issue a written response within fifteen working days.',
    'If the matter is still unresolved after eight weeks, or if the company issues a final response that the customer does not accept, the customer may refer the complaint to the industry regulator free of charge. The regulator can require the company to apologise, correct the problem or pay compensation.',
  ], [
    ['Customers must pay a fee to take a complaint to the regulator.', 'F', 'The customer may refer the complaint to the industry regulator free of charge.', 'It is free.'],
    ['The senior complaints officer must respond in writing.', 'T', 'Who must issue a written response within fifteen working days.', 'The passage states this directly.'],
    ['The support team resolves most complaints within five working days.', 'C', 'Which aims to resolve the problem within five working days.', 'An aim is not a result. The passage does not say how often the target is met.'],
    ['A customer who rejects the company’s final response can go to the regulator before eight weeks have passed.', 'T', 'If the matter is still unresolved after eight weeks, or if the company issues a final response that the customer does not accept…', 'Either condition is enough. Rejecting a final response allows referral even before eight weeks.'],
  ]),

  passage('v-ferries', 2, 'City ferries', [
    'A large coastal city is built around a lagoon and creeks, and planners have long argued that water transport could ease pressure on its congested roads. Ferries can carry passengers between waterside districts without the delays caused by road traffic. However, ridership has historically been low. Commuters cite concerns about safety, limited routes and the time taken to reach jetties from homes and offices.',
    'Recent investment has added new jetties and boats, and operators now require all passengers to wear life jackets. Supporters argue that combining ferry tickets with bus services would encourage more people to use the boats.',
  ], [
    ['Ferry journeys between waterside districts avoid road traffic delays.', 'T', 'Ferries can carry passengers between waterside districts without the delays caused by road traffic.', 'The passage states this directly.'],
    ['Ferry ridership in the city has historically been high.', 'F', 'However, ridership has historically been low.', 'The passage says the opposite.'],
    ['Ferry passengers must wear life jackets.', 'T', 'Operators now require all passengers to wear life jackets.', 'The passage states this directly.'],
    ['Combined ferry and bus tickets would double ferry ridership.', 'C', 'Supporters argue that combining ferry tickets with bus services would encourage more people to use the boats.', 'Supporters expect more riders, but the passage gives no figures and no evidence of the effect.'],
  ]),

  passage('v-mentoring', 2, 'Mentoring programme', [
    'A bank has launched a mentoring programme for staff in their first two years of employment. Each participant is matched with a mentor from a different department, so that they gain a wider view of the organisation. Pairs are expected to meet at least once a month for a year, and meetings may take place in person or online. Mentors receive half a day of training before the programme begins.',
    'Participation is voluntary for new staff, but managers are encouraged to recommend it. At the end of the year, participants and mentors complete a short survey, and the results will be used to decide whether to continue the programme.',
  ], [
    ['Participants are mentored by someone from their own department.', 'F', 'Each participant is matched with a mentor from a different department.', 'Mentors come from a different department.'],
    ['Mentoring meetings may be held online.', 'T', 'Meetings may take place in person or online.', 'The passage states this directly.'],
    ['All new staff are required to join the programme.', 'F', 'Participation is voluntary for new staff.', 'Voluntary means not required.'],
    ['The programme will continue next year.', 'C', 'The results will be used to decide whether to continue the programme.', 'That decision has not been made yet.'],
  ]),

  passage('v-drip-irrigation', 2, 'Drip irrigation', [
    'Drip irrigation delivers water directly to the roots of plants through a network of pipes and small emitters. Compared with flooding fields or using sprinklers, it can greatly reduce the amount of water lost to evaporation and run-off. It also allows fertiliser to be added to the water and delivered in precise amounts.',
    'The main barrier for smallholder farmers is the upfront cost of the equipment, although low-cost kits designed for small plots are now available. Drip systems also need regular maintenance, because emitters can become blocked by sediment or mineral deposits, particularly where the water supply is not filtered.',
  ], [
    ['Drip irrigation can lose less water to evaporation than sprinklers.', 'T', 'Compared with flooding fields or using sprinklers, it can greatly reduce the amount of water lost to evaporation.', 'The passage makes this comparison directly.'],
    ['Drip irrigation systems need no maintenance.', 'F', 'Drip systems also need regular maintenance.', 'The passage says the opposite.'],
    ['Fertiliser can be delivered through a drip system.', 'T', 'It also allows fertiliser to be added to the water.', 'The passage states this directly.'],
    ['Low-cost drip kits are widely used by smallholder farmers.', 'C', 'Low-cost kits designed for small plots are now available.', 'Being available is not the same as being widely used. The passage gives no figures.'],
  ]),

  passage('v-just-in-time', 2, 'Just-in-time supply chains', [
    'Many manufacturers once kept large stocks of parts in warehouses in case of shortages. Over recent decades, a large number have adopted "just-in-time" production, in which parts arrive shortly before they are needed. This reduces storage costs and the money tied up in unused stock.',
    'The weakness of the approach is that a delay at any point in the supply chain, such as a port closure or a shortage of a single component, can halt production. Following several major disruptions, some firms have begun to hold larger safety stocks of critical parts or to buy from suppliers in more than one country, accepting higher costs in return for greater resilience.',
  ], [
    ['Just-in-time production reduces storage costs.', 'T', 'This reduces storage costs and the money tied up in unused stock.', 'The passage states this directly.'],
    ['Under just-in-time production, parts arrive long before they are needed.', 'F', 'Parts arrive shortly before they are needed.', 'They arrive shortly before, not long before.'],
    ['Firms that hold larger safety stocks have become more profitable.', 'C', 'Some firms have begun to hold larger safety stocks … accepting higher costs in return for greater resilience.', 'The passage mentions higher costs and resilience but nothing about profits.'],
    ['Buying from suppliers in several countries can raise a firm’s costs.', 'T', 'Buy from suppliers in more than one country, accepting higher costs.', 'The passage says firms accept higher costs to do this.'],
  ]),
];

const hard: QuestionGroup[] = [
  passage('v-minimum-wage', 3, 'The minimum wage debate', [
    'Economists have long debated the effects of raising a minimum wage. Traditional models predict that if the wage is set above the level a free market would produce, employers will hire fewer workers, so some low-paid people lose their jobs. Several empirical studies, however, have found little or no fall in employment following moderate increases, possibly because higher pay reduces staff turnover and the costs of recruiting and training replacements.',
    'Most economists agree that the effects depend on the size of the increase relative to average local wages: a rise that is modest in a high-wage city could be large in a low-wage rural area. Where minimum wages are poorly enforced, the impact on both pay and employment may be small.',
  ], [
    ['Every study has found that minimum wage rises cause job losses.', 'F', 'Several empirical studies, however, have found little or no fall in employment following moderate increases.', 'Some studies found little or no fall, so "every study" is contradicted.'],
    ['The same minimum wage rise could have different effects in different areas.', 'T', 'A rise that is modest in a high-wage city could be large in a low-wage rural area.', 'The passage gives exactly this example.'],
    ['Traditional models predict job losses when the minimum wage is set above the market level.', 'T', 'Traditional models predict that if the wage is set above the level a free market would produce, employers will hire fewer workers.', 'The passage states this directly.'],
    ['Most economists support raising the minimum wage.', 'C', 'Most economists agree that the effects depend on the size of the increase.', 'Economists agree about what the effects depend on, not about whether to raise the wage.'],
  ]),

  passage('v-cold-chain', 3, 'The vaccine cold chain', [
    'Many vaccines must be kept between 2 and 8 degrees Celsius from the moment they are manufactured until they are given to a patient, a system known as the cold chain. If they become too warm, some vaccines lose their effectiveness; others are damaged by freezing. Damage is not always visible, so health workers rely on indicators attached to vials, which change colour after cumulative heat exposure.',
    'Maintaining the cold chain is particularly difficult in areas with unreliable electricity. Solar-powered refrigerators, which store energy as ice rather than in batteries, have been introduced in many such areas. Some newer vaccines can tolerate higher temperatures for limited periods, which may allow them to be delivered to remote communities more easily.',
  ], [
    ['Every vaccine must be kept between 2 and 8 degrees Celsius at all times.', 'F', 'Some newer vaccines can tolerate higher temperatures for limited periods.', 'Some vaccines can go above that range for a while, so "every vaccine at all times" is contradicted.'],
    ['Freezing can damage some vaccines.', 'T', 'Others are damaged by freezing.', 'The passage states this directly.'],
    ['Damaged vaccines can always be identified by looking at them.', 'F', 'Damage is not always visible.', 'The passage says the opposite, which is why indicators are used.'],
    ['Solar refrigerators that store energy as ice are more reliable than battery-based ones.', 'C', 'Solar-powered refrigerators, which store energy as ice rather than in batteries…', 'The passage describes how they work but does not compare their reliability.'],
  ]),

  passage('v-open-plan', 3, 'Open-plan offices', [
    'Open-plan offices, in which most employees work in a shared space without walls, became popular partly because they reduce the floor area needed per worker. Advocates also claimed they would encourage collaboration. However, one widely cited study of two companies found that after moving to open-plan layouts, face-to-face interaction between employees fell by around two-thirds, while email and messaging increased.',
    'The researchers suggested that employees, lacking privacy, used headphones and other signals to avoid interruptions. Critics of open-plan design note that noise and distraction can reduce concentration on complex tasks. Many organisations now provide a mix of open areas, quiet rooms and meeting spaces.',
  ], [
    ['Open-plan offices reduce the floor area needed per employee.', 'T', 'They reduce the floor area needed per worker.', 'The passage states this directly.'],
    ['The study found that face-to-face interaction rose after the move to open-plan offices.', 'F', 'Face-to-face interaction between employees fell by around two-thirds.', 'It fell, not rose.'],
    ['Open-plan offices reduce productivity in every organisation.', 'C', 'Noise and distraction can reduce concentration on complex tasks.', 'Reduced concentration on some tasks is not the same as lower productivity everywhere. The passage does not measure productivity.'],
    ['In the study, employees used email more after the move.', 'T', 'While email and messaging increased.', 'The passage states this directly.'],
  ]),

  passage('v-pension', 3, 'Company pension scheme', [
    'Under a company pension scheme, employees contribute 8 per cent of their basic salary each month and the employer contributes a further 10 per cent. Contributions are paid into a retirement savings account managed by a licensed pension fund administrator chosen by the employee. Employees may change administrator once a year. Overtime and bonuses are not included in basic salary for this purpose.',
    'Employees may make additional voluntary contributions, which are deducted from salary before tax. Funds cannot normally be withdrawn before the age of 50, except where an employee has been out of work for at least four months, in which case up to 25 per cent of the balance may be withdrawn.',
  ], [
    ['The employer contributes more each month than the employee.', 'T', 'Employees contribute 8 per cent of their basic salary each month and the employer contributes a further 10 per cent.', 'Both are percentages of the same basic salary, and 10% is more than 8%.'],
    ['Pension contributions are calculated on salary including overtime.', 'F', 'Overtime and bonuses are not included in basic salary for this purpose.', 'Contributions are based on basic salary, which excludes overtime.'],
    ['An employee out of work for six months may withdraw their whole balance.', 'F', 'Up to 25 per cent of the balance may be withdrawn.', 'The limit is 25%, not the whole balance.'],
    ['Most employees make additional voluntary contributions.', 'C', 'Employees may make additional voluntary contributions.', 'The passage says employees may, not how many do.'],
  ]),

  passage('v-coral', 3, 'Coral bleaching', [
    'Corals are animals that live in partnership with microscopic algae, which live inside their tissues and provide much of their food through photosynthesis. When the water becomes too warm for an extended period, the corals expel the algae and turn white, a process known as bleaching. Bleached corals are not dead, and they can recover if temperatures return to normal quickly enough. If the stress continues, however, they are likely to starve.',
    'Reefs that are also affected by pollution or overfishing tend to recover more slowly. Some coral species are more tolerant of heat than others, and scientists are studying whether heat-tolerant corals could be bred to help restore damaged reefs.',
  ], [
    ['A bleached coral is a dead coral.', 'F', 'Bleached corals are not dead.', 'The passage says the opposite.'],
    ['Corals get much of their food from algae living in their tissues.', 'T', 'Algae, which live inside their tissues and provide much of their food through photosynthesis.', 'The passage states this directly.'],
    ['Heat-tolerant corals have already been bred to restore reefs.', 'C', 'Scientists are studying whether heat-tolerant corals could be bred to help restore damaged reefs.', 'This is still being studied. The passage does not say it has been done.'],
    ['Pollution can slow a reef’s recovery from bleaching.', 'T', 'Reefs that are also affected by pollution or overfishing tend to recover more slowly.', 'The passage states this directly.'],
  ]),

  passage('v-procurement', 3, 'Procurement rules', [
    'A public agency’s procurement rules state that any purchase above ₦5 million must be advertised through open competitive tender. Purchases between ₦1 million and ₦5 million require at least three written quotations, and purchases below ₦1 million may be made directly by a department head. Contracts must not be split into smaller parts in order to avoid these thresholds.',
    'Any member of staff with a personal or financial interest in a supplier must declare it and take no part in the decision. Exceptions to the tendering rule are permitted only in genuine emergencies, and each exception must be approved in writing by the accounting officer and reported to the agency’s board.',
  ], [
    ['A department head may make a ₦3 million purchase without any quotations.', 'F', 'Purchases between ₦1 million and ₦5 million require at least three written quotations.', '₦3 million is in that band, so three quotations are needed.'],
    ['In a genuine emergency, a purchase over ₦5 million may be made without open tender if approved in writing.', 'T', 'Exceptions to the tendering rule are permitted only in genuine emergencies, and each exception must be approved in writing by the accounting officer.', 'Genuine emergencies with written approval are exactly when exceptions are allowed.'],
    ['The board has approved exceptions to the tendering rule in the past.', 'C', 'Each exception must be … reported to the agency’s board.', 'The board is told about exceptions; the passage does not say any have happened, or that the board approves them.'],
    ['A staff member who owns shares in a bidding supplier should declare it.', 'T', 'Any member of staff with a personal or financial interest in a supplier must declare it.', 'Owning shares is a financial interest.'],
  ]),

  passage('v-home-language', 3, 'Learning to read in the home language', [
    'In many multilingual countries, children begin school in a language they do not speak at home. Research suggests that pupils taught to read first in their home language tend to learn to read more quickly, and that these skills transfer when they later learn to read in a second language.',
    'Mother-tongue programmes face practical obstacles, however: teachers must be trained to teach in each language, and textbooks may not exist in languages with few speakers. In classrooms where pupils speak several different home languages, choosing a single language of instruction is difficult. Some parents also prefer early instruction in an international language, believing it will improve their children’s job prospects.',
  ], [
    ['Reading skills learned in a home language can transfer to a second language.', 'T', 'These skills transfer when they later learn to read in a second language.', 'The passage reports this research finding.'],
    ['Textbooks are available in every home language.', 'F', 'Textbooks may not exist in languages with few speakers.', 'Some languages may have no textbooks.'],
    ['Early instruction in an international language improves children’s job prospects.', 'C', 'Some parents also prefer early instruction in an international language, believing it will improve their children’s job prospects.', 'This is what some parents believe. The passage gives no evidence either way.'],
    ['Research suggests children taught first in their home language learn to read more slowly.', 'F', 'Pupils taught to read first in their home language tend to learn to read more quickly.', 'The research suggests the opposite.'],
  ]),

  passage('v-electric-buses', 3, 'Electric buses', [
    'Several cities are replacing diesel buses with battery-electric models. Electric buses produce no exhaust emissions on the street, which improves local air quality, and they are cheaper to fuel and maintain because they have fewer moving parts. However, they cost considerably more to buy, and their batteries may need replacing during the vehicle’s life.',
    'Their overall effect on greenhouse gas emissions depends on how the electricity used to charge them is generated: where the grid relies heavily on coal, the benefit is much smaller. Operators must also install charging infrastructure and plan timetables around charging times, since the range of some models is shorter than that of a diesel bus.',
  ], [
    ['Electric buses produce no exhaust emissions on the street.', 'T', 'Electric buses produce no exhaust emissions on the street.', 'The passage states this directly.'],
    ['Electric buses are cheaper to buy than diesel buses.', 'F', 'However, they cost considerably more to buy.', 'They are cheaper to run, not to buy.'],
    ['Electric buses cut greenhouse gas emissions by the same amount wherever they are used.', 'F', 'Where the grid relies heavily on coal, the benefit is much smaller.', 'The benefit varies with how the electricity is generated.'],
    ['Most cities plan to replace all their diesel buses.', 'C', 'Several cities are replacing diesel buses with battery-electric models.', '"Several cities" says nothing about most cities or about replacing all buses.'],
  ]),
];

export const moreVerbalGroups: QuestionGroup[] = [...easy, ...normal, ...hard];
