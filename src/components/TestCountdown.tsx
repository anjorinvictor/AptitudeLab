import { NEXT_TEST } from '../data/testDate';
import { useNow } from '../hooks/useNow';

/** Time left until the next real test opens or, once it is open, until it closes. */
export function TestCountdown() {
  const now = useNow(1000);
  if (now >= NEXT_TEST.closes) return null;
  const open = now >= NEXT_TEST.opens;
  const left = Math.ceil(((open ? NEXT_TEST.closes : NEXT_TEST.opens) - now) / 1000);
  const units: [string, number][] = [
    ['day', Math.floor(left / 86_400)],
    ['hour', Math.floor(left / 3600) % 24],
    ['minute', Math.floor(left / 60) % 60],
    ['second', left % 60],
  ];

  return (
    <section className="mt-8" aria-labelledby="countdown-heading">
      <h2 id="countdown-heading" className="text-[15px] font-semibold text-ink">
        {open ? 'The test is open. Time left to take it' : 'Time until the next test'}
      </h2>
      <dl className="tabular mt-3 grid max-w-[400px] grid-cols-4 gap-2" role="timer">
        {units.map(([unit, n]) => (
          <div key={unit} className="flex flex-col-reverse rounded-[8px] border border-line bg-paper px-1 py-3 text-center">
            <dt className="mt-1 text-[13px] text-muted">{n === 1 ? unit : `${unit}s`}</dt>
            <dd className="text-[28px] font-semibold leading-none tracking-[-0.02em]">{n}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-[14px] text-muted">{NEXT_TEST.when}</p>
    </section>
  );
}
