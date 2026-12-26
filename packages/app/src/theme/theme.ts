// Light or dark (DESIGN_BRIEF): the system's setting until the user picks one with the button.
// The choice is kept in the app's settings on this device, with a copy in localStorage: that
// one is written at once, so a reload cannot outrun it, and read before the first paint.
// Delete all data removes both.
import { useSyncExternalStore } from 'react';
import { readSettings, saveTheme } from '../storage/settings';

export type Theme = 'light' | 'dark';

const copyKey = 'rfm-matrix-theme';

// A browser that will not store data throws on any use of localStorage.
function readCopy(): Theme | undefined {
  try {
    const value = window.localStorage.getItem(copyKey);
    return value === 'light' || value === 'dark' ? value : undefined;
  } catch {
    return undefined;
  }
}

function writeCopy(theme: Theme | undefined): void {
  try {
    if (theme) window.localStorage.setItem(copyKey, theme);
    else window.localStorage.removeItem(copyKey);
  } catch {
    // The choice then lasts until the tab closes.
  }
}

let chosen: Theme | undefined;
const listeners = new Set<() => void>();
const systemDark = () => window.matchMedia?.('(prefers-color-scheme: dark)');

function apply(theme: Theme | undefined): void {
  chosen = theme;
  if (theme) document.documentElement.dataset.theme = theme;
  else delete document.documentElement.dataset.theme;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const media = systemDark();
  media?.addEventListener('change', listener);
  return () => {
    listeners.delete(listener);
    media?.removeEventListener('change', listener);
  };
}

const shown = (): Theme => chosen ?? (systemDark()?.matches ? 'dark' : 'light');

/** The theme on screen now. */
export const useTheme = (): Theme => useSyncExternalStore(subscribe, shown);

/** Restores the saved choice; a browser that will not store data simply has none. */
export async function loadTheme(): Promise<void> {
  const saved = await readSettings().then(
    (settings) => settings.theme,
    () => undefined,
  );
  if (saved && !chosen) apply(saved);
}

export function chooseTheme(theme: Theme): void {
  apply(theme);
  writeCopy(theme);
  // Without storage the choice lasts until the tab closes.
  saveTheme(theme).catch(() => {});
}

/** Back to the system's setting, after Delete all data. */
export function forgetTheme(): void {
  writeCopy(undefined);
  apply(undefined);
}

// Before the app renders, so a reload does not flash the system's theme first.
if (typeof document !== 'undefined') {
  const copy = readCopy();
  if (copy) apply(copy);
}
