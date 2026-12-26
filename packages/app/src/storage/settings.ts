// App preferences on this device (SCHEMA.md "settings"): whether the first-upload questions were
// answered (S11), and the chosen theme. Reading never creates the database.
import { dbExists, openDb } from './db';
import type { SettingsRecord } from './schema';

const fresh: SettingsRecord = { onboardingDone: false };

export async function readSettings(): Promise<SettingsRecord> {
  if (!(await dbExists())) return fresh;
  const db = await openDb();
  try {
    return (await db.get('settings', 'app')) ?? fresh;
  } finally {
    db.close();
  }
}

async function change(patch: Partial<SettingsRecord>): Promise<void> {
  const db = await openDb();
  try {
    const current = (await db.get('settings', 'app')) ?? fresh;
    await db.put('settings', { ...current, ...patch }, 'app');
  } finally {
    db.close();
  }
}

export const markOnboardingDone = () => change({ onboardingDone: true });

export const saveTheme = (theme: 'light' | 'dark') => change({ theme });
