// The browser's Back button, without a router (ADR-0011). The history is kept as deep as the
// screen on show, and Back runs the same step as the on-screen Back button. Entries are only
// added as the user moves deeper, because browsers may skip ones a page adds by itself.
import { useEffect, useRef } from 'react';

type Layer = { steps: number; back(): void };

/** By level: 1 the app's screen, 2 a view inside the results, 3 the Guide over either. */
const layers = new Map<number, Layer>();
let rewinding = false;
let queued = false;

const appDepth = () => [...layers.values()].reduce((sum, layer) => sum + layer.steps, 0);
const historyDepth = () => (window.history.state as { depth?: number } | null)?.depth ?? 0;

function sync(): void {
  if (rewinding) return;
  const wanted = appDepth();
  const current = historyDepth();
  for (let depth = current + 1; depth <= wanted; depth++) window.history.pushState({ depth }, '');
  if (wanted < current) {
    rewinding = true;
    window.history.go(wanted - current);
  }
}

// Once per batch of changes: one screen leaving as another arrives is a single move.
function schedule(): void {
  if (queued) return;
  queued = true;
  queueMicrotask(() => {
    queued = false;
    sync();
  });
}

function onPopState(): void {
  if (rewinding) {
    rewinding = false;
    sync();
    return;
  }
  // Forward, or an entry left over from before a reload.
  if (historyDepth() >= appDepth()) {
    sync();
    return;
  }
  const top = [...layers].filter(([, layer]) => layer.steps > 0).sort(([a], [b]) => b - a)[0];
  top?.[1].back();
}

if (typeof window !== 'undefined') window.addEventListener('popstate', onPopState);

/** Says how many steps deep this part of the app is, and how to go back one. */
export function useBack(level: 1 | 2 | 3, steps: number, back: () => void): void {
  const latest = useRef(back);
  latest.current = back;
  useEffect(() => {
    layers.set(level, { steps, back: () => latest.current() });
    schedule();
    return () => {
      layers.delete(level);
      schedule();
    };
  }, [level, steps]);
}
