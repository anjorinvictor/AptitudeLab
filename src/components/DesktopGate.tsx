import { Monitor } from 'lucide-react';
import { useEffect, useState } from 'react';

const MIN_WIDTH = 1024;

function useIsNarrow() {
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.innerWidth < MIN_WIDTH);
  useEffect(() => {
    const onResize = () => setNarrow(window.innerWidth < MIN_WIDTH);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return narrow;
}

/**
 * The assessment is built for laptops and desktops. On a small screen this
 * explains why, and lets the person continue if they choose to.
 */
export function DesktopGate({ children }: { children: React.ReactNode }) {
  const narrow = useIsNarrow();
  const [dismissed, setDismissed] = useState(false);
  if (!narrow || dismissed) return <>{children}</>;
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-6 py-12">
      <div className="panel max-w-md p-8">
        <Monitor className="size-8 text-ink" strokeWidth={1.6} aria-hidden />
        <h1 className="mt-5 text-[22px] font-semibold leading-tight">Use a laptop or desktop for this assessment</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
          AptitudeLab is laid out like the real online test: the passage or chart sits beside the question, with a timer and question list alongside. That
          needs a screen at least {MIN_WIDTH} pixels wide. On a phone you will spend your time scrolling instead of answering.
        </p>
        <button type="button" className="btn btn-secondary mt-6 w-full" onClick={() => setDismissed(true)}>
          Continue on this screen anyway
        </button>
      </div>
    </div>
  );
}
