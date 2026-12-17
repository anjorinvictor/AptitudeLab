// Short passages with four-option questions: the harder ones, which test
// inference, tone and the structure of an argument.

import type { QuestionGroup } from '../../types';
import { read } from './comprehension';

export const readingHard: QuestionGroup[] = [
  read(
    'c-survivors',
    3,
    'The holes that were not there',
    [
      'During the Second World War, American officers studied bombers returning from raids and marked where each had been hit. The wings and body were full of holes, while the engines had few. They proposed adding armour to the parts that had been hit most. The statistician Abraham Wald advised the opposite: protect the engines.',
      'His reasoning was that the officers could examine only the aircraft that had come back. If engines seemed rarely to be hit, it was because bombers hit in the engine did not return. The same error appears whenever we study only those who succeeded. A book about the habits of rich people who left school early tells us nothing about the far greater number with the same habits who stayed poor.',
    ],
    [
      ['Why did few of the returning bombers have damage to the engines?', 'Those hit in the engine had been lost', ['The engines were already well armoured', 'Enemy gunners aimed at the wings', 'The officers forgot to record it'], 'it was because bombers hit in the engine did not return', 'The missing damage was on the missing aircraft.'],
      ['The example of the book is used to show that', 'evidence from successes alone can mislead', ['leaving school early usually leads to great wealth', 'rich people seldom tell the truth', 'habits have no effect on success'], 'The same error appears whenever we study only those who succeeded.', 'The writer objects to the missing comparison, not to the idea that habits may matter.'],
    ],
  ),
  read(
    'c-commons',
    3,
    'Sharing a lake',
    [
      'Suppose that twenty families fish the same lake. Each gains the whole value of every extra fish it takes, while the harm to future catches is spread over all twenty. It therefore pays each family to take a little more, even though everyone can see where this will lead. In 1968 the ecologist Garrett Hardin called this "the tragedy of the commons" and argued that only private ownership or state control could prevent it.',
      'The political scientist Elinor Ostrom was not convinced. She studied fishing grounds, forests and irrigation schemes that had been shared successfully for centuries. The users had set their own limits, watched one another, and punished those who broke the rules, lightly at first. What Hardin had described, she suggested, was not a commons but a place without rules.',
    ],
    [
      ['On which point did Ostrom disagree with Hardin?', 'Whether users can manage a shared resource themselves', ['Whether shared resources can be damaged', 'Whether people act in their own interest', 'Whether forests are more valuable than lakes to the people nearby'], 'The users had set their own limits, watched one another, and punished those who broke the rules, lightly at first.', 'Hardin thought that only private ownership or the state could work. Ostrom found communities that managed without either.'],
      ['According to the first paragraph, why does each family go on taking more fish?', 'The gain is its own but the cost is shared', ['It does not know that stocks are falling', 'It expects the state to replace the fish', 'The other families have told it to do so'], 'Each gains the whole value of every extra fish it takes, while the harm to future catches is spread over all twenty.', 'The passage says that everyone can see where this will lead, so ignorance is not the cause.'],
    ],
  ),
  read(
    'c-correlation',
    3,
    'Umbrellas do not cause rain',
    [
      'A newspaper reports that children who eat breakfast do better at school, and parents conclude that breakfast improves marks. It may do so. But children who eat breakfast are also more likely to come from homes with regular routines and enough money, and either of these could explain the results. To find out, researchers would need to take similar children and decide by chance which of them receive breakfast.',
      'Such trials have been carried out, and they show modest gains, mainly among children who were undernourished to begin with. That is worth knowing. It is also a good deal less exciting than the headline, which is perhaps why it was not reported.',
    ],
    [
      ['Why does the passage recommend choosing children by chance?', 'It makes the groups alike in other respects', ['It reduces the cost of the research', 'It lets parents decide who takes part', 'It guarantees that breakfast will have an effect'], 'take similar children and decide by chance which of them receive breakfast', 'If chance decides, home routine and income should be balanced between the groups.'],
      ['The tone of the final sentence is best described as', 'dryly critical', ['deeply alarmed', 'warmly approving', 'completely neutral'], 'It is also a good deal less exciting than the headline, which is perhaps why it was not reported.', 'The writer quietly mocks newspapers for leaving out a duller but truer result.'],
    ],
  ),
  read(
    'c-sunk-cost',
    3,
    'Money already spent',
    [
      'A company has spent ₦400 million on new software that does not work. Finishing it will cost another ₦300 million. A finished product that does the same job can be bought for ₦120 million. Put in this way, the decision seems easy, yet managers in such cases very often vote to carry on. To stop, they say, would be to waste the ₦400 million.',
      'Economists reply that the ₦400 million has gone whichever choice is made, so it should play no part in the decision. Only future costs and benefits matter. Managers are not simply being foolish, however. A director who abandons a project may have to explain a failure, while one who continues can still hope. The mistake survives because it protects somebody.',
    ],
    [
      ['According to economists, which figures should the managers compare?', '₦300 million and ₦120 million', ['₦400 million and ₦300 million', '₦400 million and ₦120 million', '₦700 million and ₦120 million'], 'Only future costs and benefits matter.', 'The ₦400 million is gone in either case. The future costs are ₦300 million to finish or ₦120 million to buy.'],
      ['What does the writer mean by "The mistake survives because it protects somebody"?', 'Continuing spares the decision-maker from admitting failure', ['Staff would lose their jobs if the project was stopped early', 'The software protects the company’s data', 'Economists benefit from failed projects'], 'A director who abandons a project may have to explain a failure, while one who continues can still hope.', 'The person protected is the director, who avoids having to explain a failure.'],
    ],
  ),
  read(
    'c-goodhart',
    3,
    'When the measure becomes the target',
    [
      'A call centre decided to judge its staff by the number of calls that each one finished in an hour. The figure improved at once. Within a month, so did the number of customers calling back, because agents had begun to end difficult calls before the problem was solved. The measure had looked sensible while nobody was trying to raise it.',
      'This pattern has a name, Goodhart’s law: when a measure becomes a target, it ceases to be a good measure. The answer is not to stop measuring. The call centre now looks at several figures together, including how often a problem is settled in one call, and listens to a sample of recordings. It is harder to improve all of these at once without actually doing the job well.',
    ],
    [
      ['Why did more customers call back?', 'Their problems had not been dealt with', ['The lines were less busy than before', 'Agents had asked them to do so', 'They wanted to praise the faster service'], 'agents had begun to end difficult calls before the problem was solved', 'Calls were finished quickly but not solved, so people rang again.'],
      ['Why is it useful to look at several figures together?', 'It is hard to improve them all by cheating', ['It makes each of the figures more accurate by itself', 'It gives managers more work to do', 'It allows calls to be shorter'], 'It is harder to improve all of these at once without actually doing the job well.', 'One figure can be pushed up by a trick. Raising all of them takes good work.'],
    ],
  ),
  read(
    'c-curse-of-knowledge',
    3,
    'The trouble with experts',
    [
      'In one experiment, people tapped out the rhythm of well-known songs on a table while listeners tried to name them. The tappers expected listeners to recognise about half of the songs. In fact they recognised about one in forty. The tappers could not help hearing the tune in their own heads, and could not imagine what it was like to hear only the knocks.',
      'Experts suffer from the same difficulty. Having known something for years, they forget what it was like not to know it, so they leave out steps, use terms without explaining them, and are puzzled when beginners look lost. This is why a student who learned a topic last week is sometimes a better teacher of it than the professor who discovered it.',
    ],
    [
      ['What does the tapping experiment show?', 'People overestimate what others can follow', ['Most people have a poor sense of rhythm', 'Songs are easier to recognise than speech', 'Listeners do not pay attention'], 'The tappers expected listeners to recognise about half of the songs.', 'They expected half and got one in forty, because they could hear the tune and the listeners could not.'],
      ['Why might a recent learner teach better than a professor?', 'The learner remembers what was confusing', ['The learner knows more facts', 'The professor dislikes teaching', 'The professor’s knowledge is out of date'], 'they forget what it was like not to know it', 'Someone who has just learned a topic still remembers not knowing it.'],
    ],
  ),
  read(
    'c-choice',
    3,
    'Twenty-four jams',
    [
      'In a famous study, shoppers were offered a tasting table with either six kinds of jam or twenty-four. The larger table drew more people, but those who had seen only six jams were about ten times as likely to buy one. The result has been quoted ever since as proof that too much choice paralyses us.',
      'It is less often mentioned that other researchers have tried to repeat the finding, with very mixed results. When dozens of such experiments were combined, the average effect of having more options was close to zero. Choice seems to overwhelm people in particular circumstances, for instance when the options are hard to compare or when they do not know what they want. A vegetarian in a restaurant, by contrast, may be glad of a long menu.',
    ],
    [
      ['What is the writer’s attitude to the jam study?', 'Its result has been applied too widely', ['Its result was invented', 'It proves that shops should sell less', 'It deserves to be better known'], 'the average effect of having more options was close to zero', 'The writer does not call the study false, but shows that it does not hold everywhere.'],
      ['Why is the vegetarian mentioned?', 'As a case in which more choice helps', ['As a person who cannot make decisions', 'As an example of a shopper in the study', 'As proof that restaurants waste food'], 'A vegetarian in a restaurant, by contrast, may be glad of a long menu.', '"By contrast" sets this case against those in which choice overwhelms.'],
    ],
  ),
  read(
    'c-peer-review',
    3,
    'Who checks the scientists?',
    [
      'Before a scientific paper is published, it is usually sent to two or three specialists who judge whether the work is sound. This is peer review, and it is often described as the quality stamp of science. It deserves some of that praise. It catches obvious errors and encourages authors to write more clearly.',
      'It was never designed to do more. Reviewers rarely see the original data, do not repeat the experiment, and are seldom paid for their time. A careful fraud will usually pass. The real test begins after publication, when other teams try to build on the result and find that it holds or that it does not. A single reviewed paper is therefore best read as a serious suggestion rather than as a settled fact.',
    ],
    [
      ['According to the writer, when is a finding properly tested?', 'When other teams rely on it in their own work', ['When reviewers approve it', 'When its authors repeat the experiment and agree again', 'When newspapers report it'], 'The real test begins after publication, when other teams try to build on the result and find that it holds or that it does not.', 'Review is only a first filter. Later use by others is the real test.'],
      ['Which statement would the writer most likely accept?', 'Peer review is useful but limited', ['Peer review should be abolished', 'Reviewed papers can be taken as fact', 'Most scientists are dishonest'], 'It deserves some of that praise.', 'The writer gives peer review some credit and then lists what it cannot do.'],
    ],
  ),
  read(
    'c-average',
    3,
    'The trouble with the average',
    [
      'Ten people sit in a canteen, each earning ₦200,000 a month. A company chairman who earns ₦20 million walks in. The average income in the room is now about ₦2 million, although nobody in it earns anything like that amount. The median, the income of the person in the middle, has not moved from ₦200,000.',
      'Neither figure is wrong. They answer different questions. If the canteen wanted to know how much money it might raise from the people inside, the average would be useful. If it wanted to set a price that most of them could afford, the median would be the better guide. Trouble starts when a speaker chooses whichever figure suits the argument and does not say which one it is.',
    ],
    [
      ['Why did the median stay the same when the chairman arrived?', 'The person in the middle still earned ₦200,000', ['The chairman’s income was left out', 'The average cancelled out the change', 'There were too few people in the room to calculate it'], 'The median, the income of the person in the middle, has not moved from ₦200,000.', 'With eleven people, the sixth in order still earns ₦200,000.'],
      ['Which practice does the writer criticise?', 'Failing to state which figure is being used', ['Using the average to set prices', 'Calculating the median of a small group', 'Comparing the incomes of rich and poor'], 'a speaker chooses whichever figure suits the argument and does not say which one it is', 'Both figures are valid. Hiding the choice between them is the fault.'],
    ],
  ),
  read(
    'c-eyewitness',
    3,
    'I saw it with my own eyes',
    [
      'Memory is commonly imagined as a recording that can be played back. Experiments suggest that it is closer to a story we retell. In one, people who had watched a film of a car accident were asked how fast the cars were going when they "smashed" into each other. Others were asked the same question with the word "hit". The first group gave higher speeds, and a week later more of them remembered broken glass. There had been none.',
      'The witnesses were not lying. Each time we recall an event we rebuild it, and new details can slip in unnoticed. Being certain is no protection: confident witnesses are more convincing to juries, but confidence expressed months later says little about accuracy.',
    ],
    [
      ['What does the broken glass show?', 'A question can alter what people remember', ['The film was badly made', 'Fast cars cause much worse accidents than slow ones', 'Witnesses like to exaggerate'], 'The first group gave higher speeds, and a week later more of them remembered broken glass. There had been none.', 'The only difference was one word in the question, yet it changed their memories.'],
      ['What can be inferred about a witness who is very sure in court?', 'The witness may still be mistaken', ['The witness is probably lying', 'The witness must be believed', 'The witness has a better memory than others'], 'confidence expressed months later says little about accuracy', 'Certainty persuades juries but is not evidence of being right.'],
    ],
  ),
  read(
    'c-rebound',
    3,
    'The efficiency trap',
    [
      'In 1865 the economist William Stanley Jevons noticed something odd. Steam engines had become far more efficient, yet Britain was burning more coal than ever. Cheaper power had made it worthwhile to use engines in places where they had never been used before. Efficiency had increased the demand that it was expected to reduce.',
      'Something similar can happen at home. A family that buys an efficient air conditioner may run it for longer, because each hour costs less. Researchers call this the rebound effect. In most cases it cancels only part of the saving, not all of it, so efficiency is still worth having. But governments that count the full saving in advance, without allowing for what people will do next, are likely to be disappointed.',
    ],
    [
      ['Why did coal use rise as engines improved?', 'Engines were put to many more uses', ['Coal became harder to find', 'The new engines wasted more heat', 'Factories refused to replace old engines'], 'Cheaper power had made it worthwhile to use engines in places where they had never been used before.', 'Lower running costs spread engines into new places, and the total use of coal grew.'],
      ['What does the writer conclude about efficiency?', 'It helps, but by less than is often claimed', ['It always leads to greater waste', 'It should be left to private companies', 'It removes the need for new power stations'], 'In most cases it cancels only part of the saving, not all of it, so efficiency is still worth having.', 'The rebound takes back some of the saving. The rest remains.'],
    ],
  ),
  read(
    'c-maintenance',
    3,
    'Nobody cuts a ribbon for a repair',
    [
      'New roads are opened by ministers, with cameras present. No one is photographed filling a crack. Yet engineers have shown repeatedly that a naira spent on sealing a road in time saves several naira on rebuilding it later. Water gets into small cracks, the base softens, and what could have been mended in an afternoon becomes a year’s work.',
      'The neglect is not a matter of ignorance. Maintenance has no birthday. Its success is an absence, a bridge that did not fall and a pump that did not fail, and absences win few votes. Some countries have tried to get round the problem by paying for road repairs from a separate fund that politicians cannot easily move to other uses. Where such funds have been protected, roads have lasted longer.',
    ],
    [
      ['What does the writer mean by "Its success is an absence"?', 'Good maintenance means that nothing goes wrong', ['Maintenance is rarely carried out', 'Politicians stay away from the places where repairs are made', 'Money for repairs is often missing'], 'Its success is an absence, a bridge that did not fall and a pump that did not fail', 'The examples are failures that did not happen, and these go unnoticed.'],
      ['Why is a separate fund suggested?', 'It keeps repair money from being diverted', ['It raises more money than taxes do', 'It allows ministers to open more roads', 'It teaches engineers to work faster'], 'a separate fund that politicians cannot easily move to other uses', 'The point of separating the money is to protect it.'],
    ],
  ),
  read(
    'c-free-trial',
    3,
    'Nothing to pay today',
    [
      'A free trial looks like a gift from a company to its customer. The terms usually tell a different story. Card details are taken at the start, the trial turns into a paid subscription unless it is cancelled, and the button for cancelling is a good deal harder to find than the one for joining. The company is relying less on your pleasure in the product than on your forgetting the date.',
      'It is a sound bet. In one survey, people guessed that they spent about ₦12,000 a month on subscriptions. When their bank records were checked, the true figure was more than twice as much. Several countries now require firms to send a reminder before the first payment and to make leaving as easy as joining. The firms protested loudly, which perhaps tells you how much the forgetting was worth.',
    ],
    [
      ['According to the writer, what do companies offering free trials chiefly depend on?', 'Customers failing to cancel', ['Customers enjoying the product', 'Customers recommending it to friends', 'Customers comparing prices'], 'The company is relying less on your pleasure in the product than on your forgetting the date.', 'The sentence sets aside pleasure in the product and points to forgetting.'],
      ['What does the writer suggest by mentioning the firms’ protest?', 'They earned a lot from people who forgot', ['They thought that the law was unclear', 'They already sent reminders', 'They planned to leave those countries'], 'The firms protested loudly, which perhaps tells you how much the forgetting was worth.', 'Strong protest suggests that a large income was at risk.'],
    ],
  ),
  read(
    'c-crowds',
    3,
    'The wisdom of the crowd',
    [
      'In 1906 the scientist Francis Galton visited a country fair where some eight hundred people paid to guess the weight of an ox. Individual guesses varied widely. When Galton worked out the middle guess, it was within one per cent of the true weight, closer than most of the individual entries. Errors in one direction had been cancelled by errors in the other.',
      'The trick works only under certain conditions. The guessers must know something about the matter, and they must guess independently. Once people hear one another’s answers, they drift together, and their errors no longer cancel out. This is worth remembering in a committee. If the chairman speaks first, the committee may contain twelve people but only one opinion.',
    ],
    [
      ['Why was the middle guess so accurate?', 'High and low errors balanced each other', ['Most people guessed the exact weight', 'Galton removed the worst guesses', 'The guessers had discussed their answers'], 'Errors in one direction had been cancelled by errors in the other.', 'Some guessed too high and some too low, and the errors cancelled out.'],
      ['What advice for chairmen follows from the passage?', 'Let the others give their views first', ['Keep the committee as small as possible', 'State your opinion clearly at the start', 'Ask members to agree before the meeting'], 'If the chairman speaks first, the committee may contain twelve people but only one opinion.', 'Speaking last keeps the other opinions independent.'],
    ],
  ),
  read(
    'c-blame',
    3,
    'Who gave the wrong drug?',
    [
      'A nurse gives a patient the wrong drug. The simple response is to dismiss her. An investigator, however, finds that the two drugs come in almost identical boxes, that they are kept on the same shelf, and that she was ten hours into a shift covering for two absent colleagues. Dismiss her, and the next nurse will find the same boxes on the same shelf.',
      'This does not mean that nobody is ever at fault. An employee who ignores a clear rule to save time is in a different position from one who makes an honest slip. Organisations that cannot tell the two apart tend to go wrong in one of two ways. If they punish every error, staff hide their mistakes. If they excuse everything, standards fall and careful workers lose heart.',
    ],
    [
      ['Why does the writer say that dismissing the nurse is not enough?', 'The conditions that led to the error would remain', ['She was the most experienced nurse', 'The patient recovered and had not been seriously harmed', 'The investigator had made a mistake'], 'Dismiss her, and the next nurse will find the same boxes on the same shelf.', 'The cause lies partly in the boxes, the shelf and the long shift.'],
      ['Which approach does the passage support?', 'Treating honest slips and rule-breaking differently', ['Punishing every error in the same way', 'Excusing staff who work long shifts', 'Leaving all decisions about discipline to outside investigators'], 'An employee who ignores a clear rule to save time is in a different position from one who makes an honest slip.', 'Both punishing everything and excusing everything are described as mistakes.'],
    ],
  ),
  read(
    'c-risk',
    3,
    'Afraid of the wrong things',
    [
      'After a plane crash, some travellers decide to go by road instead. On most routes this is the more dangerous choice. Kilometre for kilometre, a car journey is many times more likely to end in death than a flight with a large airline. But fear does not deal in kilometres. It responds to how easily we can picture a disaster, and a crash that fills every screen for a week is very easy to picture.',
      'We also fear risks that we do not control more than those that we do, or think we do. The driver holds the steering wheel; the passenger in seat 22C holds a cup of tea. None of this is stupid. It is how minds work. The danger comes when public money follows the fear and not the figures.',
    ],
    [
      ['Why does the writer mention the cup of tea?', 'To show that the air passenger has no control', ['To suggest that flying is more comfortable than driving', 'To describe careless behaviour', 'To show that flights are long'], 'We also fear risks that we do not control more than those that we do, or think we do.', 'The driver can steer, while the passenger can do nothing about the flight.'],
      ['What concerns the writer most?', 'Spending decisions based on fear and not on evidence', ['The safety record of large airlines', 'The foolishness of travellers who are nervous about flying', 'The cost of building safer roads'], 'The danger comes when public money follows the fear and not the figures.', 'The last sentence says where the danger lies. The writer has just said that the fear itself is not stupid.'],
    ],
  ),
  read(
    'c-translation',
    3,
    'Lost and found in translation',
    [
      'People speak of what is "lost in translation" as if a text were water carried in a leaking bucket. Something is certainly lost. A pun seldom survives, and a proverb that makes an Igbo grandmother smile may puzzle a reader in Oslo. But the picture assumes that a translation is only a copy, to be judged by how little has been spilled.',
      'Good translators make choices that the author never faced. Should a greeting that asks after someone’s farm be translated word for word, or replaced by "How are you"? The first keeps the village and stops the reader; the second lets the reader pass and loses the village. There is no correct answer, only a decision, and a book may be fortunate enough to find a translator who decides well.',
    ],
    [
      ['What is the writer’s objection to the picture of the leaking bucket?', 'It treats translation as mere copying', ['It exaggerates how much is lost on the way', 'It is unfair to readers in Oslo', 'It applies only to proverbs'], 'the picture assumes that a translation is only a copy, to be judged by how little has been spilled', 'The writer accepts that something is lost but says that translators also make creative decisions.'],
      ['What is meant by "lets the reader pass and loses the village"?', 'It reads easily but hides the local culture', ['It is accurate but hard to read', 'It shortens the text', 'It moves the story to a different country'], 'The first keeps the village and stops the reader; the second lets the reader pass and loses the village.', '"How are you" is smooth to read, but the farm, and the way of life it stands for, has gone.'],
    ],
  ),
  read(
    'c-local-content',
    3,
    'Made here, bought here',
    [
      'Countries that produce oil often pass laws requiring companies to use local firms and workers. The case for such laws is strong. Without them, most of the money spent on a project may go straight back out of the country in payments to foreign suppliers, leaving little behind except a hole in the ground. Nigeria’s Act of 2010 is credited with moving welding, fabrication and engineering work into the country.',
      'The same laws can also be misused. If the minimum local share is set higher than local firms can deliver, projects are delayed, or a "local" company is set up that does little but pass the order to a foreign one for a fee. The laws work best when the targets rise step by step with training, and when somebody checks what the company behind the name really does.',
    ],
    [
      ['What problem does the writer describe in the second paragraph?', 'Firms that are local in name only', ['Workers who refuse to be trained', 'Foreign firms that pay higher wages', 'Laws that set no targets at all'], 'a "local" company is set up that does little but pass the order to a foreign one for a fee', 'The quotation marks around "local" show that the writer doubts the label.'],
      ['Which best describes the writer’s position on local content laws?', 'In favour, provided they are realistic and checked', ['Opposed, because they delay projects', 'In favour, whatever the targets', 'Undecided, because there is no evidence on either side so far'], 'The laws work best when the targets rise step by step with training, and when somebody checks what the company behind the name really does.', 'The case for them is called strong, and conditions for success are then given.'],
    ],
  ),
  read(
    'c-redundancy',
    3,
    'Two is not always twice as safe',
    [
      'If one pump fails once in a hundred days, two pumps side by side should both fail on the same day only once in ten thousand. This is the reasoning behind redundancy, the practice of fitting more than is needed. It is sound as long as the two failures have nothing to do with each other.',
      'Often they do. Both pumps may have come from the same faulty batch, draw power from the same cable, or be serviced by the same tired technician, who makes the same mistake twice. Engineers call these common-cause failures. At Fukushima in 2011 there were several backup generators, most of them low down in buildings close to the sea, and a single wave reached them. Real redundancy means backups that differ, not merely backups that are many.',
    ],
    [
      ['On what condition does the "ten thousand" figure depend?', 'The pumps must fail independently of each other', ['The pumps must be of the same make', 'The pumps must be serviced together by the same engineer', 'The pumps must run at the same time'], 'It is sound as long as the two failures have nothing to do with each other.', 'Multiplying the two chances is valid only if one failure does not affect the other.'],
      ['Which plan best follows the writer’s advice?', 'One electric pump and one diesel pump in separate buildings', ['Two identical pumps on the same cable', 'Three new pumps from the same reliable supplier in one locked room', 'One larger pump in place of two'], 'Real redundancy means backups that differ, not merely backups that are many.', 'Different power sources and places make it unlikely that one event will stop both.'],
    ],
  ),
  read(
    'c-defaults',
    3,
    'The box that is already ticked',
    [
      'In some countries, adults are treated as willing to donate their organs unless they say otherwise. In others they must sign up. The proportion registered is often above ninety per cent in the first group and below thirty in the second, although surveys find similar attitudes in both. Most people, it seems, simply leave the box as they find it.',
      'It is tempting to conclude that governments need only change the default. But a name on a register is not a transplant. Doctors still usually consult the family, and families who never heard the dead person mention the subject often refuse. Spain, which has one of the highest donation rates in the world, gives much of the credit to specially trained staff in its hospitals and not to the wording of its law.',
    ],
    [
      ['What explains the difference in registration between the two groups?', 'People tend to accept whatever is set for them', ['People in the first group are more generous', 'People in the second group distrust doctors', 'People in the first group are better informed'], 'Most people, it seems, simply leave the box as they find it.', 'Attitudes are similar in both groups. What differs is the default.'],
      ['Why is Spain mentioned?', 'To suggest that trained staff matter more than the default', ['To show that families always agree', 'To prove that the law alone is enough', 'To give an example of a country with a very low donation rate'], 'gives much of the credit to specially trained staff in its hospitals and not to the wording of its law', 'Spain supports the point that changing the default is not enough.'],
    ],
  ),
  read(
    'c-reserves',
    3,
    'How much oil is left?',
    [
      'In 1980 the world was said to have about thirty years of oil left. Four decades of heavy use later, the figure was nearer fifty. No miracle had taken place. The word "reserves" does not mean all the oil in the ground. It means the oil that is known, and that can be produced at a profit with present methods and at present prices.',
      'Reserves therefore grow when prices rise, when drilling improves, or when companies look harder, and shrink when the opposite happens. Dividing them by yearly use gives a number that sounds like a countdown but is nothing of the kind. It does not follow that oil will last for ever. The limit, however, may be reached because people stop wanting it and not because they run out.',
    ],
    [
      ['Why can reserves increase while oil is being used?', 'More oil becomes worth producing', ['New oil forms quickly underground', 'Countries use less oil each year', 'Earlier figures included all oil in the ground'], 'It means the oil that is known, and that can be produced at a profit with present methods and at present prices.', 'Higher prices, better drilling and exploration bring more oil within the definition.'],
      ['What does the writer suggest in the last sentence?', 'Demand may end before the supply does', ['Oil will last for ever', 'Oil will run out in fifty years', 'People should use oil more quickly'], 'The limit, however, may be reached because people stop wanting it and not because they run out.', 'The end of oil use may come from falling demand.'],
    ],
  ),
  read(
    'c-peak-performance',
    3,
    'The second album',
    [
      'A young footballer has a brilliant season, appears on the cover of a magazine, and then plays badly. Fans speak of the curse of the cover. The truth is duller. A brilliant season is usually a mixture of skill and good luck, and luck does not repeat itself on request. The next season is likely to be nearer the player’s normal level, with or without a magazine.',
      'Statisticians call this regression to the mean, and it misleads people who ought to know better. A flight instructor noticed that pilots he shouted at after a bad landing usually improved, while those he praised for a good one usually did worse. He concluded that shouting works. The pilots would most likely have done both things if he had said nothing at all.',
    ],
    [
      ['What is the real reason for the "curse of the cover"?', 'Exceptional results are partly due to luck', ['Fame makes players lazy', 'Opponents study the player more closely', 'Magazines choose players who are injured'], 'A brilliant season is usually a mixture of skill and good luck, and luck does not repeat itself on request.', 'When the luck fades, results fall back towards normal.'],
      ['What was wrong with the instructor’s conclusion?', 'The change would probably have happened anyway', ['He did not shout loudly enough', 'He praised the wrong pilots', 'He watched too few landings by day and too many by night'], 'The pilots would most likely have done both things if he had said nothing at all.', 'A very bad or very good landing tends to be followed by a more ordinary one.'],
    ],
  ),
  read(
    'c-language-change',
    3,
    'The decline of everything',
    [
      'Complaints that the young are ruining the language are very old. In 1712 Jonathan Swift was outraged by the word "mob", a lazy shortening of a Latin phrase, and wanted an official body to put a stop to such things. Today "mob" offends nobody, and Swift’s own spelling would lose marks in an examination.',
      'Every generation learns the language of its parents and then alters it, and the alterations are noticed first by those who are no longer young. This does not mean that anything goes. A lawyer who writes a contract in the style of a text message is making a mistake, but it is a mistake about the occasion and not about English. Rules exist. What they do not do is stand still.',
    ],
    [
      ['Why does the writer mention Swift’s spelling?', 'To show that his own usage has gone out of date too', ['To prove that he was badly educated', 'To explain where the word "mob" came from and what it meant', 'To argue that spelling is unimportant'], 'Swift’s own spelling would lose marks in an examination', 'The man who complained about change wrote in a way that has since changed.'],
      ['What is the lawyer’s mistake?', 'Using a style that does not suit the situation', ['Using words that are not English', 'Using rules that are too old', 'Using a phrase borrowed from Latin that few people understand'], 'it is a mistake about the occasion and not about English', 'Text-message style is fine among friends but wrong in a contract.'],
    ],
  ),
  read(
    'c-sugar-tax',
    3,
    'Taxing sweetness',
    [
      'More than a hundred countries and territories now tax sugary drinks. The usual aim is to make them dearer so that people drink fewer of them. Studies in several countries have found that sales do fall, typically by around a tenth after a price rise of similar size, and that the fall is greatest in poorer households.',
      'Opponents call the tax unfair for that very reason: it takes a larger share of a small income than of a large one. Supporters answer that poorer people also suffer most from diabetes and so have the most to gain. A third argument gets less attention. Where the tax depends on how much sugar a drink contains, manufacturers have often changed the recipe. In Britain this removed more sugar from the national diet than any change in what people chose to buy.',
    ],
    [
      ['On what fact do opponents and supporters agree?', 'The tax affects poorer people the most', ['The tax has no effect on sales', 'The tax raises too little money', 'The tax should be based on price and not on sugar'], 'Opponents call the tax unfair for that very reason', 'Both accept that poorer households are affected most. They disagree about whether this is a burden or a benefit.'],
      ['What was notable about the British tax?', 'It persuaded manufacturers to use less sugar', ['It was much lower than the taxes in other countries', 'It stopped people from buying drinks', 'It was paid only by large companies'], 'Where the tax depends on how much sugar a drink contains, manufacturers have often changed the recipe.', 'Most of the reduction came from new recipes and not from new buying habits.'],
    ],
  ),
  read(
    'c-silence',
    3,
    'Saying nothing',
    [
      'Inexperienced negotiators fear silence. They name a price, hear nothing, and within seconds begin to lower it, bidding against themselves. The other side need not have objected at all. It may only have been thinking.',
      'Researchers who studied recorded negotiations found that pauses of three seconds or more often came just before a breakthrough, when one party suggested something that had not been on the table. Contrary to a popular belief, the silences did not work by making the other side uncomfortable. They worked because the person who stayed silent was using the time to think. Those who were told to pause in order to think did better than those who were told to hide their emotions.',
    ],
    [
      ['What is meant by "bidding against themselves"?', 'Improving an offer that nobody has rejected', ['Competing with members of their own team', 'Raising the price to seem confident', 'Arguing with themselves aloud'], 'They name a price, hear nothing, and within seconds begin to lower it', 'They cut their own price although the other side has not objected.'],
      ['According to the research, why were pauses useful?', 'They gave the silent person time to think', ['They made the other side nervous', 'They hid the speaker’s emotions', 'They brought the negotiation to an end much sooner'], 'They worked because the person who stayed silent was using the time to think.', 'The passage rejects the popular belief about making the other side uncomfortable.'],
    ],
  ),
  read(
    'c-density',
    3,
    'Crowded and green',
    [
      'Ask people to picture an environmentally friendly life and they will often describe a cottage with a vegetable garden. The figures point the other way. A person living in a dense city typically causes lower emissions than someone with the same income in a spread-out suburb, because flats share walls, journeys are short, and buses have enough passengers to run often.',
      'This is an argument for density and not for crowding. A dense district of six-storey buildings with parks and drains is one thing. Ten people to a room with one tap between fifty families is another, and its small footprint is a sign of poverty and not of good planning. The task for fast-growing cities is to have the first without the second.',
    ],
    [
      ['Why does the writer add the words "with the same income"?', 'Emissions also depend on how rich people are', ['City dwellers usually earn less', 'Suburbs are cheaper to live in', 'Income makes no difference to the emissions of a city'], 'lower emissions than someone with the same income in a spread-out suburb', 'Comparing people of equal income separates the effect of place from the effect of wealth.'],
      ['What distinction is drawn in the second paragraph?', 'Between well-planned density and overcrowding', ['Between old cities and new ones', 'Between parks and gardens', 'Between public housing and homes that are privately owned'], 'This is an argument for density and not for crowding.', 'Both have a small footprint, but only one is good planning.'],
    ],
  ),
  read(
    'c-great-men',
    3,
    'Would it have happened anyway?',
    [
      'The telephone, the light bulb and the theory of evolution by natural selection have something in common. In each case, two or more people reached the idea at about the same time, without working together. Charles Darwin hurried to publish only after Alfred Russel Wallace sent him an essay that contained his own theory.',
      'Such cases are so common that some historians see inventors less as creators than as the first through a door that was already open. Once the necessary parts exist, somebody will put them together. The view is a useful cure for hero worship, but it can be carried too far. Doors may stay open for a long time. Wheels were in use for thousands of years before anyone put them on a suitcase.',
    ],
    [
      ['What do the three examples in the first sentence have in common?', 'More than one person arrived at each idea', ['Each was stolen from its real inventor', 'Each was rejected at first', 'Each made its inventor rich'], 'two or more people reached the idea at about the same time, without working together', 'The passage states this in the second sentence.'],
      ['Why does the writer mention suitcases?', 'To show that an obvious idea can be missed for a long time', ['To show that all inventions are simple', 'To prove that wheels were invented twice', 'To support the view that individual inventors do not matter at all'], 'Doors may stay open for a long time.', 'The example limits the theory: having all the parts does not guarantee that somebody will soon combine them.'],
    ],
  ),
  read(
    'c-unpaid-work',
    3,
    'Work that nobody counts',
    [
      'If a man marries his housekeeper, economists used to joke, national income falls. While she was paid, her cooking and cleaning were counted. Once they are married, the same work is done for nothing and disappears from the figures. The joke is dated, but the gap is real. Gross domestic product measures what is bought and sold, so hours spent fetching water, raising children or nursing the old do not appear in it.',
      'This matters for more than fairness. A government that closes a clinic may report a saving, when in fact the work has only been moved to daughters and grandmothers who are not on any payroll. Surveys of how people spend their time can show what has happened. They are cheap by the standards of official statistics, and still rare.',
    ],
    [
      ['What point does the joke make?', 'The same work is counted only if it is paid for', ['Marriage makes people work less', 'Housekeepers are paid too little', 'Economists do not understand how families really live'], 'Once they are married, the same work is done for nothing and disappears from the figures.', 'The work has not changed, but without pay it is no longer counted.'],
      ['Why might the saving from closing a clinic be misleading?', 'The care continues, but without pay', ['The building still has to be maintained', 'The staff will claim compensation', 'Patients will travel to other countries'], 'the work has only been moved to daughters and grandmothers who are not on any payroll', 'The cost has been shifted, not removed.'],
    ],
  ),
  read(
    'c-cobra',
    3,
    'A reward for snakes',
    [
      'There is a story, possibly invented, that officials in colonial Delhi once offered a payment for every dead cobra. People began to breed cobras to collect the money. When the officials discovered this they cancelled the payment, the breeders set their snakes free, and the city ended up with more cobras than before.',
      'Better documented cases are easy to find. In Hanoi in 1902, rat catchers were paid for each tail they handed in, and rats without tails were soon seen running in the streets, left alive to breed. Nobody in these stories is behaving irrationally. They are doing precisely what they were paid to do. The fault lies in paying for something that is easy to count in place of the thing that is wanted.',
    ],
    [
      ['Why did the rat catchers leave the rats alive?', 'Living rats would produce more tails', ['They were afraid of disease', 'They were paid only for living rats', 'Killing animals was against the law'], 'rats without tails were soon seen running in the streets, left alive to breed', 'More rats meant more tails and more money.'],
      ['Which scheme would be most likely to repeat the mistake?', 'Paying programmers for each error they fix in their own code', ['Paying farmers for the crops they sell', 'Paying drivers a fixed monthly salary', 'Paying cleaners only after the whole building has been inspected'], 'The fault lies in paying for something that is easy to count in place of the thing that is wanted.', 'Programmers could create errors and then be paid to fix them, like the breeders with their cobras.'],
    ],
  ),
  read(
    'c-archive',
    3,
    'What the records leave out',
    [
      'Historians depend on what was written down and on what survived, and neither is a fair sample of the past. Tax collectors kept better records than farmers did. A merchant’s letters were saved because he was rich, while his porter’s opinions, if anybody asked for them, were not. A historian who trusts the archive completely will describe the past as it looked from the office window.',
      'There are ways to see further. Court records preserve the voices of people who could not write. Songs, place names and the remains of meals all carry evidence. Oral traditions, once dismissed as unreliable, have in several cases been confirmed by excavation. They have their own distortions, of course. But so has a tax roll, and nobody has ever proposed throwing those away.',
    ],
    [
      ['What does "as it looked from the office window" suggest?', 'A view limited to people in authority', ['A view based on careful observation', 'A view shared by ordinary farmers', 'A view of recent events only'], 'Tax collectors kept better records than farmers did.', 'Most records were made by officials and the rich, so the past is seen from their position.'],
      ['What is the writer’s argument about oral traditions?', 'They deserve the same critical use as written records', ['They are more reliable than anything that was written down', 'They should be ignored unless excavated', 'They contain no errors'], 'They have their own distortions, of course. But so has a tax roll, and nobody has ever proposed throwing those away.', 'Both kinds of evidence are imperfect, and both are useful.'],
    ],
  ),
];
