import { Monitor, X } from 'lucide-react';
import { useState } from 'react';
import { useIsNarrow } from '../hooks/useIsNarrow';

const KEY = 'aptitudelab.laptopTip.v1';

/**
 * On a phone or tablet, a small dismissible tip that the real test is taken
 * on a computer. It never blocks the page.
 */
export function DesktopGate({ children }: { children: React.ReactNode }) {
  const narrow = useIsNarrow();
  const [hidden, setHidden] = useState(() => {
    try {
      return sessionStorage.getItem(KEY) === '1';
    } catch {
      return false;
    }
  });
  const hide = () => {
    setHidden(true);
    try {
      sessionStorage.setItem(KEY, '1');
    } catch {
      /* private mode: just hide for now */
    }
  };
  return (
    <>
      {narrow && !hidden && (
        <div className="no-print flex items-start gap-3 border-b border-line bg-paper px-4 py-2.5 text-[13px] leading-snug text-ink-soft" role="note">
          <Monitor className="mt-0.5 size-4 shrink-0 text-ink" aria-hidden />
          <p className="flex-1">Tip: the real test is on a computer, so a laptop gives the most realistic practice.</p>
          <button type="button" onClick={hide} className="-m-1 rounded p-1 text-muted hover:text-ink" aria-label="Dismiss tip">
            <X className="size-4" aria-hidden />
          </button>
        </div>
      )}
      {children}
    </>
  );
}
