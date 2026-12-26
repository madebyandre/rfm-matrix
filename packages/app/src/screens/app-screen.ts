// The app's screens (ADR-0011: a small state machine, no router) and the way back from each.
import type { CsvPreview } from '@rfm-matrix/io';
import type { AnalysisPlan, CsvFormat } from '../analysis/protocol';
import type { Onboarding } from '../onboarding/OnboardingScreen';
import type { IntoProject } from '../storage/open-project';
import type { ProjectContext } from './AnalysisView';
import type { AnalysisInput } from './ResultsScreen';

/** Carried through upload: the saved project a new export goes into (journey 4), and the
 * first-upload answers (S11). */
type Carry = { into?: IntoProject; answers?: Onboarding };

export type Screen =
  | { name: 'start'; notice?: string }
  | { name: 'data' }
  | ({ name: 'upload' } & Carry)
  | ({ name: 'questions'; file: File; preview: CsvPreview } & Carry)
  | ({ name: 'map'; file: File; preview: CsvPreview } & Carry)
  | ({
      name: 'clean';
      file: File;
      preview: CsvPreview;
      plan: AnalysisPlan;
      format: CsvFormat;
    } & Carry)
  | {
      name: 'results';
      label: string;
      load(): Promise<AnalysisInput>;
      project?: ProjectContext;
      into?: IntoProject;
    };

export const keep = ({ into, answers }: Carry) => ({
  ...(into ? { into } : {}),
  ...(answers ? { answers } : {}),
});

/** How many Back steps each screen is from the start screen. */
export const depthOf: Record<Screen['name'], number> = {
  start: 0,
  data: 1,
  upload: 1,
  questions: 2,
  map: 2,
  clean: 3,
  results: 1,
};

export function previousScreen(screen: Screen): Screen {
  switch (screen.name) {
    case 'questions':
    case 'map':
      return { name: 'upload', ...keep(screen) };
    case 'clean':
      return { name: 'map', file: screen.file, preview: screen.preview, ...keep(screen) };
    default:
      return { name: 'start' };
  }
}
