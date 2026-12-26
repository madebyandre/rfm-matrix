// Screen switching: the screens and the way back from each are in screens/app-screen.ts.
import { useEffect, useRef, useState } from 'react';
import { Page } from './components/Page';
import { ProjectDataScreen } from './data/ProjectDataScreen';
import { recordStorage } from './diagnostics/diagnostics';
import { GuideScreen } from './guide/GuideScreen';
import { useBack } from './navigation/back';
import { useHeadingFocus } from './navigation/use-heading-focus';
import { OnboardingScreen } from './onboarding/OnboardingScreen';
import { loadSample } from './sample';
import { depthOf, keep, previousScreen, type Screen } from './screens/app-screen';
import { CleanScreen } from './screens/CleanScreen';
import { MapScreen } from './screens/MapScreen';
import { ResultsScreen } from './screens/ResultsScreen';
import { StartScreen } from './screens/StartScreen';
import { UploadScreen } from './screens/UploadScreen';
import { openSavedProject, projectForUpload } from './storage/open-project';
import { markOnboardingDone, readSettings } from './storage/settings';
import { useSavedProjects } from './storage/use-saved-projects';
import { probeStorage, type StorageState } from './storage-probe';
import { forgetTheme } from './theme/theme';

export function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'start' });
  const [guide, setGuide] = useState(false);
  const [storage, setStorage] = useState<StorageState>('checking');
  useEffect(() => {
    void probeStorage().then((state) => {
      setStorage(state);
      recordStorage(state);
    });
  }, []);
  const projects = useSavedProjects(storage === 'available' && screen.name === 'start');
  // The first-upload questions, until answered or skipped once (S11).
  const [ask, setAsk] = useState(true);
  useEffect(() => {
    if (storage === 'available') void readSettings().then((s) => setAsk(!s.onboardingDone));
  }, [storage]);
  function questionsDone() {
    setAsk(false);
    if (storage === 'available') void markOnboardingDone();
  }

  async function openProject(id: string) {
    const opened = await openSavedProject(id);
    if (!opened) return;
    setScreen({
      name: 'results',
      label: opened.project.name,
      load: () => Promise.resolve(opened.input),
      project: opened.project,
      into: opened.into,
    });
  }

  const start = () => setScreen({ name: 'start' });
  const back = () => setScreen(previousScreen(screen));
  useBack(1, depthOf[screen.name], back);
  useBack(3, guide ? 1 : 0, () => setGuide(false));
  const content = useRef<HTMLDivElement>(null);
  useHeadingFocus(content, screen.name);

  return (
    <Page
      wide={screen.name === 'results' && !guide}
      onGuide={() => setGuide(true)}
      onHome={() => {
        setGuide(false);
        start();
      }}
    >
      {guide && <GuideScreen onBack={() => setGuide(false)} />}
      {/* Hidden, not unmounted, while the Guide is open, so the screen and its worker survive. */}
      <div ref={content} className={guide ? 'hidden' : 'contents'}>
        {screen.name === 'start' && (
          <StartScreen
            storage={storage}
            onUpload={() => setScreen({ name: 'upload' })}
            onTrySample={() =>
              setScreen({ name: 'results', label: 'Sample store', load: loadSample })
            }
            projects={projects}
            onOpenProject={(id) => void openProject(id)}
            onProjectData={() => setScreen({ name: 'data' })}
            onProjectOpened={(id) => void openProject(id)}
            {...(screen.notice ? { notice: screen.notice } : {})}
          />
        )}
        {screen.name === 'data' && (
          <ProjectDataScreen
            onBack={back}
            onDeleted={() => {
              forgetTheme();
              setScreen({ name: 'start', notice: 'All data on this device was deleted.' });
            }}
          />
        )}
        {screen.name === 'upload' && (
          <UploadScreen
            onBack={back}
            onContinue={(file, preview) => {
              const next = { file, preview, ...keep(screen) };
              setScreen(
                !screen.into && ask ? { name: 'questions', ...next } : { name: 'map', ...next },
              );
            }}
          />
        )}
        {screen.name === 'questions' && (
          <OnboardingScreen
            fileName={screen.file.name}
            preview={screen.preview}
            onDone={(answers) => {
              questionsDone();
              setScreen({ ...screen, name: 'map', answers });
            }}
            onSkip={() => {
              questionsDone();
              setScreen({ ...screen, name: 'map' });
            }}
          />
        )}
        {screen.name === 'map' && (
          <MapScreen
            fileName={screen.file.name}
            preview={screen.preview}
            onBack={back}
            {...(screen.into ? { previous: screen.into.mapping } : {})}
            {...(screen.answers ? { answers: screen.answers } : {})}
            onConfirm={(plan) =>
              setScreen({
                ...screen,
                name: 'clean',
                plan,
                // Kept in state so the cleaning screen's summary job is not restarted on re-render.
                format: { encoding: screen.preview.encoding, delimiter: screen.preview.delimiter },
              })
            }
          />
        )}
        {screen.name === 'clean' && (
          <CleanScreen
            fileName={screen.file.name}
            file={screen.file}
            plan={screen.plan}
            format={screen.format}
            onBack={back}
            {...(screen.into ? { previous: screen.into } : {})}
            {...(screen.answers ? { startDate: screen.answers } : {})}
            onRun={(chosen) => {
              const { file, format, into } = screen;
              const project = projectForUpload(file.name, into);
              const plan = { ...chosen, segmentMap: project.map };
              setScreen({
                name: 'results',
                label: file.name,
                load: () => Promise.resolve({ source: file, plan, format }),
                // Saved when this browser lets the app keep data (S8).
                ...(storage === 'available' ? { project } : {}),
              });
            }}
          />
        )}
        {screen.name === 'results' && (
          <ResultsScreen
            label={screen.label}
            load={screen.load}
            onStartOver={start}
            {...(screen.project ? { project: screen.project } : {})}
            {...(screen.into
              ? { onUploadNew: () => setScreen({ name: 'upload', ...keep(screen) }) }
              : {})}
          />
        )}
      </div>
    </Page>
  );
}
