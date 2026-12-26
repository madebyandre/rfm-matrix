// When the screen changes, focus moves to its heading and the page starts at the top, so keyboard
// and screen-reader users are not left on a button that has gone.
import { type RefObject, useEffect, useRef } from 'react';

export function useHeadingFocus(container: RefObject<HTMLElement | null>, screen: string): void {
  const previous = useRef(screen);
  useEffect(() => {
    if (previous.current === screen) return;
    previous.current = screen;
    const inside = container.current;
    const heading =
      inside?.querySelector<HTMLElement>('h1, h2:not([data-panel-heading])') ??
      inside?.closest('main')?.querySelector<HTMLElement>('h1');
    if (!heading) return;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    window.scrollTo?.(0, 0);
  }, [container, screen]);
}
