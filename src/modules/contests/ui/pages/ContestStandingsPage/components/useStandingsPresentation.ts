import { useCallback, useEffect, useRef, useState } from 'react';

export function useStandingsPresentation() {
  const surface = useRef<HTMLDivElement>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);
  const wanted = useRef(false);
  const wasNative = useRef(false);
  const [active, setActive] = useState(false);
  const [controls, setControls] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const hideControls = useCallback(() => {
    window.clearTimeout(timer.current);
    setControls(false);
  }, []);
  const showControls = useCallback(() => {
    window.clearTimeout(timer.current);
    setControls(true);
    timer.current = window.setTimeout(() => {
      // Move focus out before hiding the transient toolbar. Keyboard users can
      // reveal it again with Tab without losing the active table position.
      const toolbar = surface.current?.querySelector('[data-presentation-toolbar]');
      if (toolbar?.querySelector(':focus-visible')) return;
      if (toolbar?.contains(document.activeElement))
        surface.current?.focus({ preventScroll: true });
      setControls(false);
    }, 4200);
  }, []);
  const leave = useCallback(() => {
    wanted.current = false;
    hideControls();
    setActive(false);
    if (surface.current && document.fullscreenElement === surface.current)
      void document.exitFullscreen().catch(() => undefined);
    window.requestAnimationFrame(() => lastTrigger.current?.focus({ preventScroll: true }));
  }, [hideControls]);
  const enter = useCallback(() => {
    const node = surface.current;
    if (!node) return;
    lastTrigger.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    wanted.current = true;
    hideControls();
    setActive(true);
    node.focus({ preventScroll: true });
    if (node.requestFullscreen && !document.fullscreenElement) {
      // The CSS presentation also works in embedded browsers without native fullscreen.
      void node
        .requestFullscreen()
        .then(() => {
          if (!wanted.current && document.fullscreenElement === node)
            void document.exitFullscreen().catch(() => undefined);
        })
        .catch(() => undefined);
    }
  }, [hideControls]);
  useEffect(() => {
    const changed = () => {
      const ownsFullscreen = Boolean(
        surface.current && document.fullscreenElement === surface.current,
      );
      if (wasNative.current && !ownsFullscreen && wanted.current) leave();
      wasNative.current = ownsFullscreen;
    };
    const key = (event: KeyboardEvent) => {
      if (!wanted.current) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        leave();
      } else if (event.key === 'Tab') {
        const toolbar = surface.current?.querySelector<HTMLElement>('[data-presentation-toolbar]');
        const wasHidden = !toolbar?.getClientRects().length;
        showControls();
        if (wasHidden) {
          event.preventDefault();
          window.requestAnimationFrame(() => {
            surface.current
              ?.querySelector<HTMLElement>('[data-presentation-toolbar] button:not(:disabled)')
              ?.focus({ preventScroll: true });
          });
        }
      }
    };
    document.addEventListener('fullscreenchange', changed);
    document.addEventListener('keydown', key, true);
    return () => {
      window.clearTimeout(timer.current);
      document.removeEventListener('fullscreenchange', changed);
      document.removeEventListener('keydown', key, true);
    };
  }, [leave, showControls]);
  return { surface, active, controls, enter, leave, showControls, hideControls };
}
