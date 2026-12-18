// The topic of each question, for the weak areas on the results page and the
// practice sets built from them. Quick chart and abstract questions carry
// their topic; the rest are worked out here from the question itself.

import type { Question, QuestionGroup } from '../types';
import { NUM, READING, STATEMENT_TOPICS } from '../data/topicNames';

/** Data-set questions, by the formula they use or, failing that, their wording. */
function dataSetTopic(q: Question): string {
  const f = q.formula ?? '';
  const p = q.prompt;
  const text = `${f} ${p}`;
  if (/highest common factor|\bratio\b/i.test(text)) return NUM.ratio;
  // "Average spend" in a revenue sum is a money question, not an average.
  if (/\baverage\b|\bmean\b/i.test(text) && !/average (spend|sale)|on average/i.test(text)) return NUM.average;
  if (/^(Interest|Value after|Population after|Next year|Last year|New (cost|value|price)|\d{4} spend)\b|percentage (change|difference)|\(1 \+|÷ \(1/i.test(f)) return NUM.change;
  if ((/^(Cost|Revenue|Profit|Naira|Pounds|US dollars|Cedis|Return|Value|Sales value|Units|Shares|Loss|Gain|Fuel( efficiency)?)\b[^=]*=/i.test(f) && !/× 100/.test(f)) || /^Convert/i.test(f)) return NUM.money;
  if (/× 100|\bshare\b|percentage|margin|%/i.test(f)) return NUM.percent;
  if (/rose by \d|fell by \d|cut by \d|increased .* by \d|halved|budget (be|increase)/i.test(p)) return NUM.change;
  if (/what percentage|per cent|%/i.test(p)) return NUM.percent;
  if (/exchange rate|\bfee\b|commission|VAT|interest|lender|borrow|loan|US dollar|in naira|pounds|euro|cedis|\brand\b|\bcost of\b/i.test(p)) return NUM.money;
  return NUM.read;
}

/** One-question reading passages, by what the question asks the reader to do. */
const READING_RULES: [RegExp, string][] = [
  [/as used in|most nearly means|closest in meaning|\bmean(s|t)? (by|to)\b|what is meant by|what does it mean|what does the (last|first) sentence mean|what does (the (phrase|word|term|expression) )?"[^"]+" (suggest|mean)/i, READING.words],
  // A case to settle with the passage's rules or advice: "A passenger has no ticket. What should they do?"
  [/^(a|an) [^?]+\.\s|^(twelve|for \d+|if) |which of these (people|repairs|times)|which (action|set of placements|scheme|plan|comment) would|would break|break the (policy|rules)|would be (free|refused)|be refused|best (follows|suited)|most suitable|most directly help|fits the advice|follows from the passage|what should (they|he|she|the \w+) do|when (could|would|can) (a|an|the)\b|at what time could|on which journey|who (would|may) be|how much a month|how many (may|would|could)|in which (city|job|town)|for (which|whom) [^?]+ (most|best)|where in the|what (may|will) happen to (a|an|owners)/i, READING.apply],
  [/main (point|idea|aim|message|lesson|claim)|sums? up|summar|purpose of (the|this) (passage|text|notice|article)|writer's purpose|best title|title for|mainly about|chiefly about|lesson does|point does the (joke|story)|why (does|did) the (writer|passage|author) (mention|include|give|describe|use|refer|compare|end|begin|start|quote|tell|add)\b|why (is|are|was|were) [^?]+ mentioned|what does the (example|last|first|final)\b[^?]*\b(show|draw|illustrate)|example of [^?]+ (show|is used)|is used to show|illustrate|have in common|contrast does|distinction is drawn|what does the [^?]+ (experiment|crash|glass) show/i, READING.purpose],
  [/writer's (view|opinion|attitude|tone|feeling|position|argument|objection|claim|conclusion)|passage's view|the writer (think|believe|feel|seem|argue|warn|hope|want|regard|consider|prefer|agree|criticis|respond|support|object|conclude)|concerns the writer|\btone\b|approach does the passage support|best describes the writer/i, READING.view],
  [/^why (is|are|was|were) [^?]+ suggested/i, READING.reasons],
  [/infer|impl(y|ies|ied)|suggest|most likely|probably|conclude|\bmight\b|why (would|could|may)\b|best describes|can be said of/i, READING.infer],
  [/^why\b|\breason\b|\bbecause\b|^what (makes|causes|caused|explains|led to)|attribute|how did [^?]+ explain|what has caused/i, READING.reasons],
];
const readingTopic = (prompt: string) => READING_RULES.find(([re]) => re.test(prompt.replace(/[’‘]/g, "'").replace(/[“”]/g, '"')))?.[1] ?? READING.details;

/** The skill a question tests, as shown on the results page. */
export function topicOf(q: Question, group: QuestionGroup): string {
  if (q.topic) return q.topic;
  if (q.category === 'general') return group.title ?? 'General knowledge';
  if (q.category === 'numerical') return dataSetTopic(q);
  if (q.statement) return STATEMENT_TOPICS[q.answer] ?? 'Statements';
  if (q.category === 'verbal') return readingTopic(q.prompt);
  return 'Figures';
}
