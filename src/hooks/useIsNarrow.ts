import { useEffect, useState } from 'react';

/** Below this width the test uses its single-column phone layout. */
export const NARROW_MAX = 1023;

export function useIsNarrow() {
  const query = `(max-width: ${NARROW_MAX}px)`;
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setNarrow(m.matches);
    on();
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, [query]);
  return narrow;
}
