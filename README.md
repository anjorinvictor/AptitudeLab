# AptitudeLab

**Prepare. Practise. Improve.**

AptitudeLab is a timed practice site for Dragnet-style graduate aptitude tests. It covers verbal, numerical and abstract reasoning. Candidates enter their name, choose an assessment and a difficulty, and answer against the clock. They then get a score and a worked explanation for every question.

It is a static site with no accounts, no backend, no database and no AI. Everything runs in the browser, and nothing a candidate enters is sent anywhere.

Built by Anjorin Olamide. This is an independent practice site and is not affiliated with Dragnet or any employer.

## Features

- **Three assessments:**
  - Verbal: passages with True, False or Cannot say statements.
  - Numerical: tables and charts with multiple-choice answers.
  - Abstract: figure sequences with picture answers.
- **Four difficulties:**
  - Easy, Normal and Hard use the standard length: 20 questions in 20 minutes for verbal and numerical, and 12 in 10 minutes for abstract.
  - Extreme has 50% more questions and allows half the time those questions would normally get. That is 30 in 15 minutes for verbal and numerical, and 18 in 7½ minutes for abstract.
- **A real test screen:**
  - A countdown timer that cannot be paused. It keeps running across tab switches and page refreshes, and the test submits itself at zero.
  - A question list (grey: not answered, green: answered, orange: marked for review), mark for review, Previous and Next, and a confirmation before submitting.
- **Results:** score, percentage, correct, incorrect and unanswered counts, and time used.
- **Answer review:** every question shows the candidate's answer, the correct answer and a worked solution. The review can be filtered by status and printed or saved as a PDF.
- **Fresh questions on every attempt:**
  - Numerical and abstract questions are generated from templates, so each attempt gets new data, charts and patterns.
  - Verbal passages the candidate has not seen yet come first.
- **Question bank:** 84 original verbal passages (336 statements), 26 numerical templates and 26 abstract pattern families. Hard numerical sets use multi-step questions (reverse percentages, forecasts, compounding, unit changes) and sometimes end with "None of these". Hard abstract figures combine two or four independent patterns.
- **On-screen calculator** in numerical tests (add, subtract, multiply, divide).
- **Desktop-first:** on small screens, a notice explains that the assessment is designed for laptops and desktops.

## Run it locally

Needs Node.js 20 or later.

```bash
npm install
npm run dev        # development server at http://localhost:5173
npm run build      # type-check and build to dist/
npm run preview    # serve the production build
npm run validate   # check every question in the bank (see below)
```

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
    assessments.ts          Durations, question counts and difficulty levels
    verbalQuestions.ts      Verbal passages and statements
    numericalQuestions.ts   Numerical templates (with tiers) and fixed sets
    numerical/              The numerical templates themselves
    abstractQuestions.ts    Abstract templates and fixed questions
    abstract/               Pattern families and shape helpers
  lib/
    engine.ts               Builds a test, rebuilds it after a refresh, marks it
    options.ts              Builds answer options and distractors
    storage.ts              sessionStorage and localStorage (browser only)
  components/               Charts, figures, question list, dialogs
  screens/                  Welcome, difficulty, instructions, test, results
scripts/validate-questions.ts
source_materials/           Local reference material (the PDF is git-ignored)
```

## How the question bank works

Each question has a unique id, its options, the correct answer, an explanation, worked solution steps and its provenance. Each group (a passage, a data set or a single abstract question) has a **tier**: 1 for Easy, 2 for Normal and 3 for Hard. Extreme draws from tier 3.

### Add a verbal passage

In `src/data/verbalQuestions.ts`, copy an existing `passage(...)` entry into the right tier and give it a new id. Each statement is:

```ts
['Statement to judge.', 'T' | 'F' | 'C', 'The sentence from the passage it rests on.', 'Why the answer is right.']
```

### Add a fixed numerical set

Add a `QuestionGroup` to `numericalGroups` in `src/data/numericalQuestions.ts`. Give it `exhibits` (a table, bar, line or pie chart, or an image) and its questions. To add a new **template**, copy one from `src/data/numerical/` and register it in `numericalTemplates`.

### Add an image-based abstract question

Put the images in `public/abstract/`. Then add a group to `abstractGroups` that uses figures like `{ type: 'image', src: '/abstract/q1-seq-1.png', alt: '...' }`.

### Check the bank

```bash
npm run validate
```

This checks:

- Ids are unique, every answer is one of the options, and no two options look the same.
- Every question has an explanation.
- Every template builds valid questions for hundreds of seeds at every difficulty.
- Every assessment builds a test of the right length.

Run it after any change to the questions.

## About the source material

The study pack (`source_materials/DRAGNET-studypack-updated-1.pdf`) was used as the reference for the test format, timings, question types and solution style. Its questions are not reproduced, because permission to redistribute them has not been established. All questions here are original or generated. The PDF is git-ignored so it is never published.
