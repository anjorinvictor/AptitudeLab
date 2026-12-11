import { useCallback, useEffect, useMemo, useState } from 'react';
import { LogoMark } from './components/Brand';
import { DesktopGate } from './components/DesktopGate';
import { assessmentById, testShape } from './data/assessments';
import { planTest, resolveItems, staticGroupIds } from './lib/engine';
import { addSeen, loadAttempt, loadName, loadSeen, saveAttempt, saveName } from './lib/storage';
import { AssessmentScreen } from './screens/AssessmentScreen';
import { DifficultyScreen } from './screens/DifficultyScreen';
import { InstructionsScreen } from './screens/InstructionsScreen';
import { ResultsScreen } from './screens/ResultsScreen';
import { WelcomeScreen } from './screens/WelcomeScreen';
import type { Attempt, Category, Difficulty } from './types';

type View =
  | { name: 'welcome' }
  | { name: 'difficulty'; category: Category; difficulty?: Difficulty }
  | { name: 'instructions'; category: Category; difficulty: Difficulty }
  | { name: 'preparing'; category: Category; difficulty: Difficulty; error?: string }
  | { name: 'test' }
  | { name: 'results' };

/** Restores a saved attempt. One whose time ran out while the page was closed is submitted. */
function restore(): Attempt | null {
  const a = loadAttempt();
  if (!a) return null;
  if (a.status === 'in-progress' && Date.now() >= a.endsAt) {
    return { ...a, status: 'submitted', submittedAt: a.endsAt, autoSubmitted: true };
  }
  return a;
}

export default function App() {
  const [name, setName] = useState(loadName);
  const [attempt, setAttempt] = useState<Attempt | null>(restore);
  const [view, setView] = useState<View>(() => (attempt ? { name: attempt.status === 'in-progress' ? 'test' : 'results' } : { name: 'welcome' }));

  useEffect(() => {
    saveAttempt(attempt);
  }, [attempt]);
  useEffect(() => {
    saveName(name);
  }, [name]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view.name]);

  // Rebuild the questions only when a different attempt starts.
  const attemptKey = attempt?.id;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const items = useMemo(() => (attempt ? resolveItems(attempt) : []), [attemptKey]);

  const goHome = useCallback(() => {
    setAttempt(null);
    setView({ name: 'welcome' });
  }, []);

  // Build a new test, then start the clock.
  useEffect(() => {
    if (view.name !== 'preparing' || view.error) return;
    const { category, difficulty } = view;
    const timer = window.setTimeout(() => {
      try {
        const refs = planTest(category, difficulty, loadSeen());
        const shape = testShape(assessmentById(category), difficulty);
        const draft = { assessmentId: category, difficulty, groupRefs: refs };
        const built = resolveItems(draft);
        if (built.length === 0) {
          setView({ ...view, error: 'There are no questions available for this assessment yet. Choose another assessment.' });
          return;
        }
        const startedAt = Date.now();
        addSeen(staticGroupIds(refs));
        setAttempt({
          id: `${startedAt}-${Math.random().toString(36).slice(2, 8)}`,
          ...draft,
          candidate: name.trim(),
          startedAt,
          endsAt: startedAt + shape.durationMs,
          answers: {},
          flagged: [],
          currentIndex: 0,
          status: 'in-progress',
        });
        setView({ name: 'test' });
      } catch (err) {
        console.error(err);
        setView({ ...view, error: 'Something went wrong while preparing your questions. Try again.' });
      }
    }, 500);
    return () => window.clearTimeout(timer);
  }, [view, name]);

  const update = useCallback((fn: (a: Attempt) => Attempt) => {
    setAttempt((a) => (a && a.status === 'in-progress' ? fn(a) : a));
  }, []);

  const onAnswer = useCallback((qid: string, oid: string) => update((a) => ({ ...a, answers: { ...a.answers, [qid]: oid } })), [update]);
  const onToggleFlag = useCallback(
    (qid: string) => update((a) => ({ ...a, flagged: a.flagged.includes(qid) ? a.flagged.filter((x) => x !== qid) : [...a.flagged, qid] })),
    [update],
  );
  const onGo = useCallback((i: number) => update((a) => ({ ...a, currentIndex: Math.max(0, i) })), [update]);
  const onSubmit = useCallback((auto: boolean) => {
    setAttempt((a) => {
      // A submitted attempt is never submitted again.
      if (!a || a.status === 'submitted') return a;
      return { ...a, status: 'submitted', submittedAt: auto ? a.endsAt : Math.min(Date.now(), a.endsAt), autoSubmitted: auto };
    });
    setView({ name: 'results' });
  }, []);

  switch (view.name) {
    case 'welcome':
      return <WelcomeScreen name={name} onNameChange={setName} onChoose={(category) => setView({ name: 'difficulty', category })} onHome={goHome} />;
    case 'difficulty':
      return (
        <DifficultyScreen
          category={view.category}
          initial={view.difficulty}
          onBack={() => setView({ name: 'welcome' })}
          onContinue={(difficulty) => setView({ name: 'instructions', category: view.category, difficulty })}
          onHome={goHome}
        />
      );
    case 'instructions':
      return (
        <DesktopGate>
          <InstructionsScreen
            category={view.category}
            difficulty={view.difficulty}
            onBack={() => setView({ name: 'difficulty', category: view.category, difficulty: view.difficulty })}
            onStart={() => setView({ name: 'preparing', category: view.category, difficulty: view.difficulty })}
            onHome={goHome}
          />
        </DesktopGate>
      );
    case 'preparing':
      return <Preparing error={view.error} onBack={() => setView({ name: 'welcome' })} />;
    case 'test':
      if (!attempt || items.length === 0) return <Preparing error="This assessment could not be loaded." onBack={goHome} />;
      return (
        <DesktopGate>
          <AssessmentScreen attempt={attempt} items={items} onAnswer={onAnswer} onToggleFlag={onToggleFlag} onGo={onGo} onSubmit={onSubmit} />
        </DesktopGate>
      );
    case 'results':
      if (!attempt) return <Preparing error="These results are no longer available." onBack={goHome} />;
      return (
        <ResultsScreen
          attempt={attempt}
          items={items}
          onRetake={() => setView({ name: 'preparing', category: attempt.assessmentId, difficulty: attempt.difficulty })}
          onChooseAnother={() => {
            setAttempt(null);
            setView({ name: 'welcome' });
          }}
          onHome={goHome}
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
              Back to assessments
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
