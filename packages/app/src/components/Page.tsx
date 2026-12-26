import type { ReactNode } from 'react';
import { ThemeToggle } from '../theme/ThemeToggle';
import { Button } from './Button';
import { ExternalLink, feedbackUrl } from './ExternalLink';
import { Logo } from './Logo';

type Props = { children: ReactNode; wide?: boolean; onHome?(): void; onGuide?(): void };

/** App frame: name bar with the logo, theme button, Guide and Feedback, and a centred column for the current screen; `wide` for the grid. */
export function Page({ children, wide = false, onHome = () => {}, onGuide }: Props) {
  const width = wide ? 'max-w-6xl' : 'max-w-4xl';
  return (
    <div className="min-h-screen">
      <header className="border-b border-border bg-surface">
        <div
          className={`mx-auto flex ${width} flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3`}
        >
          <Logo onHome={onHome} />
          <div className="flex items-center gap-4">
            <ThemeToggle />
            {onGuide && (
              <Button variant="quiet" className="h-auto text-small" onClick={onGuide}>
                Guide
              </Button>
            )}
            <ExternalLink href={feedbackUrl}>Feedback</ExternalLink>
          </div>
        </div>
      </header>
      <main className={`mx-auto flex ${width} flex-col gap-6 px-4 py-8`}>{children}</main>
    </div>
  );
}
