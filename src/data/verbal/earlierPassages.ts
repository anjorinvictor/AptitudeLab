// New four-option questions on the passages from the True / False / Cannot say bank.

import type { QuestionGroup } from '../../types';
import { verbalGroups } from '../verbalQuestions';
import { readAgain, type ReadingItem } from './comprehension';

const ITEMS: Record<string, ReadingItem[]> = {
  // ---------------------------------------------------------------- easier
  'v-library': [
    ['When would a student find the library open at 11 p.m.?', 'On a weekday just before final examinations', ['On a Saturday in the middle of an ordinary semester', 'On any weekday of the year', 'On a public holiday'], 'During the four weeks before final examinations, weekday opening is extended to midnight.', 'On other weekdays the library closes at 10 p.m.'],
    ['What can a student do with a past examination paper?', 'Photocopy it for a small charge', ['Borrow it for two weeks', 'Print it free of charge', 'Keep it until the examination'], 'Reference books and past examination papers cannot be taken out of the library, but they can be photocopied at the service desk for a small charge.', 'Past papers must stay in the library, but copies can be made.'],
  ],
  'v-cassava': [
    ['Why must cassava roots be processed before they are eaten?', 'They can release cyanide', ['They are too hard to cut when fresh', 'They have no taste when raw', 'They lose their starch after harvest'], 'contain natural compounds that can release cyanide, so they must be processed before they are eaten', 'Processing deals with the natural compounds in the roots.'],
    ['Which is the correct order of steps in making garri?', 'Peel, grate, press, ferment, roast', ['Peel, roast, grate, press, ferment', 'Grate, ferment, roast, peel, press', 'Peel, ferment, grate, roast, press'], 'is made by grating the peeled roots, pressing out the liquid, allowing the mash to ferment and then roasting it', 'The roots are already peeled when they are grated. Roasting comes last.'],
  ],
  'v-induction': [
    ['When is a new employee first allowed onto a work site?', 'After passing the safety test', ['After meeting the line manager', 'On the first morning', 'After three months with a buddy'], 'employees must pass a short written test before they are allowed onto any work site', 'The test is part of the health and safety day.'],
    ['What is the role of the "buddy"?', 'To help with everyday questions', ['To mark the written test on health and safety', 'To explain the payroll', 'To act as line manager'], 'an experienced colleague who can answer everyday questions during the first three months', 'The buddy is a colleague, not a manager or a trainer.'],
  ],
  'v-rainwater': [
    ['Why must rainwater be treated before people drink it?', 'It picks up dirt from the roof', ['It contains too much salt', 'It has been used for washing first', 'It is stored for too short a time'], 'because roofs collect dust, leaves and droppings from birds', 'Rain washes whatever is on the roof into the tank.'],
    ['Where is rainwater harvesting most useful?', 'In places with separate wet and dry seasons', ['In places where rain falls evenly all year', 'In places where roofs have no gutters', 'In places where piped water is free'], 'They are most useful in areas with a distinct rainy season', 'Water saved in the wet months is used in the dry ones.'],
  ],
  'v-airport-rail': [
    ['A train leaves the city centre at 8.10 a.m. When should it reach the airport?', '8.45 a.m.', ['8.30 a.m.', '8.40 a.m.', '9.10 a.m.'], 'the journey will take thirty-five minutes', '8.10 plus 35 minutes is 8.45. The twenty minutes is the gap between trains.'],
    ['A passenger reaches the station without a ticket. What should they do?', 'Buy one before boarding', ['Pay the driver on the train', 'Pay at the end of the journey', 'Travel in the luggage carriage'], 'tickets cannot be bought on board', 'Tickets are sold by machines at the stations and in the app.'],
  ],
  'v-recycling': [
    ['Where should an empty glass bottle go?', 'To a bottle bank', ['Into the blue bin', 'Into the green bin', 'To the roadside by 7 a.m.'], 'Glass is not collected and should be taken to one of the bottle banks in the ward.', 'Neither bin is for glass.'],
    ['What may happen to a household that often puts general waste into the recycling bins?', 'Its recycling may no longer be collected', ['It may have to pay a fine', 'It may be given a third bin', 'It may have to empty the bins itself'], 'Households that repeatedly put general waste into the recycling bins may have their recycling collection suspended.', 'The passage does not mention a fine.'],
  ],
  'v-honeybees': [
    ['Which bees defend the hive?', 'Female workers', ['Male drones', 'The queen', 'Queens from other colonies'], 'Worker bees, which are all female, collect nectar and pollen, build the wax comb, care for the young and defend the hive.', 'Defence is one of the tasks of the workers, and all workers are female.'],
    ['What is the waggle dance for?', 'Telling other bees where flowers are', ['Attracting a new queen', 'Warning the hive of danger', 'Shaking pollen off the body before entering the hive'], 'Honeybees communicate the location of flowers to one another through a movement known as the waggle dance.', 'The dance passes on directions to flowers.'],
  ],
  'v-online-course': [
    ['What must a member of staff do before the next module opens?', 'Score at least 70 per cent in a quiz', ['Ask a manager for approval to continue', 'Wait for a certificate', 'Study during working hours'], 'a pass mark of 70 per cent is required before the next module can be opened', 'Each module ends with a quiz that has to be passed.'],
    ['About how many hours of study does the whole course need?', '16', ['8', '12', '24'], 'The course consists of eight modules, each of which takes about two hours to complete.', 'Eight modules × two hours = 16 hours.'],
  ],
  'v-bus-pass': [
    ['On which journey could the pass be used?', 'A city company bus at 8 p.m.', ['A private minibus at noon', 'A city company bus at 10 p.m.', 'A private minibus at 8 p.m.'], 'allows unlimited travel on all routes run by the city bus company between 6 a.m. and 9 p.m.', 'The pass is not valid on private minibuses or after 9 p.m.'],
    ['What must a student hand in when applying for the pass?', 'A photograph and a copy of the admission letter', ['A photograph and the old pass', 'An identity card and ₦1,500', 'A bank statement and the original admission letter'], 'provide one passport photograph and a copy of their admission letter', 'The ₦1,500 is the charge for replacing a lost pass.'],
  ],
  'v-maize-storage': [
    ['What is the danger of storing damp maize?', 'Harmful mould can grow on it', ['It attracts larger weevils', 'It dries too quickly in the bag', 'It loses its colour'], 'Grain that is stored while still damp can develop mould', 'Some kinds of mould produce toxins.'],
    ['How do airtight bags reduce damage from insects?', 'They leave the insects without air', ['They keep the grain warm', 'They contain a poison', 'They are too thick to bite through'], 'airtight bags, which stop insects from breathing and so reduce damage from weevils', 'The insects cannot breathe in a sealed bag.'],
  ],
  'v-blood-drive': [
    ['Which of these people could give blood on Friday?', 'A healthy 25-year-old who weighs 62 kg', ['A healthy 17-year-old who weighs 70 kg', 'A healthy 30-year-old who weighs 48 kg', 'A healthy 40-year-old who was tattooed last month'], 'Donors must be aged between 18 and 60, weigh at least 50 kilograms and be in good health.', 'The others are too young, too light, or had a tattoo in the last six months.'],
    ['About how long does the donation itself take?', 'Ten minutes', ['Half an hour', 'One hour', 'Six hours'], 'the donation itself takes only around ten minutes', 'An hour is the time for the whole visit.'],
  ],
  'v-solar-lamps': [
    ['How many schools will have lamps if next year’s plan goes ahead?', '100', ['20', '40', '60'], 'The charity plans to extend the scheme to a further 60 schools next year if funding allows.', '40 schools now and a further 60 make 100.'],
    ['On what condition may pupils take the lamps home?', 'They bring them back the next morning', ['They pay a small deposit', 'They finish their homework before leaving school', 'They charge them at home'], 'provided they return them to school the next morning', 'The word "provided" introduces the condition.'],
  ],
  'v-market-levy': [
    ['What problem might a trader have after losing the receipt?', 'Being asked to pay the levy again', ['Losing a permanent stall', 'Having to pay the monthly fee', 'Being banned from the market'], 'Traders without a receipt may be asked to pay again.', 'The receipt is the proof of payment.'],
    ['Which traders do not pay the daily levy?', 'Those with permanent stalls', ['Those who arrive after the officers', 'Those who clean the market', 'Those who sell in the rainy season'], 'Traders with permanent stalls pay a monthly fee instead, which covers rent and cleaning.', 'The word "instead" shows that the monthly fee takes the place of the levy.'],
  ],
  'v-sports-centre': [
    ['At what time could a student swim?', '5 p.m.', ['6 a.m.', 'Noon', '8 p.m.'], 'The swimming pool is open to students between 7 a.m. and 10 a.m. and between 4 p.m. and 7 p.m.', '5 p.m. falls in the second period.'],
    ['What does a person need to bring to use a locker?', 'A padlock', ['A reservation', 'A payment of ₦3,000', 'A student from the centre'], 'users must bring their own padlocks', 'Lockers cannot be reserved, and the ₦3,000 is a monthly fee for staff.'],
  ],
  'v-phone-guarantee': [
    ['Which of these repairs would be free?', 'A manufacturing fault found after eight months', ['A screen broken in a fall after one month', 'Water damage after two weeks', 'A manufacturing fault found after fourteen months'], 'The guarantee covers faults caused by manufacturing defects but does not cover damage from drops, water or unauthorised repairs.', 'The fault must come from manufacture and appear within twelve months.'],
    ['What happens to the ₦10,000 paid for a temporary phone?', 'It is given back', ['It pays for the repair', 'It is kept as a hire charge', 'It extends the guarantee'], 'a temporary phone can be borrowed during this time for a refundable deposit of ₦10,000', '"Refundable" means that it is returned.'],
  ],
  'v-farm-coop': [
    ['How does the cooperative help members to sell their crops?', 'It bargains with buyers for them', ['It buys the whole harvest itself', 'It carries crops to market by tractor', 'It lends them money until they sell'], 'The cooperative also negotiates prices with buyers on behalf of its members', 'Members do not have to find buyers themselves.'],
    ['What happens to a member who has not paid by the end of March?', 'Services stop until payment is made', ['Membership ends for good', 'The subscription is doubled for the next year', 'The tractor fee goes up'], 'Members who do not pay their subscription by the end of March lose access to these services until they pay.', '"Until they pay" shows that the loss is not permanent.'],
  ],
  'v-hostel-visitors': [
    ['When could a visitor be in the hostel?', 'Saturday at 8 p.m.', ['Tuesday at 8 p.m.', 'Sunday at 9 a.m.', 'Friday at 7.30 p.m.'], 'Visiting hours are from 10 a.m. to 7 p.m. on weekdays and from 10 a.m. to 9 p.m. at weekends.', 'Only the weekend hours run past 7 p.m.'],
    ['Who may be given a warning if a visitor breaks the rules?', 'The resident who was visited', ['The porter on duty', 'The other residents of the same room', 'Only the visitor'], 'A resident whose visitor breaks hostel rules may receive a written warning', 'Residents answer for the behaviour of their guests.'],
  ],
  'v-campus-wifi': [
    ['A student uses 12 gigabytes in May. How much is available in June?', '20 gigabytes', ['8 gigabytes', '28 gigabytes', '32 gigabytes'], 'Unused data cannot be carried over to the next month.', 'The allowance goes back to 20 gigabytes on the first day of June.'],
    ['When can students use streaming services on the network?', 'On Saturdays', ['On Mondays at 9 a.m.', 'On Wednesdays at noon', 'At no time'], 'Streaming services are blocked between 8 a.m. and 4 p.m. on weekdays', 'The block applies only on weekdays.'],
  ],
  'v-food-vendors': [
    ['What must happen before a licence is issued?', 'The stall must pass a hygiene inspection', ['The vendor must trade for three months', 'The vendor must display an old licence', 'The vendor must remove all goods'], 'is only issued after the vendor’s stall has passed a hygiene inspection', 'The inspection comes first and the licence follows.'],
    ['How many times a year are stalls inspected?', 'Four', ['One', 'Three', 'Twelve'], 'Inspections are carried out every three months.', 'There are four periods of three months in a year.'],
  ],
  'v-exam-timetable': [
    ['What has changed for the papers that were due on 14 June?', 'Only the date', ['Only the time', 'The date and the venue', 'The venue and the time'], 'The times and venues of the moved papers remain the same.', 'The papers move to 19 June, and everything else stays as it was.'],
    ['A student finds that two papers now clash. What should the student do?', 'Tell the faculty officer by 16 June', ['Tell the lecturer on 19 June', 'Sit one of the papers on 14 June', 'Choose which paper to sit'], 'must report it to their faculty officer by Wednesday 16 June', 'Later reports may not be dealt with in time.'],
  ],
  'v-lost-property': [
    ['What happens to a jacket that nobody claims within 30 days?', 'It is given to charity', ['It is sold at the auction', 'It is thrown away', 'It is given to the finder'], 'clothing is given to charity and other items are sold at the annual staff auction', 'A jacket is clothing. The auction is for other items.'],
    ['How does a person show that an item is theirs?', 'By describing it exactly', ['By showing a receipt', 'By naming the finder', 'By paying a small fee'], 'the owner must describe it accurately and sign the collection book', 'An accurate description is what the office asks for.'],
  ],
  'v-internship-stipend': [
    ['How much a month does an intern receive who lives 25 kilometres from the office?', '₦95,000', ['₦65,000', '₦80,000', '₦110,000'], 'Interns who live more than 20 kilometres from the office also receive a transport allowance of ₦15,000 a month.', '₦80,000 + ₦15,000 = ₦95,000.'],
    ['What is needed before an intern is paid for a week?', 'A signed timesheet', ['A transport receipt', 'A letter from the bank', 'A full month of work'], 'Stipends are not paid for any week without a signed timesheet.', 'Timesheets are completed every week.'],
  ],
  'v-borehole': [
    ['At which of these times is the borehole locked?', 'Noon', ['7 a.m.', '9 a.m.', '5 p.m.'], 'The pump runs from 6 a.m. to 10 a.m. and from 4 p.m. to 7 p.m. each day.', 'Noon falls between the two periods.'],
    ['How are major repairs paid for?', 'By an extra charge agreed at a meeting', ['From the monthly ₦500', 'By the five committee members', 'By the company that drilled the borehole'], 'Major repairs are paid for by a special levy agreed at a community meeting.', 'The monthly ₦500 covers fuel and routine repairs only.'],
  ],
  'v-tree-planting': [
    ['What should volunteers bring with them?', 'A water bottle', ['A pair of gloves', 'A seedling', 'A garden tool'], 'volunteers should bring their own water bottles', 'Seedlings, gloves and tools will be provided.'],
    ['What about a person who has not registered by Thursday?', 'They must find their own transport', ['They cannot take part', 'They must wait at the main gate', 'They must come on another day'], 'Anyone who does not register can still take part but will need to make their own way to the site.', 'Registration is for arranging transport.'],
  ],
  'v-driving-school': [
    ['How much does the full course cost a learner who pays at the start?', '₦108,000', ['₦12,000', '₦110,000', '₦120,000'], 'Learners who pay for the full course at the start receive a 10% discount.', '10% of ₦120,000 is ₦12,000, so the learner pays ₦108,000.'],
    ['What does the learner have to pay for separately?', 'The fee for the driving test', ['The booking of the test', 'The last lesson', 'Lessons longer than 30 minutes'], 'The test fee is not included in the course price.', 'The school books the test, but the learner pays the fee.'],
  ],
  'v-gas-safety': [
    ['How can a person find a leak at a joint?', 'By looking for bubbles in soapy water', ['By holding a flame near it', 'By switching on a light', 'By laying the cylinder on its side'], 'bubbles show that gas is escaping', 'Soapy water is brushed over the joint, and escaping gas forms bubbles.'],
    ['What should be avoided if a leak is suspected?', 'Turning on a light', ['Opening the windows', 'Closing the cylinder valve', 'Opening the door'], 'avoid switching on lights or other electrical appliances', 'The other three are all things the passage tells users to do.'],
  ],
  'v-printing-service': [
    ['How much does a student pay to print a report of 200 pages?', '₦1,000', ['₦500', '₦3,000', '₦4,000'], 'Further pages cost ₦20 each', 'The first 150 pages are free. The other 50 cost 50 × ₦20 = ₦1,000.'],
    ['A printed report is needed on Friday. What is the latest day to hand it in?', 'Wednesday', ['Monday', 'Tuesday', 'Thursday'], 'Reports must be submitted to the print room at least two days before they are needed.', 'Two days before Friday is Wednesday.'],
  ],
  'v-weekend-market': [
    ['Who would be refused a stall?', 'A trader selling yams bought from farmers', ['A farmer selling tomatoes from her field', 'A beekeeper selling his own honey', 'A farmer who brings her own table'], 'traders who buy goods to resell are not permitted', 'Only those who grow or produce what they sell are allowed.'],
    ['According to the committee, what does the rule do?', 'It keeps prices fair', ['It shortens opening hours', 'It lowers the stall fee', 'It increases the number of stalls'], 'helps customers buy directly from producers and keeps prices fair', 'The committee gives two reasons, and fair prices is one of them.'],
  ],

  // ---------------------------------------------------------------- middle
  'v-mini-grids': [
    ['Why do supporters call the comparison of tariffs misleading?', 'Many customers used to pay more for diesel power', ['Grid tariffs are about to rise', 'Mini-grid customers use less power than people in cities', 'Prepaid meters hide the real price'], 'many mini-grid customers previously relied on diesel generators, which cost considerably more to run', 'The fair comparison is with what the customers used before.'],
    ['What adds to the long-term cost of a mini-grid?', 'Replacing the batteries', ['Replacing the panels each year', 'Joining the national grid', 'Reading the meters'], 'most batteries need replacing several times during the lifetime of the solar panels', 'Batteries wear out long before the panels do.'],
  ],
  'v-hybrid-work': [
    ['Why are drivers not covered by the policy?', 'Their work cannot be done from home', ['They chose not to take part', 'Their managers refused to approve it', 'They are not employed by the company'], 'their duties cannot be carried out remotely', 'The same reason applies to warehouse staff.'],
    ['Which reported problem would "anchor days" most directly help with?', 'Arranging meetings', ['The cost of commuting', 'Low job satisfaction', 'A shortage of warehouse staff'], 'managers reported that coordinating meetings had become more difficult', 'If everyone is on site on the same two days, meetings are easier to arrange.'],
  ],
  'v-antibiotics': [
    ['Why are antibiotics not given for the common cold?', 'Colds are caused by viruses', ['Colds are too mild to treat', 'The bacteria in colds are resistant', 'They make a cold last longer'], 'They have no effect on viruses, which is why they are not prescribed for illnesses such as the common cold.', 'Antibiotics act on bacteria only.'],
    ['How does using antibiotics encourage resistance?', 'It leaves resistant bacteria alive to multiply', ['It makes all bacteria grow faster', 'It turns viruses into bacteria', 'It weakens the patient’s own defences against infection'], 'the bacteria most sensitive to the drug are killed first, while any bacteria with natural resistance are more likely to survive', 'The survivors are the resistant ones, and they multiply.'],
  ],
  'v-mangroves': [
    ['How do mangrove roots help to protect the coast?', 'They slow the water so that sediment settles', ['They take the salt out of the water before it reaches land', 'They keep large fish away', 'They lower the level of the tide'], 'Their dense, tangled roots slow the movement of water, which causes sediment to settle', 'Slower water and settled sediment reduce erosion.'],
    ['What is one reason why restoration projects fail?', 'Seedlings are planted in the wrong place', ['Seedlings cost too much', 'Fish eat the young roots', 'The soil holds too much carbon for young trees to grow'], 'seedlings planted in the wrong part of the tidal zone frequently die', 'The other reason given is ignoring the needs of local communities.'],
  ],
  'v-mobile-money': [
    ['Which of these is usually free?', 'Paying cash into a wallet', ['Sending money to a friend', 'Taking out cash', 'Paying another user'], 'deposits are typically free', 'Fees are usually charged on withdrawals and transfers.'],
    ['How do some providers decide who may have a loan?', 'They study past transactions', ['They ask the local agent', 'They ask for a bank statement', 'They check what phone is used'], 'using a customer’s transaction history to judge their creditworthiness', 'The history on the platform shows how the customer handles money.'],
  ],
  'v-permit-to-work': [
    ['What must happen if the task changes after the permit has been issued?', 'The hazards must be assessed again', ['The workers must sign the permit again', 'The permit must be extended', 'The next shift must be told'], 'the permit is no longer valid and a new assessment must be made', 'A permit covers only the work that it describes.'],
    ['What have accident investigations repeatedly found?', 'Shifts did not pass on information well', ['Permits were signed too early', 'Workers had not been given protective clothing', 'Work areas were too small'], 'poor communication between shifts, particularly during handovers of incomplete work, was a contributing factor', 'The weakness lay in what one shift told the next.'],
  ],
  'v-heat-island': [
    ['When is the city usually warmest compared with the countryside?', 'After sunset', ['At midday', 'Just after sunrise', 'In the rainy season'], 'the difference in temperature between city and countryside tends to be greatest after sunset', 'Concrete and asphalt give off their stored heat at night.'],
    ['Why might more trees not help in a very humid city?', 'They add moisture to the air', ['They store heat as concrete does', 'They cannot grow there', 'They leave less room for parks'], 'additional vegetation can increase discomfort by raising humidity', 'Plants cool the air by releasing water vapour, which makes humid air worse.'],
  ],
  'v-assessment-centres': [
    ['What is said to be the advantage of having several assessors?', 'One person’s bias counts for less', ['Candidates are seen more quickly', 'Assessors need less training', 'More offers can be made'], 'assessment centres reduce the influence of any one person’s bias', 'A single assessor’s opinion is balanced by the others.'],
    ['Twelve candidates attend on one day. How many may receive offers?', 'Any number from none to twelve', ['Exactly one', 'At least one', 'No more than six, half of those who attend'], 'it is possible for every candidate attending on a given day to receive an offer, or for none to do so', 'Candidates are judged against a standard and not against each other.'],
  ],
  'v-e-waste': [
    ['Why is burning cables harmful?', 'It gives off toxic fumes', ['It destroys the copper', 'It leaves gold in the ash', 'It uses too much fuel'], 'often by burning cables to recover copper, which releases toxic fumes', 'The copper is recovered, but the smoke is poisonous.'],
    ['Who pays for recycling under extended producer responsibility?', 'The makers of the products', ['The buyers of the products', 'The informal recyclers', 'The city councils'], 'require manufacturers to fund the collection and recycling of the products they sell', '"Producer" here means the manufacturer.'],
  ],
  'v-ride-hailing': [
    ['A trip costs ₦4,000 and the commission is 25 per cent. How much does the driver keep?', '₦3,000', ['₦1,000', '₦3,400', '₦3,750'], 'Drivers keep the fare minus a commission, which typically ranges from 15 to 25 per cent.', '25% of ₦4,000 is ₦1,000, so the driver keeps ₦3,000.'],
    ['Why do drivers not normally receive paid leave?', 'They are not classed as employees', ['They lost the court cases that they brought', 'They own their cars', 'They have low ratings'], 'drivers are usually classed as independent contractors rather than employees', 'Paid leave is a benefit for employees.'],
  ],
  'v-microplastics': [
    ['Why would a ban on microbeads not solve the problem?', 'They cause only a small part of it', ['They have been shown to be harmless', 'Cosmetics firms ignore such bans', 'They break down in sunlight'], 'these account for only a small proportion of microplastic pollution', 'Most microplastics come from other sources.'],
    ['What does the passage say about the effects on human health?', 'Little is known so far', ['They have been shown to be serious', 'They have been shown to be slight', 'They match those in marine animals'], 'The effects on human health are not yet well understood', 'The passage reports neither harm nor safety for people.'],
  ],
  'v-complaints': [
    ['Within how long must the senior complaints officer reply?', 'Fifteen working days', ['Five working days', 'Eight working days', 'Eight weeks'], 'who must issue a written response within fifteen working days', 'Five days is the aim of the support team, and eight weeks is the point at which the regulator can be used.'],
    ['What can the regulator do?', 'Order the company to pay compensation', ['Close the company', 'Charge the customer a fee', 'Dismiss the officer who dealt with the complaint'], 'The regulator can require the company to apologise, correct the problem or pay compensation.', 'Using the regulator is free of charge.'],
  ],
  'v-ferries': [
    ['Which reason for not using the ferries do commuters give?', 'It takes too long to reach the jetties', ['The boats are slower than buses', 'Life jackets are uncomfortable', 'Tickets are sold only several days in advance'], 'the time taken to reach jetties from homes and offices', 'They also mention safety and the limited routes.'],
    ['What do supporters recommend?', 'Linking boat tickets with buses', ['Having fewer jetties', 'Making life jackets optional', 'Building roads around the lagoon'], 'combining ferry tickets with bus services would encourage more people to use the boats', 'The aim is to make it easier to get to and from the boats.'],
  ],
  'v-mentoring': [
    ['Why do mentors come from other departments?', 'To widen the new employee’s view of the bank', ['To keep their own managers out of the programme', 'To shorten the training', 'To fill vacancies elsewhere'], 'so that they gain a wider view of the organisation', 'The words "so that" introduce the purpose.'],
    ['What will help the bank to decide whether to continue?', 'A survey of those who took part', ['The number of meetings held', 'A vote by managers', 'A test for the mentors'], 'participants and mentors complete a short survey, and the results will be used to decide whether to continue the programme', 'The decision will rest on the survey results.'],
  ],
  'v-drip-irrigation': [
    ['Why does drip irrigation save water?', 'Less is lost to evaporation and run-off', ['Crops that are fed slowly need far less water to grow', 'The same water is used twice', 'The pipes collect rain'], 'it can greatly reduce the amount of water lost to evaporation and run-off', 'The plants get the water, and less of it is wasted on the way.'],
    ['When are the emitters most likely to become blocked?', 'When the water has not been filtered', ['When the plot is small', 'When no fertiliser is added to the water', 'When the pipes are new'], 'emitters can become blocked by sediment or mineral deposits, particularly where the water supply is not filtered', 'A filter keeps the sediment out.'],
  ],
  'v-just-in-time': [
    ['What is a benefit of just-in-time production?', 'Less money is tied up in stock', ['Factories never run short of parts', 'Suppliers need not be reliable', 'Products are of better quality'], 'This reduces storage costs and the money tied up in unused stock.', 'The passage warns that a shortage can stop production.'],
    ['What have some firms done since the major disruptions?', 'Paid more to make supplies safer', ['Closed their warehouses', 'Bought everything from one supplier', 'Given up making critical parts'], 'accepting higher costs in return for greater resilience', 'They hold more stock or use suppliers in several countries, which costs more.'],
  ],
  'v-palm-oil': [
    ['Why does oil made by traditional methods sell for less?', 'It contains more free fatty acids', ['It is sold in small amounts', 'It is made from fruit that is not yet ripe', 'It is darker in colour'], 'the oil often has higher levels of free fatty acids, which lowers its quality and price', 'The acids lower the quality, and the price follows.'],
    ['What has caused several cooperatives to break up?', 'Arguments over the cost of repairs', ['The poor quality of the presses', 'Competition from other groups', 'Failure to repay loans'], 'disagreements over maintenance costs have caused several groups to break up', 'Sharing a machine also means sharing the bill for keeping it working.'],
  ],
  'v-rail-freight': [
    ['For which load would rail be most suitable?', 'Cement going 700 km from a factory to a port', ['Fresh fruit going 50 km to several small markets', 'Parcels going to homes across a city', 'Grain going 150 km to a mill'], 'rail tends to be most competitive for heavy goods carried over long distances between fixed points such as ports and factories', 'The load is heavy, the distance is long, and the two ends are fixed.'],
    ['Why does rail lose its advantage on short journeys?', 'The extra handling costs too much', ['Trains use more fuel per tonne', 'Trains wear out the highways', 'Lorries are faster to load'], 'For journeys of under about 300 kilometres, these extra handling costs often cancel out rail’s advantage.', 'Goods must still be moved on and off lorries at each end.'],
  ],
  'v-telemedicine': [
    ['For which patient is telemedicine best suited?', 'One with diabetes who needs a routine check', ['One whose wound must be examined by hand', 'One who lives where there is no network', 'One with a sudden pain of unknown cause'], 'can be useful for follow-up appointments and for managing long-term conditions such as diabetes', 'The others need a physical examination or a better connection.'],
    ['What did the pilot scheme find?', 'Older patients tended to use voice calls', ['Older patients avoided the service altogether', 'Video gave better diagnoses', 'Most patients lacked a phone'], 'older patients were more likely to use voice calls than video consultations', 'They used the service, but mostly by voice.'],
  ],
  'v-flood-insurance': [
    ['When would a new embankment normally affect a premium?', 'After it has been finished and inspected', ['As soon as work begins', 'When the homeowner asks for a new calculation', 'After the next flood'], 'insurers usually review premiums only when the defences have been completed and inspected', 'A plan or a half-built defence does not count.'],
    ['What may happen to owners of homes at very high risk?', 'They may be refused flood cover', ['They may have to fit flood doors', 'They may have to pay for embankments', 'They may be forced to move'], 'some insurers decline to offer flood cover at all', '"Decline to offer" means refuse.'],
  ],
  'v-incubator': [
    ['What does the university receive in return for its support?', 'A share in each company', ['Repayment of the seed funding', 'Rent for the office space', 'A fee for mentoring'], 'the university takes a 5% share in each company', 'Office space and mentoring are free.'],
    ['Why is the director cautious about the finding on technical founders?', 'It is based on few companies', ['It comes from another university', 'The founders disagree with it', 'It covers only one year'], 'she notes that the sample is small', 'Only 24 companies have been supported.'],
  ],
  'v-cement': [
    ['Why would cleaner fuel alone not remove most of the emissions?', 'The chemical reaction also releases the gas', ['Cleaner fuel cannot heat the limestone enough', 'Kilns cannot use other fuels', 'Cleaner fuel costs too much'], 'a large share comes from the chemical reaction that turns limestone into clinker', 'Changing the fuel does not change the reaction.'],
    ['What is a possible drawback of blended cement?', 'It may take longer to become strong', ['It releases more carbon dioxide', 'It needs more clinker', 'It cannot be used in buildings'], 'they may gain strength more slowly', 'Its final performance can be as good in many uses.'],
  ],
  'v-battery-recycling': [
    ['What do informal recyclers often do?', 'Melt lead in the open air', ['Treat the acid before selling it', 'Sell batteries to licensed plants', 'Bury batteries in the soil'], 'who often melt lead in the open', 'This is what releases the dust and fumes.'],
    ['Why may an area remain dangerous after recycling has stopped?', 'Lead stays in the soil', ['Fumes stay inside buildings', 'Acid goes on burning', 'Workers leave batteries behind'], 'Lead pollution can remain in soil for many years after the activity has stopped.', 'The source goes, but the pollution stays.'],
  ],
  'v-fish-farming': [
    ['Why does the exchange rate affect many farmers?', 'Their feed comes from abroad', ['Their fish are sold abroad', 'They borrow foreign money', 'Their ponds are built by foreign firms'], 'Many farmers use imported feed, so changes in the exchange rate can sharply affect their profits.', 'Feed is the largest cost, and imports are paid for in foreign currency.'],
    ['What is the risk of using locally made feed?', 'The fish may grow more slowly', ['The feed may cost more', 'The ponds may become crowded', 'The fish may refuse maize'], 'its quality varies, and poor feed can slow the growth of the fish', 'Local feed is usually cheaper but not always good.'],
  ],
  'v-gig-work': [
    ['About what share of riders would give up flexibility for a fixed salary?', '25%', ['40%', '50%', '60%'], 'Around a quarter said they would prefer a fixed salary even if it meant less flexibility.', 'A quarter is 25%. The 60% is the share working more than 50 hours a week.'],
    ['How do platforms defend paying for each task?', 'Workers can decide when to work', ['Workers earn more than on a salary', 'Workers receive sick pay', 'Workers rarely do long hours'], 'this gives workers flexibility to choose when they work', 'Flexibility is the benefit that the platforms claim.'],
  ],
  'v-solar-financing': [
    ['What happens when a customer misses a payment?', 'The system stops working', ['The system is taken away', 'The price is increased', 'The contract is cancelled'], 'the system is switched off remotely until the customer pays', 'It stays in the home and comes back on after payment.'],
    ['What is a disadvantage of paying by instalments?', 'It costs more in total', ['The customer never owns the system', 'A bank account is needed', 'A grid connection is needed'], 'the total paid in instalments is normally higher than the cash price', 'The customer does own the system once all the instalments are paid.'],
  ],
  'v-port-congestion': [
    ['What does the example in the last sentence show?', 'Delays can be cut without more berths', ['More berths are always needed', 'Electronic systems are slow to install', 'Lorries cause most of the delay'], 'clearance times fell by a third after an electronic system was introduced, even though the number of berths did not change', 'The improvement came from faster checks alone.'],
    ['When do electronic customs systems shorten clearance times?', 'When every agency concerned uses them', ['When importers pay extra', 'When few ships are waiting', 'When containers are opened by hand'], 'only if all the agencies involved use them', '"Only if" introduces the condition.'],
  ],
  'v-food-fortification': [
    ['Why are flour, salt and cooking oil chosen for fortification?', 'Most people eat them', ['They contain no vitamins', 'They never go bad', 'They are sold in large shops'], 'Because these foods are eaten widely, fortification can reach large numbers of people at low cost.', 'A food that everyone eats carries the nutrients to everyone.'],
    ['What did checks in some markets find?', 'Some labels claimed more than the food contained', ['Fortified foods cost too much', 'People avoided fortified foods', 'Iodised salt was no longer sold in most of the markets'], 'a significant share of products labelled as fortified contained less than the required amount of nutrients', 'The products did not meet the standard that their labels promised.'],
  ],

  // ---------------------------------------------------------------- harder
  'v-interest-rates': [
    ['According to critics, when do rate rises work less well?', 'When goods are in short supply', ['When investors buy the currency', 'When households borrow heavily', 'When the target is set too low'], 'when inflation is driven mainly by supply problems, such as poor harvests or higher import costs, interest rate increases are less effective', 'Higher rates cut demand but do nothing about the shortage.'],
    ['What can be inferred about a central bank that raises rates today?', 'It may wait a year or more to see the full effect', ['It expects prices to fall within weeks', 'It wants a weaker currency', 'It thinks that too many people in the country have work'], 'estimates of the delay vary from several months to two years', 'The passage says that a change takes time to work through the economy.'],
  ],
  'v-clinical-trials': [
    ['What is the main purpose of a Phase I trial?', 'To check safety and find a dose', ['To compare the medicine with a placebo', 'To show that the medicine works', 'To discover rare side effects'], 'are designed mainly to test safety and find a suitable dose', 'Evidence of whether it works comes in the later phases.'],
    ['Why might a Phase III trial miss a rare side effect?', 'Too few people have taken the medicine', ['Doctors know which patients were given the placebo', 'The volunteers are healthy', 'Side effects are not recorded'], 'rare side effects may only become apparent once a medicine is used by very large numbers of people', 'An effect in one person out of fifty thousand is unlikely to appear among a few thousand.'],
  ],
  'v-urban-flooding': [
    ['Which of these is "green" infrastructure?', 'Paving that lets water through', ['A wide channel lined with concrete', 'A pumping station', 'A wider drain'], 'such as restored wetlands and permeable paving', '"Permeable" means that water can pass through.'],
    ['What is the chief obstacle to green infrastructure in crowded cities?', 'It needs land, which is costly there', ['It is expensive to maintain', 'It cannot cope with solid waste in the drains', 'Planners do not believe in it'], 'they require land, which is scarce and expensive in dense urban areas', 'Maintenance is often cheaper, so that is not the obstacle.'],
  ],
  'v-four-day-week': [
    ['Why do sceptics mention that the firms volunteered?', 'The firms may not be typical', ['The firms may have been paid', 'The firms may have hidden their results', 'The firms may have been too small'], 'firms volunteered to take part, so they may have been those most likely to benefit', 'Results from keen volunteers may not apply to others.'],
    ['In which job is "a person’s presence" the output?', 'Nursing', ['Writing software', 'Designing a bridge', 'Translating a book'], 'the arrangement is harder to apply in roles such as nursing or retail, where a person’s presence is the output', 'A nurse has to be on the ward. The others produce something that can be finished in fewer hours.'],
  ],
  'v-carbon-offsets': [
    ['What is the problem of "additionality"?', 'The reduction might have happened anyway', ['The stored carbon might escape later', 'The project might cost too much', 'The company might buy too few offsets'], 'if a forest would have been protected anyway, paying to protect it does not reduce emissions', 'Carbon escaping later is the second concern, permanence.'],
    ['How do many climate scientists think that offsets should be used?', 'For emissions that cannot yet be avoided', ['In place of cutting emissions at their source', 'For planting trees only', 'Not at all'], 'offsets should be used only for emissions that cannot yet be avoided', 'They should add to direct cuts and not replace them.'],
  ],
  'v-data-protection': [
    ['An employee thinks that a file may be lost but is not sure. What should they do?', 'Report it within 24 hours', ['Search for a week first', 'Tell the customer first', 'Report it once it is confirmed'], 'even if the member of staff is unsure whether a breach has occurred', 'Doubt is not a reason to wait.'],
    ['Which action would break the policy?', 'Sending adverts to delivery addresses without consent', ['Deleting records that are no longer needed', 'Correcting a customer’s address', 'Opening a customer’s record in order to answer their own query'], 'must not be used for any other purpose without the customer’s consent', 'The addresses were collected for delivery and not for advertising.'],
  ],
  'v-desalination': [
    ['Where are thermal plants mainly found today?', 'Where fuel costs little', ['Where rivers are plentiful', 'Where membranes are made', 'Where land is expensive'], 'are now mostly found where fuel is cheap', 'They use much more energy, so they make sense only with cheap fuel.'],
    ['What is the danger of returning brine to the sea?', 'It can harm sea life', ['It can block the membranes', 'It can make tap water salty', 'It can wear away the coast'], 'it can harm marine life if it is not properly diluted', 'Concentrated salt water is harmful unless it is well diluted.'],
  ],
  'v-trainee-scheme': [
    ['Which set of placements would break the rules?', 'Four at operational sites', ['Two at sites and two in design offices', 'One at a site and three in planning offices', 'Three at sites and one in a design office'], 'At least one placement must be at an operational site, and at least one must be in a design or planning office.', 'Four site placements leave out the design or planning office.'],
    ['What is said about a permanent job at the end of the scheme?', 'It depends on there being a vacancy', ['It is promised to every trainee', 'It requires a master’s degree', 'It is decided by the supervisor'], 'subject to the availability of suitable vacancies', '"Subject to" means that it depends on something.'],
  ],
  'v-minimum-wage': [
    ['How might higher pay save an employer money?', 'Fewer workers leave and have to be replaced', ['Customers buy more goods', 'Workers on higher pay need less training to begin with', 'Taxes on wages are lower'], 'higher pay reduces staff turnover and the costs of recruiting and training replacements', '"Turnover" means workers leaving and being replaced.'],
    ['Why could the same rise be large in one area and modest in another?', 'Average wages differ', ['Laws differ', 'Workers’ skills differ', 'Prices are the same'], 'the effects depend on the size of the increase relative to average local wages', 'What matters is the rise compared with what people there already earn.'],
  ],
  'v-cold-chain': [
    ['Why do health workers need indicators on the vials?', 'Damaged vaccine may look normal', ['Vaccines change colour when frozen', 'Refrigerators have no thermometers', 'Vials are often wrongly labelled'], 'Damage is not always visible, so health workers rely on indicators attached to vials', 'The indicator changes colour. The vaccine does not.'],
    ['How do the solar refrigerators described store energy?', 'As ice', ['In batteries', 'In hot water', 'In the vials'], 'which store energy as ice rather than in batteries', 'Ice made while the sun shines keeps the vaccines cold at night.'],
  ],
  'v-open-plan': [
    ['What did the study of two companies find?', 'People spoke less and emailed more', ['People worked together more closely', 'People needed more floor space', 'People chose to work in quiet rooms'], 'face-to-face interaction between employees fell by around two-thirds, while email and messaging increased', 'This was the opposite of what had been promised.'],
    ['Which claim does the study call into question?', 'That shared space encourages collaboration', ['That shared space saves money on rent and floor area', 'That noise reduces concentration', 'That workers value privacy'], 'Advocates also claimed they would encourage collaboration.', 'Less face-to-face contact does not fit the claim of more collaboration.'],
  ],
  'v-pension': [
    ['An employee has a basic salary of ₦200,000 and earns ₦50,000 in overtime. How much is paid into the pension that month?', '₦36,000', ['₦16,000', '₦20,000', '₦45,000'], 'employees contribute 8 per cent of their basic salary each month and the employer contributes a further 10 per cent', '8% + 10% = 18% of ₦200,000, which is ₦36,000. Overtime is not counted.'],
    ['When could a 40-year-old take out part of the money?', 'After four months without work', ['After changing administrator', 'After making extra payments', 'At no time before the age of 50'], 'except where an employee has been out of work for at least four months', 'The word "except" introduces the one way to withdraw early.'],
  ],
  'v-coral': [
    ['What can be said of a coral that has just turned white?', 'It is alive but has lost its algae', ['It is dead and cannot recover', 'It has been damaged by pollution', 'It has become used to the heat'], 'the corals expel the algae and turn white', 'The passage says that bleached corals are not dead.'],
    ['Why may bleached corals starve?', 'The algae had supplied much of their food', ['The fish that fed them no longer visit the reef', 'Warm water contains no oxygen', 'Other corals take their food'], 'provide much of their food through photosynthesis', 'Without the algae, the food supply is cut.'],
  ],
  'v-procurement': [
    ['A department needs ₦6 million of computers and places two orders of ₦3 million. What is wrong with this?', 'It avoids the rule on open tender', ['It needs more than three quotations', 'It must be done by two departments', 'It is not a genuine emergency'], 'Contracts must not be split into smaller parts in order to avoid these thresholds.', 'A single order of ₦6 million would have to be advertised.'],
    ['What must an officer do who owns shares in a bidding firm?', 'Declare it and stay out of the decision', ['Sell the shares before bidding starts', 'Obtain three written quotations', 'Report it only if the firm wins'], 'must declare it and take no part in the decision', 'Shares are a financial interest in a supplier.'],
  ],
  'v-home-language': [
    ['What does research suggest about learning to read first in the home language?', 'The skill carries over to a second language', ['It makes a second language harder to learn', 'It works only in small classes', 'It improves job prospects'], 'these skills transfer when they later learn to read in a second language', '"Transfer" means that the skill can be used again.'],
    ['Why do some parents prefer an international language?', 'They think it leads to better jobs', ['They cannot read the home language', 'They distrust the teachers', 'They speak several languages at home'], 'believing it will improve their children’s job prospects', 'The passage presents this as the parents’ belief and not as a fact.'],
  ],
  'v-electric-buses': [
    ['In which city would electric buses cut greenhouse gases the most?', 'One that uses hydroelectric power', ['One that burns coal for electricity', 'One with the longest bus routes', 'One with the newest diesel buses'], 'where the grid relies heavily on coal, the benefit is much smaller', 'The cleaner the electricity, the greater the benefit.'],
    ['Why are electric buses cheaper to maintain?', 'They have fewer moving parts', ['They travel shorter distances', 'Their batteries never wear out', 'They are serviced by the maker'], 'they are cheaper to fuel and maintain because they have fewer moving parts', 'The passage says that the batteries may need replacing.'],
  ],
  'v-inflation-targeting': [
    ['How can a clear target help to keep inflation low?', 'People set wages and prices with low inflation in mind', ['Shops are forced by law to keep their prices at the same level', 'Food and energy become cheaper', 'Interest rates no longer need to change'], 'if businesses and workers believe inflation will stay low, they set prices and wages accordingly', 'What people expect shapes what they charge and ask for.'],
    ['What does core inflation leave out?', 'Food and energy', ['Wages', 'Rent', 'Imported goods'], 'core inflation, which excludes food and energy', 'These are the prices that interest rates cannot influence quickly.'],
  ],
  'v-decommissioning': [
    ['When may parts of a structure be left in place?', 'When removing them would be riskier', ['When the operator cannot pay', 'When the field still contains oil', 'When fish have settled on them'], 'where removal would create greater safety or environmental risks than leaving them', 'The rule is based on a comparison of risks.'],
    ['Who usually bears the cost of decommissioning?', 'The operator and the government together', ['The operator alone', 'The government alone, out of its tax revenue', 'The fishing industry'], 'Decommissioning costs are usually shared between the operator and, through tax relief, the government.', 'Tax relief means that the government gives up some income.'],
  ],
  'v-land-titling': [
    ['Why might a title not help a farmer to get a loan?', 'Banks may not lend against rural land', ['Titles take years to come into force', 'Titled land is worth less', 'Loans are given only to groups'], 'the benefits for credit depend on whether banks are willing to lend against rural land, which many are not', 'A title is useful as security only if a bank will accept it.'],
    ['How has titling harmed some women?', 'Their existing rights were not recorded', ['They had to pay for the titles', 'They were refused loans', 'Their land was sold to investors from the cities'], 'customary rights were not recorded when titles were issued in one person’s name', 'A right that is not on the title is easily lost.'],
  ],
  'v-brain-drain': [
    ['How might emigration increase the number of skilled workers at home?', 'More people train in the hope of leaving, and some stay', ['Foreign workers come in to replace all of those who leave', 'Foreign aid pays for more training', 'Those who leave send back equipment'], 'the prospect of working abroad encourages more people to train in sought-after professions, and that not all of them leave', 'Both parts are needed: more people train, and not all of them go.'],
    ['Why do others think that this effect is weak in health care?', 'Few training places are available', ['Doctors rarely return home', 'Nurses do not send money home', 'Health workers seldom emigrate'], 'shortages are already severe and training places are limited', 'If places are limited, more interest cannot lead to more doctors.'],
  ],
  'v-carbon-capture': [
    ['What do critics dislike about the use made of the captured gas?', 'It has helped to produce more oil', ['It has leaked into the air', 'It has been sold too cheaply', 'It has polluted drinking water'], 'has been used to push more oil out of ageing fields, which critics say undermines the climate benefit', 'More oil produced means more carbon dioxide when it is burned.'],
    ['Why does carbon capture make electricity dearer?', 'The process uses a lot of energy', ['The gas has to be bought', 'Power stations have to be moved', 'Suitable rock is hard to find'], 'Capturing the gas uses a substantial amount of energy, which raises the cost of each unit of electricity produced.', 'Part of the power station’s output is spent on the capture itself.'],
  ],
  'v-groundwater': [
    ['What additional risk do coastal cities face?', 'Seawater entering the aquifer', ['Boreholes collapsing in sand', 'Rain refilling the aquifer too fast', 'Piped water becoming cheaper'], 'heavy pumping can also draw seawater into the aquifer', 'When the fresh water is pumped out, salt water moves in.'],
    ['Why do critics doubt the value of a register alone?', 'It would not show how much water is pumped', ['It would encourage more drilling', 'It would cost the government more than piped water', 'It would list only new boreholes'], 'registration without metering will reveal little about how much water is actually being taken', 'A list of boreholes is not a measurement of use.'],
  ],
  'v-gas-flaring': [
    ['Why have penalties often failed to stop flaring?', 'Paying them was the cheaper choice', ['They were never collected', 'Operators did not know about them', 'They applied only to new fields'], 'it has been cheaper to pay the penalty than to stop flaring', 'A penalty works only if it costs more than the alternative.'],
    ['Where does flaring mainly continue?', 'Where gas cannot be carried to buyers', ['Where oil is hard to find', 'Where gas can be sold at a very high price', 'Where penalties are highest'], 'Flaring persists mainly where there are no pipelines or processing plants to take the gas to market.', 'Without pipelines or plants, the gas cannot be sold.'],
  ],
  'v-performance-pay': [
    ['For whom would performance-related pay be most suitable?', 'A fruit picker working alone', ['A nurse in a hospital team', 'A scientist on a long project', 'A teacher who shares a class'], 'where results are easy to measure and largely within the employee’s control', 'Baskets of fruit are easy to count and depend on one person’s effort.'],
    ['Why did the retail chain change its scheme?', 'More customers had complained', ['Sales had fallen', 'Staff had refused the bonuses', 'The bonuses cost too much'], 'sales rose after bonuses were introduced, but customer complaints also increased', 'Half of the bonus was then linked to customer satisfaction.'],
  ],
  'v-automation': [
    ['What does the example of bank tellers show?', 'A job can change without disappearing', ['Machines make more mistakes than people', 'Banks employ more staff than before', 'Customers prefer cash machines'], 'More often, it changes the mix of tasks within a job', 'Tellers counted less cash and did more customer service.'],
    ['Who is said to suffer most in the transition?', 'Older workers where employers are few', ['Young workers who have moved to large cities', 'Staff in customer service', 'People training in new skills'], 'especially older workers in regions with few alternative employers', 'They find it hardest to move to new work.'],
  ],
  'v-wetlands': [
    ['Why are urban wetlands often drained?', 'Their value does not show in land prices', ['They are known to increase flooding downstream', 'They pollute rivers', 'They are easy to replace'], 'their value is not reflected in land prices', 'A developer sees cheap land and not the service that it provides.'],
    ['What do ecologists say about newly created wetlands?', 'Some never work as well as natural ones', ['They attract too many birds', 'They must be built on the same site', 'They cost more than housing'], 'newly created wetlands can take decades to provide the same functions as natural ones, and that some never do', 'Replacing a wetland is slow and may fail.'],
  ],
  'v-standardised-tests': [
    ['On what ground do critics object to the tests?', 'Richer families can pay for coaching', ['The questions differ between schools', 'The tests are marked too strictly', 'School grades are unreliable'], 'test scores also reflect access to coaching, which wealthier families can more easily afford', 'A high score may partly reflect money spent on preparation.'],
    ['Why did some universities bring the tests back?', 'To find able students whose school grades could not be trusted', ['To reduce the number of applications', 'To raise money from test fees', 'To reward the students who had paid for expensive private coaching'], 'they found it harder to identify capable students from schools with unreliable grades', 'A test gave those students a way to show their ability.'],
  ],
  'v-shift-work': [
    ['Why is it hard to say which approach is better?', 'Other things also affect accident rates', ['No company has tried either of them', 'Workers refuse to answer surveys', 'Both approaches cost the same'], 'accident rates also depend on training, equipment and supervision', 'It is difficult to separate the effect of shift length from the rest.'],
    ['Under the second approach, when should the most demanding work be done?', 'Near the start of the shift', ['Just after the last break', 'In the final hours', 'In the middle of the night'], 'schedule demanding tasks earlier in the shift and add rest breaks', 'Risk rises over a long shift, so hard tasks come first.'],
  ],
};

const byId = new Map(verbalGroups.map((g) => [g.id, g]));

export const earlierPassageGroups: QuestionGroup[] = Object.entries(ITEMS).map(([id, items]) => {
  const base = byId.get(id);
  if (!base) throw new Error(`No passage with the id ${id}`);
  return readAgain(base, items);
});
