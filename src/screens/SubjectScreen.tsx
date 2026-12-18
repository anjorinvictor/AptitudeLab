import { ArrowLeft, BookOpenText, ChartColumn, Globe, Shapes, type LucideIcon } from 'lucide-react';
import { testShape, testsIn, trackById } from '../data/assessments';
import { comprehensionGroups } from '../data/comprehensionQuestions';
import { generalGroups } from '../data/generalQuestions';
import { verbalGroups } from '../data/verbalQuestions';
import { SiteFooter, TopBar } from '../components/Brand';
import { ChoiceCard } from '../components/ChoiceCard';
import { duration } from '../lib/format';
import type { QuestionGroup, TestConfig, TestId, Track } from '../types';

const ICONS: Record<TestId, LucideIcon> = {
  verbal: BookOpenText,
  numerical: ChartColumn,
  abstract: Shapes,
  'last-verbal': BookOpenText,
  'last-numerical': ChartColumn,
  'last-general': Globe,
  'mock-abstract': Shapes,
  'mock-general': Globe,
};

const questions = (groups: QuestionGroup[]) => groups.reduce((n, g) => n + g.questions.length, 0);

/** What a candidate can expect from the question bank behind each test. */
const BANK: Partial<Record<TestId, string>> = {
  verbal: `${verbalGroups.length} passages, ${questions(verbalGroups)} statements. Passages you have not seen come first.`,
  numerical: 'A new set of tables and charts is generated for every attempt.',
  abstract: 'New figure patterns are generated for every attempt.',
  'last-verbal': `${comprehensionGroups.length} passages, ${questions(comprehensionGroups)} questions. Ones you have not seen come first.`,
  'last-numerical': 'New charts are generated for every attempt.',
  'last-general': `${questions(generalGroups)} questions. Ones you have not seen come first.`,
};

const sectionList = (t: TestConfig) => `${t.sections.map((s) => `${s.title.replace(' Reasoning', '')} ${s.durationMinutes} min`).join(', ')}.`;

interface Props {
  track: Track;
  onBack: () => void;
  onChoose: (id: TestId) => void;
  onHome: () => void;
  onScores: () => void;
}

export function SubjectScreen({ track, onBack, onChoose, onHome, onScores }: Props) {
  const t = trackById(track);
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <TopBar onHome={onHome} onScores={onScores} />
      <main className="mx-auto w-full max-w-[880px] flex-1 px-4 sm:px-8 py-8 sm:py-14">
        <button type="button" onClick={onBack} className="btn btn-ghost btn-sm -ml-3 text-ink-soft">
          <ArrowLeft className="size-4" aria-hidden /> Change test
        </button>
        <h1 className="mt-4 text-[32px] font-semibold leading-tight tracking-[-0.015em]">{t.choose}</h1>
        <p className="mt-2 text-[16px] text-ink-soft">{t.title}</p>

        <ul className="mt-8 space-y-3">
          {testsIn(track).map((test) => {
            const shape = testShape(test, 'normal');
            return (
              <li key={test.id}>
                <ChoiceCard
                  icon={ICONS[test.id]}
                  title={test.title}
                  description={test.description}
                  note={BANK[test.id] ?? sectionList(test)}
                  meta={[duration(shape.durationMs), `${shape.questionCount} questions`]}
                  onClick={() => onChoose(test.id)}
                />
              </li>
            );
          })}
        </ul>
      </main>
      <SiteFooter />
    </div>
  );
}
