# AptitudeLab

**Prepare. Practise. Improve.**

AptitudeLab is a timed practice site for graduate and internship aptitude tests. Candidates enter their name, choose a test, a subject and a difficulty, and answer against the clock. They then get a score and a worked explanation for every question.

It is a static site with no accounts, no backend, no database and no AI. Everything runs in the browser, and nothing a candidate enters is sent anywhere.

Built by Anjorin Olamide. This is an independent practice site and is not affiliated with Dragnet or any employer.

## The tests

| Test | Section | Questions | Time | Format |
| --- | --- | --- | --- | --- |
| **Dragnet past-question style** | Verbal | 20 | 20 min | Passages with True, False or Cannot say statements |
| | Numerical | 20 | 20 min | Tables and charts, several questions on each |
| | Abstract | 12 | 10 min | Figure sequences with picture answers |
| **Last test format** | Verbal | 30 | 20 min | Short passages, ordinary questions, four options |
| | Numerical | 30 | 20 min | Quick pie, bar and line chart questions, five options |
| | General knowledge | 20 | 15 min | Nigeria, Africa, the world and science, four options |
| **Full mock test** | Verbal, numerical and abstract | 80 | 55 min | Three timed sections in one sitting |
| | Verbal, numerical and general knowledge | 80 | 55 min | Three timed sections in one sitting |

Single subjects come in Easy, Normal, Hard and Extreme. Mock tests come in Normal, Hard and Extreme. Extreme has 50% more questions and allows half the time those questions would normally get.

## Features

- **A real test screen:**
  - A countdown timer that cannot be paused. It keeps running across tab switches and page refreshes, and the test submits itself at zero.
  - Previous and Next, mark for review, and a confirmation before submitting.
  - Last test format and mocks show the question numbers along the bottom, red for unanswered and green for answered. In a mock, the next section opens by itself when a section's time runs out.
- **On-screen calculator** in numerical tests.
- **Results:** score, percentage, correct, incorrect and unanswered counts, and time used, with a breakdown by section for mocks.
- **Answer review:** every question shows the candidate's answer, the correct answer and a worked solution. The review can be filtered by status and printed or saved as a PDF.
- **Weak areas:** the results page lists the topics missed, and one button builds a 10-question practice set on the weakest three, at the same level and pace.
- **Time review:** after submitting, a chart shows the time spent on each question, with the longest ones and advice on pacing.
- **Your scores:** finished tests are ranked best first, kept in the browser only, and can be cleared at any time. Practice sets are not added.
- **Countdown** to the next test on the first page.
- **Fresh questions on every attempt:**
  - Numerical and abstract questions are generated from templates, so each attempt gets new data, charts and patterns.
  - Reading and general knowledge questions the candidate has not seen yet come first.
- **Works on phones, tablets and laptops.**

## The question bank

- 390 four-option reading questions on 189 short passages
- 336 True, False or Cannot say statements on 84 passages
- 885 general knowledge questions
- 56 quick chart templates, 56 harder multi-step ones for Hard and Extreme, and 26 data set templates
- 35 abstract pattern families

`npm run validate` prints the current figures.

## Run it locally

Needs Node.js 20 or later.

```bash
npm install
npm run dev        # development server at http://localhost:5173
npm run build      # type-check and build to dist/
npm run preview    # serve the production build
npm run validate   # check every question in the bank (see below)
```

## Change the countdown

Edit the opening and closing times in `src/data/testDate.ts`. The countdown disappears by itself once the test has closed.

## Deploy to Vercel

1. Push this repository to GitHub.
2. On [vercel.com](https://vercel.com), choose **Add New → Project** and import the repository.
3. Vercel detects Vite automatically. The build command is `npm run build` and the output directory is `dist`.
4. Select **Deploy**. Share the URL it gives you.

Netlify works the same way, with the same build command and `dist` as the publish directory.

## Project structure

```
src/
  data/
    assessments.ts          Tests, sections, durations, question counts and levels
    verbalQuestions.ts      True, False or Cannot say passages
    comprehensionQuestions.ts  Four-option reading (passages are in verbal/)
    generalQuestions.ts     General knowledge (questions are in general/)
    numericalQuestions.ts   Numerical templates (in numerical/) and fixed sets
    abstractQuestions.ts    Abstract templates (in abstract/) and fixed questions
  lib/
    engine.ts               Picks questions, rebuilds a test after a refresh, marks it
    attempt.ts              Sections, deadlines and moving from one section to the next
    topics.ts               Works out the topic of each question
    results.ts              Weak topics, time review and score ranking
    options.ts              Builds answer options and distractors
    storage.ts              sessionStorage and localStorage (browser only)
  components/               Charts, figures, question numbers, calculator, dialogs
  screens/                  Welcome, subject, difficulty, instructions, test, results, scores
scripts/validate-questions.ts
source_materials/           Local reference material (the PDF is git-ignored)
```

## Adding questions

Each question has a unique id, its options, the correct answer and an explanation. Each question or group has a **tier**: 1 easy, 2 medium, 3 hard. The Dragnet-style tests use one tier per difficulty. The last test format and the mocks mix the tiers; the shares are in `MIX` in `src/lib/engine.ts`.

### A general knowledge question

Add a row to the right topic in `src/data/general/`. The right answer always comes first; the test shuffles the options.

```ts
[1, 'Question?', 'Right answer', ['Wrong', 'Wrong', 'Wrong'], 'Why the answer is right.'],
```

### A four-option reading passage

Copy a `read(...)` entry in `src/data/verbal/reading1.ts` (easy), `reading2.ts` (medium) or `reading3.ts` (hard) and give it a new id. Each question is:

```ts
['Question?', 'Right answer', ['Wrong', 'Wrong', 'Wrong'], 'The exact words in the passage it rests on.', 'Why the answer is right.'],
```

### A True, False or Cannot say passage

Copy a `passage(...)` entry in `src/data/verbalQuestions.ts` into the right tier and give it a new id. Each statement is:

```ts
['Statement to judge.', 'T' | 'F' | 'C', 'The sentence from the passage it rests on.', 'Why the answer is right.']
```

### A quick chart

Add a line to one of the lists of contexts in `src/data/numerical/quick.ts`: a title, the labels and the range of figures. The questions and worked solutions are generated from it at all three tiers.

### A numerical data set

Add a `QuestionGroup` to `numericalGroups` in `src/data/numericalQuestions.ts`. Give it `exhibits` (a table, bar, line or pie chart, or an image) and its questions. To add a new **template**, copy one from `src/data/numerical/` and register it in `numericalTemplates`.

### An image-based abstract question

Put the images in `public/abstract/`. Then add a group to `abstractGroups` that uses figures like `{ type: 'image', src: '/abstract/q1-seq-1.png', alt: '...' }`.

### Check the bank

```bash
npm run validate
```

This checks:

- Ids and wording are unique, every answer is one of the options, and no two options look the same.
- Every question has an explanation, and reading questions quote words that are really in the passage.
- Every template builds valid questions for hundreds of seeds at every tier.
- Every test builds the right number of questions at every difficulty, with no repeats.
- Every topic can fill a practice set with questions on that topic.
- Timing, weak topics and score ranking are worked out correctly.
- No letter is the right answer much more often than the others.

Run it after any change to the questions.

## About the source material

The study pack (`source_materials/DRAGNET-studypack-updated-1.pdf`) was used as the reference for the test format, timings, question types and solution style. Its questions are not reproduced, because permission to redistribute them has not been established. All questions here are original or generated. The PDF is git-ignored so it is never published.
