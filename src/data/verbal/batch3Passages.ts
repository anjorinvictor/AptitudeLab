// Third batch of original verbal reasoning passages (12 per tier).

import type { QuestionGroup } from '../../types';
import { passage } from './passage';

const easy: QuestionGroup[] = [
  passage('v-hostel-visitors', 1, 'Hostel visiting hours', [
    'Visitors to the university hostels must sign in at the porters’ lodge and show a valid form of identification. Visiting hours are from 10 a.m. to 7 p.m. on weekdays and from 10 a.m. to 9 p.m. at weekends. Visitors may not stay overnight under any circumstances.',
    'Residents are responsible for the behaviour of their guests. A resident whose visitor breaks hostel rules may receive a written warning, and repeated warnings can lead to loss of the hostel place.',
  ], [
    ['Visitors may stay later on Saturdays than on Tuesdays.', 'T', 'Visiting hours are from 10 a.m. to 7 p.m. on weekdays and from 10 a.m. to 9 p.m. at weekends.', 'Weekend visiting ends at 9 p.m., two hours later than on weekdays.'],
    ['A visitor may stay overnight with the permission of the porter.', 'F', 'Visitors may not stay overnight under any circumstances.', '"Under any circumstances" rules out any exception, including a porter’s permission.'],
    ['Most residents receive at least one written warning each year.', 'C', 'A resident whose visitor breaks hostel rules may receive a written warning.', 'The passage says warnings can be given, but it gives no figures on how often they are.'],
    ['Visitors must show identification when signing in.', 'T', 'Visitors to the university hostels must sign in at the porters’ lodge and show a valid form of identification.', 'The passage states this directly.'],
  ]),

  passage('v-campus-wifi', 1, 'Campus wireless network', [
    'All registered students can connect to the campus wireless network using their student number and portal password. Each student has a data allowance of 20 gigabytes per month, which resets on the first day of every month. Unused data cannot be carried over to the next month.',
    'The network is available in lecture halls, libraries and hostels. Streaming services are blocked between 8 a.m. and 4 p.m. on weekdays to keep the network fast for academic use.',
  ], [
    ['Students can carry unused data over to the following month.', 'F', 'Unused data cannot be carried over to the next month.', 'The passage says the opposite.'],
    ['Streaming services can be used on a Sunday afternoon.', 'T', 'Streaming services are blocked between 8 a.m. and 4 p.m. on weekdays.', 'The block applies only on weekdays, so streaming is not blocked on a Sunday.'],
    ['The network is available in the staff canteen.', 'C', 'The network is available in lecture halls, libraries and hostels.', 'The canteen is not mentioned, so the passage does not say whether the network reaches it.'],
    ['Students log in with their student number.', 'T', 'Using their student number and portal password.', 'The passage states this directly.'],
  ]),

  passage('v-food-vendors', 1, 'Licensed food vendors', [
    'Anyone who wants to sell cooked food on the university campus must hold a vendor licence from the works department. A licence costs ₦25,000 a year and is only issued after the vendor’s stall has passed a hygiene inspection. Inspections are carried out every three months.',
    'Vendors found selling without a licence will have their goods removed. Licensed vendors must display their licence where customers can see it.',
  ], [
    ['A vendor licence is issued before the hygiene inspection.', 'F', 'Is only issued after the vendor’s stall has passed a hygiene inspection.', 'The licence comes after the inspection, not before it.'],
    ['Licensed stalls are inspected four times a year.', 'T', 'Inspections are carried out every three months.', 'Every three months means four inspections in a twelve-month year.'],
    ['Most food vendors on campus sell rice dishes.', 'C', 'Anyone who wants to sell cooked food on the university campus must hold a vendor licence.', 'The passage says nothing about which dishes vendors sell.'],
    ['Licensed vendors must display their licence.', 'T', 'Licensed vendors must display their licence where customers can see it.', 'The passage states this directly.'],
  ]),

  passage('v-exam-timetable', 1, 'Change to the exam timetable', [
    'Because of the public holiday announced for Monday 14 June, all examinations scheduled for that day have been moved to Saturday 19 June. The times and venues of the moved papers remain the same. No other examinations are affected by the change.',
    'Students who have a clash because of the new date must report it to their faculty officer by Wednesday 16 June. Clashes reported after this date may not be resolved before the examinations take place.',
  ], [
    ['The moved examinations will be held in different venues.', 'F', 'The times and venues of the moved papers remain the same.', 'The venues stay the same.'],
    ['Examinations on Tuesday 15 June are unaffected.', 'T', 'No other examinations are affected by the change.', 'Only Monday’s papers were moved, so Tuesday’s are unchanged.'],
    ['Clashes must be reported to the faculty officer.', 'T', 'Must report it to their faculty officer by Wednesday 16 June.', 'The passage states this directly.'],
    ['Some students have already reported clashes.', 'C', 'Students who have a clash because of the new date must report it.', 'The passage does not say whether anyone has reported a clash yet.'],
  ]),

  passage('v-lost-property', 1, 'Lost property office', [
    'Items found on the company’s premises should be handed in to the lost property office at main reception. The office keeps items for 30 days. After that, clothing is given to charity and other items are sold at the annual staff auction, with the money going to the staff welfare fund.',
    'Items such as wallets, phones and identity cards are logged on the day they are handed in. To collect an item, the owner must describe it accurately and sign the collection book.',
  ], [
    ['Unclaimed clothing is sold at the staff auction.', 'F', 'Clothing is given to charity and other items are sold at the annual staff auction.', 'Clothing goes to charity; it is other items that are auctioned.'],
    ['Lost identity cards are logged on the day they are handed in.', 'T', 'Items such as wallets, phones and identity cards are logged on the day they are handed in.', 'The passage states this directly.'],
    ['The staff auction raised more money this year than last year.', 'C', 'Other items are sold at the annual staff auction, with the money going to the staff welfare fund.', 'The passage gives no amounts for any year.'],
    ['Owners must sign to collect a lost item.', 'T', 'The owner must describe it accurately and sign the collection book.', 'The passage states this directly.'],
  ]),

  passage('v-internship-stipend', 1, 'Internship stipend', [
    'Students on the summer internship programme receive a monthly stipend of ₦80,000. The stipend is paid into the student’s own bank account on the last working day of each month. Interns who live more than 20 kilometres from the office also receive a transport allowance of ₦15,000 a month.',
    'Interns must complete a timesheet each week. Stipends are not paid for any week without a signed timesheet.',
  ], [
    ['An intern living 25 kilometres from the office receives ₦95,000 a month in total.', 'T', 'Receive a monthly stipend of ₦80,000 … more than 20 kilometres from the office also receive a transport allowance of ₦15,000 a month.', '₦80,000 plus ₦15,000 is ₦95,000, and 25 kilometres is more than 20.'],
    ['The stipend is paid on the first working day of each month.', 'F', 'Paid into the student’s own bank account on the last working day of each month.', 'Payment is on the last working day, not the first.'],
    ['Interns are paid for weeks without a signed timesheet.', 'F', 'Stipends are not paid for any week without a signed timesheet.', 'The passage says the opposite.'],
    ['Most interns live within 20 kilometres of the office.', 'C', 'Interns who live more than 20 kilometres from the office also receive a transport allowance.', 'The passage does not say how many interns live near or far from the office.'],
  ]),

  passage('v-borehole', 1, 'Community borehole', [
    'The community borehole was drilled in 2021 and supplies water to about 600 households. A committee of five residents manages the borehole. Each household pays ₦500 a month, which covers fuel for the pump and routine repairs.',
    'The pump runs from 6 a.m. to 10 a.m. and from 4 p.m. to 7 p.m. each day. Outside these hours the borehole is locked. Major repairs are paid for by a special levy agreed at a community meeting.',
  ], [
    ['The pump runs for seven hours a day.', 'T', 'The pump runs from 6 a.m. to 10 a.m. and from 4 p.m. to 7 p.m. each day.', 'Four hours in the morning plus three in the afternoon make seven hours.'],
    ['Monthly payments cover the cost of major repairs.', 'F', 'Major repairs are paid for by a special levy agreed at a community meeting.', 'Monthly payments cover routine repairs only; major repairs need a separate levy.'],
    ['The borehole committee is elected every year.', 'C', 'A committee of five residents manages the borehole.', 'The passage does not say how or how often the committee is chosen.'],
    ['The borehole is locked at midday.', 'T', 'Outside these hours the borehole is locked.', 'Midday falls outside both pumping periods.'],
  ]),

  passage('v-tree-planting', 1, 'Tree planting day', [
    'The environmental club will hold a tree planting day on Saturday. Volunteers will plant 300 seedlings along the new access road. Seedlings, gloves and tools will be provided, but volunteers should bring their own water bottles.',
    'Volunteers should register online by Thursday so that the club can arrange transport from the main gate. Anyone who does not register can still take part but will need to make their own way to the site.',
  ], [
    ['Volunteers need to bring their own gloves.', 'F', 'Seedlings, gloves and tools will be provided.', 'Gloves are provided by the club.'],
    ['Unregistered volunteers cannot take part.', 'F', 'Anyone who does not register can still take part but will need to make their own way to the site.', 'They can take part; they just do not get transport.'],
    ['All 300 seedlings are mango trees.', 'C', 'Volunteers will plant 300 seedlings along the new access road.', 'The type of tree is not given.'],
    ['Transport from the main gate is arranged for registered volunteers.', 'T', 'Register online by Thursday so that the club can arrange transport from the main gate.', 'Registration is what allows the club to arrange transport.'],
  ]),

  passage('v-driving-school', 1, 'Driving lessons', [
    'A driving school offers a course of 20 lessons for ₦120,000. Each lesson lasts one hour. Learners who pay for the full course at the start receive a 10% discount. Lessons cancelled with less than 24 hours’ notice are charged in full.',
    'At the end of the course, the school books a driving test for the learner. The test fee is not included in the course price.',
  ], [
    ['The full course costs ₦108,000 when paid for at the start.', 'T', 'Learners who pay for the full course at the start receive a 10% discount.', '10% of ₦120,000 is ₦12,000, so the price is ₦108,000.'],
    ['The test fee is included in the course price.', 'F', 'The test fee is not included in the course price.', 'The passage says the opposite.'],
    ['A lesson cancelled two days in advance is charged in full.', 'F', 'Lessons cancelled with less than 24 hours’ notice are charged in full.', 'Two days is more than 24 hours’ notice, so the full charge does not apply.'],
    ['Most learners pass their test at the first attempt.', 'C', 'At the end of the course, the school books a driving test for the learner.', 'No pass rates are given.'],
  ]),

  passage('v-gas-safety', 1, 'Cooking gas safety', [
    'Liquefied petroleum gas (LPG) cylinders should always be kept upright and in a well-ventilated place, away from direct sunlight. Users should check hoses and regulators regularly for cracks or leaks. A simple test is to brush soapy water over the joints: bubbles show that gas is escaping.',
    'If a leak is suspected, users should turn off the cylinder valve, open doors and windows, and avoid switching on lights or other electrical appliances.',
  ], [
    ['Gas cylinders may be stored lying on their side.', 'F', 'Cylinders should always be kept upright.', 'The passage says they should always be upright.'],
    ['Bubbles in soapy water show that gas is leaking.', 'T', 'Bubbles show that gas is escaping.', 'The passage states this directly.'],
    ['Users should switch on lights to find a suspected leak.', 'F', 'Avoid switching on lights or other electrical appliances.', 'The passage says the opposite.'],
    ['Most cooking gas leaks happen at the regulator.', 'C', 'Users should check hoses and regulators regularly for cracks or leaks.', 'The passage does not say where leaks are most common.'],
  ]),

  passage('v-printing-service', 1, 'Departmental printing', [
    'Final-year students may print their project reports at the departmental print room. Each student can print up to 150 pages free of charge. Further pages cost ₦20 each, payable at the bursary before printing.',
    'Binding is not offered at the print room. Reports must be submitted to the print room at least two days before they are needed.',
  ], [
    ['A student who prints 200 pages pays ₦1,000.', 'T', 'Each student can print up to 150 pages free of charge. Further pages cost ₦20 each.', 'The 50 pages over the limit cost 50 × ₦20 = ₦1,000.'],
    ['The print room will bind reports for a fee.', 'F', 'Binding is not offered at the print room.', 'No binding is offered at all.'],
    ['First-year students can print free of charge at the print room.', 'C', 'Final-year students may print their project reports at the departmental print room.', 'The passage only covers final-year students. It does not say what other students may do.'],
    ['Payment for extra pages is made after printing.', 'F', 'Payable at the bursary before printing.', 'Payment is made before printing.'],
  ]),

  passage('v-weekend-market', 1, 'Weekend farmers’ market', [
    'A farmers’ market is held in the town square every Saturday from 7 a.m. to 1 p.m. Only farmers who grow or produce what they sell are allowed a stall, so traders who buy goods to resell are not permitted. Stall fees are ₦2,000 per day.',
    'The market committee says the rule helps customers buy directly from producers and keeps prices fair. Sellers must bring their own tables and shade.',
  ], [
    ['A trader who buys tomatoes to resell can rent a stall.', 'F', 'Traders who buy goods to resell are not permitted.', 'Resellers are excluded.'],
    ['The market is open for six hours on Saturdays.', 'T', 'Every Saturday from 7 a.m. to 1 p.m.', '7 a.m. to 1 p.m. is six hours.'],
    ['Prices at the market are lower than in nearby shops.', 'C', 'The rule helps customers buy directly from producers and keeps prices fair.', '"Fair" prices are not the same as lower prices, and no comparison with shops is made.'],
    ['Stall holders must provide their own tables.', 'T', 'Sellers must bring their own tables and shade.', 'The passage states this directly.'],
  ]),
];

const normal: QuestionGroup[] = [
  passage('v-palm-oil', 2, 'Small-scale palm oil processing', [
    'In many palm oil producing areas, most fruit is still processed by hand or with small machines. Traditional methods typically extract a lower share of the oil in the fruit than industrial mills do, and the oil often has higher levels of free fatty acids, which lowers its quality and price.',
    'Small motorised presses can raise extraction rates considerably, but they require capital that many processors lack. Cooperatives that share equipment have helped some processors, although disagreements over maintenance costs have caused several groups to break up.',
  ], [
    ['Industrial mills generally extract a higher share of oil than traditional methods.', 'T', 'Traditional methods typically extract a lower share of the oil in the fruit than industrial mills do.', 'This is the same comparison stated the other way round.'],
    ['Oil with higher levels of free fatty acids sells for a higher price.', 'F', 'Higher levels of free fatty acids, which lowers its quality and price.', 'The passage says it lowers the price.'],
    ['Every cooperative that shares equipment eventually breaks up.', 'F', 'Cooperatives that share equipment have helped some processors, although disagreements over maintenance costs have caused several groups to break up.', '"Several" groups broke up, not all of them; some have helped processors.'],
    ['Most processors who buy motorised presses repay their loans on time.', 'C', 'They require capital that many processors lack.', 'Loans and repayment are not discussed.'],
  ]),

  passage('v-rail-freight', 2, 'Moving freight by rail', [
    'Moving bulk goods such as cement, grain and fuel by rail can be cheaper per tonne than moving them by road over long distances, and it reduces wear on highways. However, rail is less flexible: goods usually still need a lorry for the first and last part of the journey, which adds handling costs and time.',
    'For journeys of under about 300 kilometres, these extra handling costs often cancel out rail’s advantage. As a result, rail tends to be most competitive for heavy goods carried over long distances between fixed points such as ports and factories.',
  ], [
    ['Rail is always cheaper than road for moving cement.', 'F', 'Can be cheaper per tonne than moving them by road over long distances … For journeys of under about 300 kilometres, these extra handling costs often cancel out rail’s advantage.', 'Rail’s advantage depends on distance, so it is not always cheaper.'],
    ['Moving goods by rail reduces wear on highways.', 'T', 'It reduces wear on highways.', 'The passage states this directly.'],
    ['Rail is most competitive for heavy goods carried long distances between fixed points.', 'T', 'Rail tends to be most competitive for heavy goods carried over long distances between fixed points.', 'The passage states this directly.'],
    ['Rail freight produces less pollution per tonne than road freight.', 'C', 'Moving bulk goods … by rail can be cheaper per tonne.', 'The passage discusses cost and road wear, not pollution.'],
  ]),

  passage('v-telemedicine', 2, 'Telemedicine', [
    'Telemedicine allows patients to consult health workers by phone or video. It can save rural patients long journeys and can be useful for follow-up appointments and for managing long-term conditions such as diabetes. However, it cannot replace physical examinations, and diagnosis without one can be less reliable.',
    'Uptake depends heavily on network coverage and on patients’ familiarity with smartphones. A pilot scheme in one state found that older patients were more likely to use voice calls than video consultations.',
  ], [
    ['Telemedicine can completely replace physical examinations.', 'F', 'It cannot replace physical examinations.', 'The passage says the opposite.'],
    ['Telemedicine can be useful for managing diabetes.', 'T', 'Useful for follow-up appointments and for managing long-term conditions such as diabetes.', 'The passage gives diabetes as an example.'],
    ['Older patients in the pilot preferred video consultations to voice calls.', 'F', 'Older patients were more likely to use voice calls than video consultations.', 'The finding was the reverse.'],
    ['The pilot scheme will be extended to every state.', 'C', 'A pilot scheme in one state found that …', 'No plans to extend the scheme are mentioned.'],
  ]),

  passage('v-flood-insurance', 2, 'Flood insurance', [
    'Insurers set premiums for flood cover according to the estimated risk of flooding at each property. Homes on low-lying land or near rivers therefore usually pay more. In areas where the risk is judged to be very high, some insurers decline to offer flood cover at all.',
    'Flood defences such as drainage channels and embankments can lower the assessed risk, but insurers usually review premiums only when the defences have been completed and inspected. Some homeowners also fit flood doors, which may reduce their premium with certain insurers.',
  ], [
    ['Homes near rivers usually pay higher premiums for flood cover.', 'T', 'Homes on low-lying land or near rivers therefore usually pay more.', 'The passage states this directly.'],
    ['Every insurer offers flood cover, whatever the level of risk.', 'F', 'In areas where the risk is judged to be very high, some insurers decline to offer flood cover at all.', 'Some insurers refuse cover in very high-risk areas.'],
    ['Premiums usually fall as soon as work starts on a flood defence.', 'F', 'Insurers usually review premiums only when the defences have been completed and inspected.', 'The review comes after completion and inspection, not when work starts.'],
    ['Fitting flood doors reduces premiums with every insurer.', 'C', 'Flood doors, which may reduce their premium with certain insurers.', 'The passage says "may" and "certain insurers", so it does not support "every insurer". It does not say the opposite either.'],
  ]),

  passage('v-incubator', 2, 'Start-up incubator', [
    'The university’s start-up incubator offers selected student teams free office space, mentoring and up to ₦2 million in seed funding for one year. In return, the university takes a 5% share in each company. Teams are chosen through a pitch competition held each October.',
    'Of the 24 companies supported since the incubator opened, 15 are still trading. The incubator’s director says that teams with at least one technical founder have been more likely to survive, although she notes that the sample is small.',
  ], [
    ['The university takes a 5% share in each company it supports.', 'T', 'The university takes a 5% share in each company.', 'The passage states this directly.'],
    ['Fewer than half of the companies supported are still trading.', 'F', 'Of the 24 companies supported since the incubator opened, 15 are still trading.', '15 out of 24 is more than half.'],
    ['Having a technical founder causes a start-up to survive.', 'C', 'Teams with at least one technical founder have been more likely to survive, although she notes that the sample is small.', 'An association in a small sample does not show cause. The passage does not claim it does, nor deny it.'],
    ['Every team receives ₦2 million in seed funding.', 'F', 'Up to ₦2 million in seed funding.', '"Up to" means ₦2 million is the maximum, not the amount every team gets.'],
  ]),

  passage('v-cement', 2, 'Cement and carbon', [
    'Making cement releases large amounts of carbon dioxide. Some comes from burning fuel to heat kilns, but a large share comes from the chemical reaction that turns limestone into clinker, the main ingredient of cement. This means that switching to cleaner fuels alone cannot remove most of the emissions.',
    'One approach is to replace part of the clinker with other materials, such as fly ash or certain clays. Blended cements made in this way can perform as well as ordinary cement in many uses, although they may gain strength more slowly.',
  ], [
    ['All of the carbon dioxide from cement making comes from burning fuel.', 'F', 'Some comes from burning fuel to heat kilns, but a large share comes from the chemical reaction.', 'A large share comes from the chemical reaction, not fuel.'],
    ['Cleaner fuels alone cannot remove most cement emissions.', 'T', 'Switching to cleaner fuels alone cannot remove most of the emissions.', 'The passage states this directly.'],
    ['Blended cements may gain strength more slowly than ordinary cement.', 'T', 'They may gain strength more slowly.', 'The passage states this directly.'],
    ['Blended cements are cheaper to produce than ordinary cement.', 'C', 'Blended cements made in this way can perform as well as ordinary cement in many uses.', 'Cost is not discussed.'],
  ]),

  passage('v-battery-recycling', 2, 'Lead battery recycling', [
    'Used lead-acid batteries from cars and inverters contain valuable lead that can be recovered and reused. Licensed recycling plants capture the lead and treat the acid safely. However, many batteries are broken up by informal recyclers, who often melt lead in the open.',
    'Open melting releases lead dust and fumes, which can harm the health of workers and nearby residents, especially children. Lead pollution can remain in soil for many years after the activity has stopped.',
  ], [
    ['Licensed recycling plants treat battery acid safely.', 'T', 'Licensed recycling plants capture the lead and treat the acid safely.', 'The passage states this directly.'],
    ['Lead pollution disappears from soil soon after open melting stops.', 'F', 'Lead pollution can remain in soil for many years after the activity has stopped.', 'The passage says it can remain for many years.'],
    ['Most used batteries are recycled by informal recyclers.', 'C', 'However, many batteries are broken up by informal recyclers.', '"Many" does not mean "most". The passage gives no share.'],
    ['Children can be harmed by lead from open melting.', 'T', 'Can harm the health of workers and nearby residents, especially children.', 'The passage states this directly.'],
  ]),

  passage('v-fish-farming', 2, 'Catfish farming', [
    'Catfish farming has grown quickly because the fish tolerate crowded ponds and grow to market size in about six months. Feed is the largest cost, often accounting for more than half of total production costs. Many farmers use imported feed, so changes in the exchange rate can sharply affect their profits.',
    'Some farmers have started making feed locally from maize, soybean and fish meal. Local feed is usually cheaper, but its quality varies, and poor feed can slow the growth of the fish.',
  ], [
    ['Feed is the largest cost in catfish farming.', 'T', 'Feed is the largest cost.', 'The passage states this directly.'],
    ['Exchange rate changes have no effect on farmers who use imported feed.', 'F', 'Many farmers use imported feed, so changes in the exchange rate can sharply affect their profits.', 'The passage says the opposite.'],
    ['Locally made feed always produces slower growth.', 'F', 'Its quality varies, and poor feed can slow the growth of the fish.', 'Only poor feed slows growth, and quality varies, so not always.'],
    ['Catfish farming is more profitable than poultry farming.', 'C', 'Catfish farming has grown quickly.', 'Poultry is not mentioned.'],
  ]),

  passage('v-gig-work', 2, 'Gig work', [
    'Gig workers, such as delivery riders, are paid for each task rather than receiving a regular salary. Platforms argue that this gives workers flexibility to choose when they work. Critics point out that gig workers usually do not receive sick pay, pensions or paid leave.',
    'A survey of riders in one city found that 60% worked more than 50 hours a week, and most said the job was their main source of income. Around a quarter said they would prefer a fixed salary even if it meant less flexibility.',
  ], [
    ['Most riders in the survey said gig work was their main source of income.', 'T', 'Most said the job was their main source of income.', 'The passage states this directly.'],
    ['Most riders in the survey said they would prefer a fixed salary.', 'F', 'Around a quarter said they would prefer a fixed salary.', 'A quarter is a minority, not most.'],
    ['Gig workers usually receive paid leave.', 'F', 'Gig workers usually do not receive sick pay, pensions or paid leave.', 'The passage says the opposite.'],
    ['Riders who work more than 50 hours a week earn more than other riders.', 'C', '60% worked more than 50 hours a week.', 'Earnings are not compared.'],
  ]),

  passage('v-solar-financing', 2, 'Pay-as-you-go solar', [
    'Pay-as-you-go solar companies let households buy a solar home system in small instalments, often paid by mobile money. If a payment is missed, the system is switched off remotely until the customer pays. After all instalments are paid, usually over 12 to 24 months, the customer owns the system.',
    'The model has brought electricity to many homes without grid connections. However, the total paid in instalments is normally higher than the cash price, and some customers fall behind on payments when their income drops.',
  ], [
    ['Customers own the system once all instalments are paid.', 'T', 'After all instalments are paid … the customer owns the system.', 'The passage states this directly.'],
    ['Buying in instalments usually costs less in total than paying cash.', 'F', 'The total paid in instalments is normally higher than the cash price.', 'It usually costs more.'],
    ['A system is switched off if a payment is missed.', 'T', 'If a payment is missed, the system is switched off remotely until the customer pays.', 'The passage states this directly.'],
    ['Most customers fall behind on their payments at some point.', 'C', 'Some customers fall behind on payments when their income drops.', '"Some" does not tell us whether it is most.'],
  ]),

  passage('v-port-congestion', 2, 'Port congestion', [
    'When a port is congested, ships wait at anchor before they can unload, and importers may pay extra charges for the delay. Congestion can be caused by too few berths, slow customs checks or a shortage of lorries to take containers away from the port.',
    'Electronic customs systems can shorten clearance times, but only if all the agencies involved use them. In one port, clearance times fell by a third after an electronic system was introduced, even though the number of berths did not change.',
  ], [
    ['Congestion is always caused by too few berths.', 'F', 'Congestion can be caused by too few berths, slow customs checks or a shortage of lorries.', 'The passage gives several possible causes, so it is not always berths.'],
    ['In one port, clearance times fell by a third without new berths being built.', 'T', 'Clearance times fell by a third after an electronic system was introduced, even though the number of berths did not change.', 'The passage states this directly.'],
    ['Importers may pay extra charges when ships are delayed.', 'T', 'Importers may pay extra charges for the delay.', 'The passage states this directly.'],
    ['Electronic customs systems also reduce smuggling.', 'C', 'Electronic customs systems can shorten clearance times.', 'Smuggling is not mentioned.'],
  ]),

  passage('v-food-fortification', 2, 'Food fortification', [
    'Fortification means adding vitamins and minerals to common foods such as flour, salt and cooking oil. Because these foods are eaten widely, fortification can reach large numbers of people at low cost. Iodised salt, for example, has greatly reduced iodine deficiency in many countries.',
    'Fortification works only if producers follow the standards and if people eat the fortified products. Checks in some markets have found that a significant share of products labelled as fortified contained less than the required amount of nutrients.',
  ], [
    ['Iodised salt has reduced iodine deficiency in many countries.', 'T', 'Iodised salt, for example, has greatly reduced iodine deficiency in many countries.', 'The passage states this directly.'],
    ['Every product labelled as fortified contains the required nutrients.', 'F', 'A significant share of products labelled as fortified contained less than the required amount of nutrients.', 'Checks found many that did not.'],
    ['Fortification can reach many people at low cost.', 'T', 'Fortification can reach large numbers of people at low cost.', 'The passage states this directly.'],
    ['Fortified flour is more expensive for consumers than unfortified flour.', 'C', 'Fortification can reach large numbers of people at low cost.', 'The low cost refers to reaching people, not to shop prices. Consumer prices are not compared.'],
  ]),
];

const hard: QuestionGroup[] = [
  passage('v-inflation-targeting', 3, 'Inflation targeting', [
    'Under inflation targeting, a central bank publicly commits to keeping inflation within a stated range and adjusts its policy interest rate to achieve this. Supporters argue that a clear target anchors expectations: if businesses and workers believe inflation will stay low, they set prices and wages accordingly, which helps to keep it low.',
    'Critics note that in economies where food and energy make up a large share of spending, inflation is often driven by harvests or global fuel prices, which interest rates cannot influence in the short term. In such cases, raising rates may slow growth without bringing inflation back to target quickly. Several central banks have responded by focusing on core inflation, which excludes food and energy, while still publishing the headline figure.',
  ], [
    ['Under inflation targeting, the central bank keeps its target range secret.', 'F', 'A central bank publicly commits to keeping inflation within a stated range.', 'The commitment is public.'],
    ['Interest rates cannot influence global fuel prices in the short term.', 'T', 'Inflation is often driven by harvests or global fuel prices, which interest rates cannot influence in the short term.', 'The passage states this directly.'],
    ['Central banks that focus on core inflation have stopped publishing headline inflation.', 'F', 'Focusing on core inflation, which excludes food and energy, while still publishing the headline figure.', 'They still publish the headline figure.'],
    ['Inflation targeting has reduced inflation in most countries that adopted it.', 'C', 'Supporters argue that a clear target anchors expectations.', 'The passage reports an argument, not evidence about results across countries.'],
  ]),

  passage('v-decommissioning', 3, 'Decommissioning offshore platforms', [
    'When an offshore oil field reaches the end of its life, the platforms and pipelines must be decommissioned. In many jurisdictions the default requirement is complete removal, so that the seabed can return to its previous use. However, regulators may allow parts of very large structures to remain where removal would create greater safety or environmental risks than leaving them.',
    'Some scientists argue that the submerged legs of platforms act as artificial reefs, supporting fish and coral. Others caution that the evidence varies from site to site and that structures left in place may still release contaminants as they corrode. Decommissioning costs are usually shared between the operator and, through tax relief, the government.',
  ], [
    ['Complete removal is the default requirement in many jurisdictions.', 'T', 'In many jurisdictions the default requirement is complete removal.', 'The passage states this directly.'],
    ['Regulators never allow any part of a platform to be left in place.', 'F', 'Regulators may allow parts of very large structures to remain.', 'Exceptions are possible.'],
    ['Platform legs left in the sea always support more marine life than the surrounding seabed.', 'C', 'Some scientists argue … Others caution that the evidence varies from site to site.', 'The evidence is disputed and varies, so the passage does not support "always", but it does not rule it out either.'],
    ['Governments contribute to decommissioning costs through tax relief.', 'T', 'Decommissioning costs are usually shared between the operator and, through tax relief, the government.', 'The passage states this directly.'],
  ]),

  passage('v-land-titling', 3, 'Land titling', [
    'Formal land titles are often promoted on the grounds that they allow owners to use land as collateral for loans and encourage them to invest in improvements. Studies in several countries have found that titled plots attract more investment, such as fencing and tree planting, than untitled ones.',
    'However, titling programmes can be costly and slow, and the benefits for credit depend on whether banks are willing to lend against rural land, which many are not. In some areas, titling has also weakened the claims of women and family members whose customary rights were not recorded when titles were issued in one person’s name.',
  ], [
    ['Studies have found that titled plots attract more investment than untitled ones.', 'T', 'Studies in several countries have found that titled plots attract more investment.', 'The passage states this directly.'],
    ['Land titles always make it easier for rural owners to obtain bank loans.', 'F', 'The benefits for credit depend on whether banks are willing to lend against rural land, which many are not.', 'Many banks will not lend against rural land, so titles do not always help.'],
    ['Titling has weakened the claims of some women in some areas.', 'T', 'In some areas, titling has also weakened the claims of women and family members.', 'The passage states this directly.'],
    ['Titling programmes usually pay for themselves through higher tax revenue.', 'C', 'Titling programmes can be costly and slow.', 'Tax revenue is not discussed.'],
  ]),

  passage('v-brain-drain', 3, 'Skilled emigration', [
    'The emigration of skilled workers, such as doctors and engineers, is often described as a “brain drain” that deprives countries of the people they trained. Yet migrants also send home remittances, which in some countries exceed the value of foreign aid, and some return later with new skills, savings and professional networks.',
    'Some researchers argue that the prospect of working abroad encourages more people to train in sought-after professions, and that not all of them leave, which could raise the number of skilled workers at home. Others reply that this effect is small in sectors such as health, where shortages are already severe and training places are limited.',
  ], [
    ['In some countries remittances are worth more than foreign aid.', 'T', 'Remittances, which in some countries exceed the value of foreign aid.', 'The passage states this directly.'],
    ['All skilled migrants eventually return to their home country.', 'F', 'Some return later with new skills, savings and professional networks.', '"Some" return, which means not all do.'],
    ['Researchers agree that the prospect of working abroad raises the number of doctors at home.', 'F', 'Some researchers argue … Others reply that this effect is small in sectors such as health.', 'The researchers disagree, so the statement that they agree is false.'],
    ['Returning migrants usually earn more than workers who never left.', 'C', 'Some return later with new skills, savings and professional networks.', 'Earnings are not compared.'],
  ]),

  passage('v-carbon-capture', 3, 'Carbon capture and storage', [
    'Carbon capture and storage (CCS) separates carbon dioxide from the exhaust of power stations or factories, compresses it and injects it deep underground, usually into depleted oil and gas fields or saline rock layers. Capturing the gas uses a substantial amount of energy, which raises the cost of each unit of electricity produced.',
    'Several projects have captured less carbon dioxide than they were designed to, although others have met their targets. Much of the carbon dioxide captured so far has been used to push more oil out of ageing fields, which critics say undermines the climate benefit.',
  ], [
    ['CCS reduces the cost of each unit of electricity produced.', 'F', 'Capturing the gas uses a substantial amount of energy, which raises the cost of each unit of electricity produced.', 'It raises the cost.'],
    ['Every CCS project has captured less carbon dioxide than planned.', 'F', 'Several projects have captured less carbon dioxide than they were designed to, although others have met their targets.', 'Some met their targets, so not every project fell short.'],
    ['Captured carbon dioxide is usually injected into saline rock layers rather than depleted fields.', 'C', 'Usually into depleted oil and gas fields or saline rock layers.', 'The passage names both as usual destinations but does not say which is used more.'],
    ['Some captured carbon dioxide has been used to extract more oil.', 'T', 'Much of the carbon dioxide captured so far has been used to push more oil out of ageing fields.', '"Much" includes "some", so the statement is true.'],
  ]),

  passage('v-groundwater', 3, 'Groundwater depletion', [
    'In many cities, households and businesses that cannot rely on piped water drill their own boreholes. When water is pumped out faster than rain can recharge the aquifer, the water table falls, and boreholes must be drilled deeper, which increases costs. In coastal areas, heavy pumping can also draw seawater into the aquifer.',
    'Regulating private boreholes is difficult because many are drilled without permits. Some authorities have proposed a register of boreholes as a first step, though critics argue that registration without metering will reveal little about how much water is actually being taken.',
  ], [
    ['Heavy pumping in coastal areas can draw seawater into aquifers.', 'T', 'In coastal areas, heavy pumping can also draw seawater into the aquifer.', 'The passage states this directly.'],
    ['When the water table falls, boreholes can be made shallower.', 'F', 'Boreholes must be drilled deeper.', 'They must be deeper, not shallower.'],
    ['Critics believe that a register alone would show how much water is taken.', 'F', 'Critics argue that registration without metering will reveal little about how much water is actually being taken.', 'The critics believe the opposite.'],
    ['Most private boreholes in cities were drilled without permits.', 'C', 'Many are drilled without permits.', '"Many" does not establish "most".'],
  ]),

  passage('v-gas-flaring', 3, 'Gas flaring', [
    'Gas flaring is the burning of natural gas that is produced alongside oil but cannot be used or sold on site. It wastes a valuable resource and releases carbon dioxide, soot and other pollutants. Flaring persists mainly where there are no pipelines or processing plants to take the gas to market.',
    'Governments have tried to reduce flaring through penalties and by offering flare sites to companies that will capture and sell the gas. Critics argue that penalties have often been set lower than the cost of building gas infrastructure, so for some operators it has been cheaper to pay the penalty than to stop flaring.',
  ], [
    ['Flaring persists mainly where gas cannot be taken to market.', 'T', 'Flaring persists mainly where there are no pipelines or processing plants to take the gas to market.', 'The passage states this directly.'],
    ['Critics claim that for some operators paying the penalty has been cheaper than stopping flaring.', 'T', 'For some operators it has been cheaper to pay the penalty than to stop flaring.', 'This is the critics’ argument as stated.'],
    ['Penalties have successfully ended flaring in most oil-producing countries.', 'C', 'Governments have tried to reduce flaring through penalties.', '"Tried" tells us nothing about how successful penalties were across countries.'],
    ['Flaring releases no pollutants other than carbon dioxide.', 'F', 'Releases carbon dioxide, soot and other pollutants.', 'Soot and other pollutants are also released.'],
  ]),

  passage('v-performance-pay', 3, 'Performance-related pay', [
    'Performance-related pay links part of an employee’s earnings to measured results, such as sales or output. It can motivate effort where results are easy to measure and largely within the employee’s control. Where work is complex or depends on teamwork, however, individual targets can encourage staff to focus on what is measured and neglect what is not.',
    'A study of one retail chain found that sales rose after bonuses were introduced, but customer complaints also increased. The company later changed the scheme so that half of each bonus depended on customer satisfaction scores.',
  ], [
    ['Performance-related pay can motivate effort where results are easy to measure.', 'T', 'It can motivate effort where results are easy to measure and largely within the employee’s control.', 'The passage states this directly.'],
    ['After the scheme was changed, all of each bonus depended on customer satisfaction.', 'F', 'Half of each bonus depended on customer satisfaction scores.', 'Only half did.'],
    ['The bonuses caused the rise in customer complaints at the retail chain.', 'C', 'Sales rose after bonuses were introduced, but customer complaints also increased.', 'The two happened together, but the passage does not establish that bonuses caused the complaints.'],
    ['The study covered several retail chains.', 'F', 'A study of one retail chain.', 'It covered one chain.'],
  ]),

  passage('v-automation', 3, 'Automation and jobs', [
    'Automation replaces some tasks previously done by workers, but it rarely eliminates whole occupations at once. More often, it changes the mix of tasks within a job: bank tellers, for example, spent less time counting cash after cash machines spread and more time on customer service and sales.',
    'Economists disagree about whether the current wave of automation will create as many jobs as it destroys. Historical evidence suggests that new technologies have eventually created new types of work, but the transition can be painful for workers whose skills are no longer needed, especially older workers in regions with few alternative employers.',
  ], [
    ['Automation usually eliminates whole occupations at once.', 'F', 'It rarely eliminates whole occupations at once.', 'The passage says the opposite.'],
    ['Economists agree that the current wave of automation will create more jobs than it destroys.', 'F', 'Economists disagree about whether the current wave of automation will create as many jobs as it destroys.', 'They disagree.'],
    ['Bank tellers spent more time on customer service after cash machines spread.', 'T', 'Bank tellers … spent less time counting cash after cash machines spread and more time on customer service and sales.', 'The passage states this directly.'],
    ['Younger workers adapt to automation more easily than older workers.', 'C', 'The transition can be painful … especially older workers in regions with few alternative employers.', 'The passage says older workers can be hit hard, but it does not compare how easily different age groups adapt.'],
  ]),

  passage('v-wetlands', 3, 'Urban wetlands', [
    'Wetlands absorb heavy rainfall and release it slowly, which can reduce flooding downstream. They also filter pollutants and provide habitats for birds and fish. Despite this, urban wetlands are often drained for housing or roads because their value is not reflected in land prices.',
    'Some cities now require developers to replace any wetland area they destroy, either on site or elsewhere. Ecologists warn that newly created wetlands can take decades to provide the same functions as natural ones, and that some never do.',
  ], [
    ['Wetlands can reduce flooding downstream.', 'T', 'Wetlands absorb heavy rainfall and release it slowly, which can reduce flooding downstream.', 'The passage states this directly.'],
    ['Newly created wetlands immediately provide the same functions as natural ones.', 'F', 'Newly created wetlands can take decades to provide the same functions as natural ones, and that some never do.', 'They can take decades, and some never do.'],
    ['Every city requires developers to replace destroyed wetlands.', 'F', 'Some cities now require developers to replace any wetland area they destroy.', 'Only some cities do.'],
    ['Replacement wetlands are usually created on the same site.', 'C', 'Either on site or elsewhere.', 'The passage does not say which is more common.'],
  ]),

  passage('v-standardised-tests', 3, 'Standardised tests in admissions', [
    'Supporters of standardised admission tests argue that they give every applicant the same questions under the same conditions, making comparisons fairer than relying on school grades, which vary in strictness between schools. Critics respond that test scores also reflect access to coaching, which wealthier families can more easily afford.',
    'Some universities that dropped test requirements reported more applications from students in low-income areas. Others reinstated the tests after finding that, without them, they found it harder to identify capable students from schools with unreliable grades.',
  ], [
    ['Supporters say school grades vary in strictness between schools.', 'T', 'School grades, which vary in strictness between schools.', 'This is part of the supporters’ argument.'],
    ['Every university that dropped test requirements later reinstated them.', 'F', 'Some universities that dropped test requirements reported more applications … Others reinstated the tests.', 'Only some reinstated them.'],
    ['Dropping test requirements caused more students from low-income areas to be admitted.', 'C', 'Some universities that dropped test requirements reported more applications from students in low-income areas.', 'More applications is not the same as more admissions, and cause is not established.'],
    ['Critics argue that test scores partly reflect access to coaching.', 'T', 'Critics respond that test scores also reflect access to coaching.', 'The passage states this directly.'],
  ]),

  passage('v-shift-work', 3, 'Shift work and safety', [
    'Studies of industrial accidents have found that the risk of an incident tends to rise over the course of a long shift and is generally higher on night shifts than on day shifts. Fatigue reduces attention and slows reaction times, effects that workers themselves often underestimate.',
    'Some companies have reduced shift lengths from twelve hours to eight, which requires more workers and raises costs. Others keep twelve-hour shifts but schedule demanding tasks earlier in the shift and add rest breaks. There is limited evidence on which approach is more effective, partly because accident rates also depend on training, equipment and supervision.',
  ], [
    ['Accident risk is generally higher on night shifts than on day shifts.', 'T', 'Is generally higher on night shifts than on day shifts.', 'The passage states this directly.'],
    ['Workers usually overestimate the effects of fatigue.', 'F', 'Effects that workers themselves often underestimate.', 'They often underestimate them.'],
    ['Some companies keep twelve-hour shifts but add rest breaks.', 'T', 'Others keep twelve-hour shifts but schedule demanding tasks earlier in the shift and add rest breaks.', 'The passage states this directly.'],
    ['Reducing shift lengths to eight hours lowers a company’s total wage bill.', 'F', 'Requires more workers and raises costs.', 'It raises costs.'],
  ]),
];

export const batch3VerbalGroups: QuestionGroup[] = [...easy, ...normal, ...hard];
