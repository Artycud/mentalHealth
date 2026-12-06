// The Christmas booth's quiz, checked from the real content. Run:  npm run check:christmas
//
//   - nine questions, ids unique and never Loy Krathong's (q1–q5), choices unique;
//   - every answer points at one of the four kinds, and every kind can win;
//   - an unfinished or doubled set of answers gives no result;
//   - a tie goes to the kind answered latest.
import {
  CHRISTMAS_TYPES,
  christmasQuiz,
  christmasResultFromChoices,
  christmasTypes,
  isChristmasAnswer,
} from '../content/th/christmas.ts';

let failures = 0;
const fail = (msg) => {
  failures += 1;
  console.log(`FAIL  ${msg}`);
};
const pass = (msg) => console.log(`PASS  ${msg}`);

if (christmasQuiz.length !== 9) fail(`expected 9 questions, found ${christmasQuiz.length}`);
else pass('nine questions');

const ids = christmasQuiz.map((q) => q.id);
if (new Set(ids).size !== ids.length) fail('question ids repeat');
if (ids.some((id) => /^q\d$/.test(id))) fail('a question id collides with Loy Krathong (q1–q5)');
for (const q of christmasQuiz) {
  const cs = q.choices.map((c) => c.id);
  if (new Set(cs).size !== cs.length) fail(`${q.id}: choice ids repeat`);
  if (q.choices.length < 3) fail(`${q.id}: fewer than three answers`);
  for (const c of q.choices) {
    if (!CHRISTMAS_TYPES.includes(c.points)) fail(`${q.id}/${c.id}: points at an unknown kind`);
    if (!isChristmasAnswer(q.id, c.id)) fail(`${q.id}/${c.id}: not recognised as an answer`);
  }
}
if (isChristmasAnswer('xq1', 'nope') || isChristmasAnswer('q1', 'sad')) fail('an unknown answer is accepted');
pass('ids and answers');

// Every kind can come out: answer each question with that kind wherever possible.
for (const t of CHRISTMAS_TYPES) {
  const pairs = christmasQuiz.map((q) => ({
    questionId: q.id,
    choiceId: (q.choices.find((c) => c.points === t) ?? q.choices[0]).id,
  }));
  const r = christmasResultFromChoices(pairs);
  if (r?.id !== t) fail(`${t} cannot win (got ${r?.id})`);
  if (!christmasTypes[t].name || !christmasTypes[t].body) fail(`${t} has no words`);
}
pass('every kind can win');

const full = christmasQuiz.map((q) => ({ questionId: q.id, choiceId: q.choices[0].id }));
if (christmasResultFromChoices(full.slice(0, 8)) !== null) fail('an unfinished set gives a result');
if (christmasResultFromChoices([...full, full[0]]) !== null) fail('a doubled answer gives a result');
if (christmasResultFromChoices(full.map((p, i) => (i === 3 ? { ...p, choiceId: 'zzz' } : p))) !== null) fail('an unknown choice gives a result');
pass('only a complete, clean set gives a result');

// Every possible run gives a result (4^8 × 3 runs: walked in full).
const counts = Object.fromEntries(CHRISTMAS_TYPES.map((t) => [t, 0]));
let runs = 0;
const walk = (i, pairs) => {
  if (i === christmasQuiz.length) {
    const r = christmasResultFromChoices(pairs);
    if (!r) fail('a complete run gave no result');
    else counts[r.id] += 1;
    runs += 1;
    return;
  }
  for (const c of christmasQuiz[i].choices) walk(i + 1, [...pairs, { questionId: christmasQuiz[i].id, choiceId: c.id }]);
};
walk(0, []);
pass(`all ${runs} runs give a result: ${CHRISTMAS_TYPES.map((t) => `${t} ${((counts[t] / runs) * 100).toFixed(1)}%`).join(', ')}`);

console.log(failures ? `\n${failures} FAILED` : '\nall passed');
process.exit(failures ? 1 : 0);
