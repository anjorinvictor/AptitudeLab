import { ArrowLeft, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SiteFooter, TopBar } from '../components/Brand';
import { Dialog } from '../components/Dialog';
import { LEVEL_LABEL, testById, trackById } from '../data/assessments';
import { duration, num } from '../lib/format';
import { rankHistory } from '../lib/results';
import { clearHistory, loadHistory, type HistoryEntry } from '../lib/storage';
import type { TestId } from '../types';

type Order = 'best' | 'newest';

const DATE = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const TIME = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' });
const percent = (e: HistoryEntry) => (e.total ? (e.correct / e.total) * 100 : 0);
const trackTitle = (id: TestId) => trackById(testById(id).track).title;

interface Props {
  onBack: () => void;
  onHome: () => void;
}

/** The candidate's own leaderboard: every finished test on this device. */
export function HistoryScreen({ onBack, onHome }: Props) {
  // A test that has since been removed from the site cannot be named, so it is left out.
  const [list, setList] = useState(() => loadHistory().filter((e) => testById(e.testId)));
  const [order, setOrder] = useState<Order>('best');
  const [only, setOnly] = useState<TestId | 'all'>('all');
  const [confirming, setConfirming] = useState(false);

  const shown = useMemo(() => list.filter((e) => only === 'all' || e.testId === only), [list, only]);
  const ranked = useMemo(() => rankHistory(shown), [shown]);
  const place = new Map(ranked.map((e, i) => [e.id, i + 1]));
  const rows = order === 'best' ? ranked : [...shown].sort((a, b) => b.at - a.at);
  const tests = [...new Set(list.map((e) => e.testId))];
  const severalNames = new Set(list.map((e) => e.name.toLowerCase())).size > 1;
  const average = shown.reduce((n, e) => n + percent(e), 0) / (shown.length || 1);

  const clear = () => {
    clearHistory();
    setList([]);
    setOnly('all');
    setConfirming(false);
  };
  const th = 'border-b-2 border-ink px-2 py-2 font-semibold sm:px-3';
  const td = 'border-b border-line px-2 py-3 sm:px-3';

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <TopBar onHome={onHome} />
      <main className="mx-auto w-full max-w-[1080px] flex-1 px-4 py-8 sm:px-8 sm:py-14">
        <button type="button" onClick={onBack} className="btn btn-ghost btn-sm -ml-3 text-ink-soft">
          <ArrowLeft className="size-4" aria-hidden /> Back
        </button>
        <h1 className="mt-4 text-[32px] font-semibold leading-tight tracking-[-0.015em]">Your scores</h1>
        <p className="mt-2 text-[16px] text-ink-soft">Every test you finish on this device. Practice sets on weak topics are not counted.</p>

        {list.length === 0 ? (
          <div className="panel mt-8 px-6 py-12 text-center">
            <p className="text-[17px] font-semibold">No scores yet</p>
            <p className="mt-2 text-[15px] text-ink-soft">Finish a test and your score will be listed here.</p>
            <button type="button" className="btn btn-primary mt-6" onClick={onHome}>
              Choose a test
            </button>
          </div>
        ) : (
          <>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <div className="flex max-w-full min-w-0 flex-wrap gap-3">
                <div className="flex gap-1 rounded-[8px] border border-line bg-paper p-1" role="group" aria-label="Order">
                  {(
                    [
                      ['best', 'Best first'],
                      ['newest', 'Newest first'],
                    ] as const
                  ).map(([o, label]) => (
                    <button
                      key={o}
                      type="button"
                      aria-pressed={order === o}
                      onClick={() => setOrder(o)}
                      className={`rounded-[6px] px-3 py-1.5 text-[14px] font-medium whitespace-nowrap transition-colors ${order === o ? 'bg-ink text-white' : 'text-ink-soft hover:bg-hover'}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {tests.length > 1 && (
                  <select
                    aria-label="Show"
                    value={only}
                    onChange={(e) => setOnly(e.target.value as TestId | 'all')}
                    className="h-[42px] w-full sm:w-auto rounded-[8px] border border-line bg-paper px-3 text-[14px] font-medium"
                  >
                    <option value="all">All tests</option>
                    {tests.map((id) => (
                      <option key={id} value={id}>
                        {testById(id).title} ({trackTitle(id)})
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setConfirming(true)}>
                <Trash2 className="size-4" aria-hidden /> Clear history
              </button>
            </div>

            <div className="panel mt-4 px-2 py-4 sm:px-5">
              <dl className="tabular grid grid-cols-3 gap-2 px-2 pb-5 sm:px-3">
                {[
                  ['Tests finished', String(shown.length)],
                  ['Best', `${num(percent(ranked[0]), 1)}%`],
                  ['Average', `${num(average, 1)}%`],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[14px] text-muted">{k}</dt>
                    <dd className="text-[24px] font-semibold tracking-[-0.01em]">{v}</dd>
                  </div>
                ))}
              </dl>
              <table className="tabular w-full border-collapse text-[14px] sm:text-[15px]">
                <caption className="sr-only">{order === 'best' ? 'Your scores, best first' : 'Your scores, newest first'}</caption>
                <thead>
                  <tr className="text-left">
                    <th scope="col" className={th}>
                      Place
                    </th>
                    <th scope="col" className={th}>
                      Test
                    </th>
                    <th scope="col" className={`${th} text-right`}>
                      Score
                    </th>
                    <th scope="col" className={`${th} hidden text-right sm:table-cell`}>
                      Time used
                    </th>
                    <th scope="col" className={`${th} hidden text-right sm:table-cell`}>
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((e) => (
                    <tr key={e.id} className="align-top">
                      <td className={`${td} w-[1%] font-semibold`}>{place.get(e.id)}</td>
                      <th scope="row" className={`${td} text-left font-medium`}>
                        {testById(e.testId).title}
                        <span className="block text-[13px] font-normal text-muted">
                          {trackTitle(e.testId)}, {LEVEL_LABEL[e.difficulty]}
                        </span>
                        {severalNames && <span className="block text-[13px] font-normal break-words text-muted">{e.name}</span>}
                        {e.parts && (
                          <span className="block text-[13px] font-normal text-muted">{e.parts.map((p) => `${p.title.split(' ')[0]} ${p.correct}/${p.total}`).join(', ')}</span>
                        )}
                        <span className="block text-[13px] font-normal text-muted sm:hidden">
                          {DATE.format(e.at)}, {duration(e.usedMs)}
                        </span>
                      </th>
                      <td className={`${td} text-right`}>
                        <span className="font-semibold">{num(percent(e), 1)}%</span>
                        <span className="block text-[13px] text-muted">
                          {e.correct}/{e.total}
                        </span>
                      </td>
                      <td className={`${td} hidden text-right sm:table-cell`}>
                        {duration(e.usedMs)}
                        <span className="block text-[13px] text-muted">of {duration(e.allowedMs)}</span>
                      </td>
                      <td className={`${td} hidden text-right sm:table-cell`}>
                        {DATE.format(e.at)}
                        <span className="block text-[13px] text-muted">{TIME.format(e.at)}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-[13.5px] text-muted">
              Places go by percentage, then by the shorter time. Scores stay in this browser only, so another phone or laptop keeps its own list. The latest 200
              tests are kept.
            </p>
          </>
        )}
      </main>
      <SiteFooter />
      <Dialog
        open={confirming}
        title="Clear your score history?"
        onClose={() => setConfirming(false)}
        actions={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setConfirming(false)} autoFocus>
              Keep my scores
            </button>
            <button type="button" className="btn btn-primary" onClick={clear}>
              Clear history
            </button>
          </>
        }
      >
        <p>
          This deletes {list.length === 1 ? 'the 1 score' : `all ${list.length} scores`} saved on this device. They cannot be brought back.
        </p>
      </Dialog>
    </div>
  );
}
