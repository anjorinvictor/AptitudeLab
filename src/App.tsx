import { useCallback, useEffect, useMemo, useState } from 'react';
import { LogoMark } from './components/Brand';
import { DesktopGate } from './components/DesktopGate';
import { testFor } from './data/assessments';
import { catchUp, finishSection, moveTo, newAttempt } from './lib/attempt';
import { resolveItems, seenIds } from './lib/engine';
import { historyEntry } from './lib/results';
import { addSeen, addToHistory, loadAttempt, loadName, loadSeen, saveAttempt, saveName } from './lib/storage';
import { AssessmentScreen } from './screens/AssessmentScreen';
import { DifficultyScreen } from './screens/DifficultyScreen';
import { HistoryScreen } from './screens/HistoryScreen';
import { InstructionsScreen } from './screens/InstructionsScreen';
import { ResultsScreen } from './screens/ResultsScreen';
import { SubjectScreen } from './screens/SubjectScreen';
import { SubmittedScreen } from './screens/SubmittedScreen';
import { WelcomeScreen } from './screens/WelcomeScreen';
import type { Attempt, Difficulty, Practice, SectionAttempt, TestId, Track } from './types';

/** The pages outside a test. Each has its own entry in the browser history. */
type Step =
  | { name: 'welcome' }
  | { name: 'subject'; track: Track }
  | { name: 'difficulty'; testId: TestId; difficulty?: Difficulty }
  | { name: 'instructions'; testId: TestId; difficulty: Difficulty }
  | { name: 'history' };

type View =
  | Step
  | { name: 'preparing'; testId: TestId; difficulty: Difficulty; practice?: Practice; error?: string }
  | { name: 'test' }
  | { name: 'submitted' }
  | { name: 'results' };

const WELCOME: Step = { name: 'welcome' };

/** The step stored in a browser history entry, if it holds one. */
function savedStep(state: unknown): Step | null {
  const step = (state as { step?: Step } | null)?.step;
  return step && ['welcome', 'subject', 'difficulty', 'instructions', 'history'].includes(step.name) ? step : null;
}

/** The history entry of a results page, so Back from the score history returns to it. */
const RESULTS_ENTRY = { results: true };
const isResultsEntry = (state: unknown) => (state as { results?: boolean } | null)?.results === true;

/** Restores a saved attempt. Any section whose time ran out while the page was closed is finished. */
function restore(): Attempt | null {
  const a = loadAttempt();
  return a && catchUp(a, Date.now());
}

export default function App() {
  const [name, setName] = useState(loadName);
  const [attempt, setAttempt] = useState<Attempt | null>(restore);
  const [view, setView] = useState<View>(() =>
    attempt?.status === 'in-progress' ? { name: 'test' } : (savedStep(window.history.state) ?? (attempt ? { name: 'results' } : WELCOME)),
  );

  useEffect(() => {
    saveAttempt(attempt);
  }, [attempt]);
  useEffect(() => {
    saveName(name);
  }, [name]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view.name, attempt?.current]);

  /* ------------------------------ Moving between steps ------------------------------ */

  /** Opens a step and adds it to the history, so Back returns to the one before. */
  const go = useCallback((step: Step) => {
    window.history.pushState({ step }, '');
    setView(step);
  }, []);
  const goBack = useCallback(() => window.history.back(), []);

  const testing = view.name === 'preparing' || view.name === 'test' || view.name === 'submitted';
  useEffect(() => {
    window.history.scrollRestoration = 'manual';
    const onPop = (e: PopStateEvent) => {
      // Back never leaves a test that is running.
      if (testing) window.history.pushState({}, '');
      else setView(savedStep(e.state) ?? (isResultsEntry(e.state) ? { name: 'results' } : WELCOME));
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [testing]);

  const leaveResults = useCallback(() => {
    window.history.replaceState({ step: WELCOME }, '');
    setAttempt(null);
    setView(WELCOME);
  }, []);
  const goHome = () => {
    if (view.name !== 'welcome') go(WELCOME);
  };
  const showScores = () => {
    // From the results page, mark its entry so Back comes back to it.
    if (view.name === 'results') window.history.replaceState(RESULTS_ENTRY, '');
    go({ name: 'history' });
  };

  /* ------------------------------ Taking a test ------------------------------ */

  // Rebuild the questions only when a different attempt starts.
  const attemptKey = attempt?.id;
  const sections = useMemo(
    () => (attempt ? testFor(attempt).sections.map((s, i) => resolveItems(s, attempt.difficulty, attempt.sections[i].groupRefs)) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [attemptKey],
  );

  // Build a new test, then start the clock.
  useEffect(() => {
    if (view.name !== 'preparing' || view.error) return;
    const timer = window.setTimeout(() => {
      try {
        const next = newAttempt(view.testId, view.difficulty, name.trim(), loadSeen(), view.practice);
        addSeen(next.sections.flatMap((s) => seenIds(s.groupRefs)));
        setAttempt(next);
        setView({ name: 'test' });
      } catch (err) {
        console.error(err);
        setView({ ...view, error: 'Something went wrong while preparing your questions. Try again.' });
      }
    }, 500);
    return () => window.clearTimeout(timer);
  }, [view, name]);

  // The last section has ended. Practice sets go straight to their results.
  useEffect(() => {
    if (view.name === 'test' && attempt?.status === 'submitted') {
      setView(attempt.practice || testFor(attempt).track === 'dragnet' ? { name: 'results' } : { name: 'submitted' });
    }
  }, [view.name, attempt]);

  // Keep the score in the history once. Practice sets are not kept.
  useEffect(() => {
    if (attempt?.status !== 'submitted' || attempt.recorded) return;
    if (!attempt.practice) addToHistory(historyEntry(attempt, sections));
    setAttempt({ ...attempt, recorded: true });
  }, [attempt, sections]);

  /** Changes the section being answered. A finished test never changes. */
  const update = useCallback((fn: (s: SectionAttempt) => Partial<SectionAttempt>) => {
    setAttempt((a) => (a && a.status === 'in-progress' ? { ...a, sections: a.sections.map((s, i) => (i === a.current ? { ...s, ...fn(s) } : s)) } : a));
  }, []);
  const onAnswer = useCallback((qid: string, oid: string) => update((s) => ({ answers: { ...s.answers, [qid]: oid } })), [update]);
  const onToggleFlag = useCallback((qid: string) => update((s) => ({ flagged: s.flagged.includes(qid) ? s.flagged.filter((x) => x !== qid) : [...s.flagged, qid] })), [update]);
  const onGo = useCallback(
    (i: number) => setAttempt((a) => a && moveTo(a, Math.min(i, (sections[a.current]?.length ?? 1) - 1), Date.now())),
    [sections],
  );
  const onFinish = useCallback((auto: boolean) => {
    const now = Date.now();
    setAttempt((a) => a && catchUp(finishSection(a, now, auto), now));
  }, []);

  switch (view.name) {
    case 'welcome':
      return <WelcomeScreen name={name} onNameChange={setName} onChoose={(track) => go({ name: 'subject', track })} onHome={goHome} onScores={showScores} />;
    case 'subject':
      return <SubjectScreen track={view.track} onBack={goBack} onChoose={(testId) => go({ name: 'difficulty', testId })} onHome={goHome} onScores={showScores} />;
    case 'history':
      return <HistoryScreen onBack={goBack} onHome={goHome} />;
    case 'difficulty':
      return (
        <DifficultyScreen
          key={view.testId}
          testId={view.testId}
          initial={view.difficulty}
          onBack={goBack}
          onContinue={(difficulty) => {
            // Remember the choice, so coming back here shows it.
            window.history.replaceState({ step: { ...view, difficulty } }, '');
            go({ name: 'instructions', testId: view.testId, difficulty });
          }}
          onHome={goHome}
          onScores={showScores}
        />
      );
    case 'instructions':
      return (
        <DesktopGate>
          <InstructionsScreen
            testId={view.testId}
            difficulty={view.difficulty}
            onBack={goBack}
            onStart={() => {
              window.history.pushState({}, '');
              setView({ name: 'preparing', testId: view.testId, difficulty: view.difficulty });
            }}
            onHome={goHome}
            onScores={showScores}
          />
        </DesktopGate>
      );
    case 'preparing':
      return <Preparing error={view.error} onBack={leaveResults} />;
    case 'test': {
      const items = attempt ? sections[attempt.current] : [];
      if (!attempt || !items?.length) return <Preparing error="This assessment could not be loaded." onBack={leaveResults} />;
      return (
        <DesktopGate>
          <AssessmentScreen
            // Each section starts with a clean screen.
            key={`${attempt.id}-${attempt.current}`}
            attempt={attempt}
            items={items}
            onAnswer={onAnswer}
            onToggleFlag={onToggleFlag}
            onGo={onGo}
            onFinish={onFinish}
          />
        </DesktopGate>
      );
    }
    case 'submitted':
    case 'results':
      if (!attempt) return <Preparing error="These results are no longer available." onBack={leaveResults} />;
      return view.name === 'submitted' ? (
        <SubmittedScreen
          answered={attempt.sections.reduce((n, s) => n + Object.keys(s.answers).length, 0)}
          total={sections.reduce((n, items) => n + items.length, 0)}
          auto={attempt.sections[attempt.current].autoSubmitted ?? false}
          onContinue={() => setView({ name: 'results' })}
        />
      ) : (
        <ResultsScreen
          attempt={attempt}
          sections={sections}
          onRetake={() => setView({ name: 'preparing', testId: attempt.testId, difficulty: attempt.difficulty, practice: attempt.practice })}
          onPractise={(practice) => setView({ name: 'preparing', testId: attempt.testId, difficulty: attempt.difficulty, practice })}
          onChooseAnother={leaveResults}
          onHome={leaveResults}
          onScores={showScores}
        />
      );
  }
}

function Preparing({ error, onBack }: { error?: string; onBack: () => void }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-6">
      <div className="panel w-full max-w-sm p-8 text-center" role="status" aria-live="polite">
        <LogoMark className={`mx-auto size-10 text-ink ${error ? '' : 'animate-pulse'}`} />
        {error ? (
          <>
            <p className="mt-5 text-[17px] font-semibold">Assessment unavailable</p>
            <p className="mt-2 text-[15px] text-ink-soft">{error}</p>
            <button type="button" className="btn btn-secondary mt-6" onClick={onBack}>
              Back to the start
            </button>
          </>
        ) : (
          <>
            <p className="mt-5 text-[17px] font-semibold">Preparing your assessment</p>
            <p className="mt-2 text-[15px] text-ink-soft">Building a fresh set of questions. The timer starts when they appear.</p>
          </>
        )}
      </div>
    </div>
  );
}
