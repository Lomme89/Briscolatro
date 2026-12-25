import { useCallback, useRef, useState } from 'react';
import { Achievement, Albo, EMPTY_ALBO, newlyEarned, parseAlbo } from '../game/albo';

const ALBO_KEY = 'briscolatro_albo_v1';

function readAlbo(): Albo {
  try {
    return parseAlbo(JSON.parse(localStorage.getItem(ALBO_KEY) || 'null'));
  } catch {
    return { ...EMPTY_ALBO };
  }
}

/** Owns the album and the queue of achievements still to be announced. */
export function useAlbo() {
  const [albo, setAlbo] = useState<Albo>(readAlbo);
  const [announcements, setAnnouncements] = useState<Achievement[]>([]);
  // The ref is the truth: several records can land inside one game callback.
  const alboRef = useRef(albo);

  const record = useCallback((change: (current: Albo) => Albo) => {
    const before = alboRef.current;
    const after = change(before);
    if (after === before) return;
    alboRef.current = after;
    setAlbo(after);
    const earned = newlyEarned(before, after);
    if (earned.length > 0) setAnnouncements((queue) => [...queue, ...earned]);
    try {
      localStorage.setItem(ALBO_KEY, JSON.stringify(after));
    } catch {}
  }, []);

  const dismissAnnouncement = useCallback(() => setAnnouncements((queue) => queue.slice(1)), []);

  const resetAlbo = useCallback(() => {
    alboRef.current = { ...EMPTY_ALBO };
    setAlbo(alboRef.current);
    try {
      localStorage.removeItem(ALBO_KEY);
    } catch {}
  }, []);

  return { albo, record, announcement: announcements[0] ?? null, dismissAnnouncement, resetAlbo };
}
