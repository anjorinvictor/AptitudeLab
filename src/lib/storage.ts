// Everything is kept in the browser. Nothing is sent anywhere.
//  - The current attempt lives in sessionStorage, so a refresh resumes it
//    (with the timer still running) but closing the tab forgets it.
//  - The list of passages and questions already seen lives in localStorage, so
//    retakes show new ones first, then the ones seen longest ago.

import type { Attempt } from '../types';

const ATTEMPT_KEY = 'aptitudelab.attempt.v3';
const NAME_KEY = 'aptitudelab.candidate.v1';
const SEEN_KEY = 'aptitudelab.seen.v1';

function read<T>(store: Storage | undefined, key: string): T | null {
  try {
    const raw = store?.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(store: Storage | undefined, key: string, value: unknown) {
  try {
    if (value === null) store?.removeItem(key);
    else store?.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be full or disabled (private mode). The app still works in memory.
  }
}

const session = typeof window !== 'undefined' ? window.sessionStorage : undefined;
const local = typeof window !== 'undefined' ? window.localStorage : undefined;

export const loadAttempt = () => read<Attempt>(session, ATTEMPT_KEY);
export const saveAttempt = (a: Attempt | null) => write(session, ATTEMPT_KEY, a);

export const loadName = () => read<string>(session, NAME_KEY) ?? '';
export const saveName = (n: string) => write(session, NAME_KEY, n);

/** Ids already shown, with their order: a higher number was seen more recently. */
export type Seen = ReadonlyMap<string, number>;

export const loadSeen = (): Seen => new Map((read<string[]>(local, SEEN_KEY) ?? []).map((id, i) => [id, i]));

/** Moves the ids to the end of the list, so the order stays oldest first. */
export function addSeen(ids: string[]) {
  const fresh = new Set(ids);
  const list = [...loadSeen().keys()].filter((id) => !fresh.has(id));
  write(local, SEEN_KEY, [...list, ...fresh]);
}
