import { useEffect, useState } from 'react';

/**
 * Current time, refreshed several times a second. The countdown is always
 * computed as endsAt − now, so it stays accurate when the tab is in the
 * background (browsers slow down timers there) and when the page is refreshed.
 */
export function useNow(intervalMs = 250, active = true) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const tick = () => setNow(Date.now());
    const id = window.setInterval(tick, intervalMs);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [intervalMs, active]);
  return now;
}
