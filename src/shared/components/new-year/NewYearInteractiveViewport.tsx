import { useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { matchPath, useLocation } from 'react-router';
import { useAuth } from 'app/providers/AuthProvider';
import { getIndividualAlias, resources } from 'app/routes/resources';
import {
  getNewYear,
  newYearStorageKey,
  setNewYearPreferences,
  useNewYear,
} from './newYearPreferences';
import { playSnowmanChime } from './useNewYearAudio';

const assetRoot = '/winter-2026/';
const version = '?v=10';

interface PixelSnowEngine {
  start(
    context: CanvasRenderingContext2D,
    offset: number,
    scale: number,
    ink: string,
    moving: boolean,
    compact: boolean,
  ): void;
  pause(): void;
}

type PixelSnowModule = { PixelSnow: new () => PixelSnowEngine };

type ExtrasLabels = {
  show: string;
  hide: string;
  play: string;
  surprises: string;
  times: string;
};

interface ExtrasOwner {
  scene: { header: HTMLElement | null; motion: MediaQueryList };
  events: AbortController;
  getAttribute(name: string): string | null;
  hasAttribute(name: string): boolean;
  key: string;
  lang: string;
  readonly prefs: ReturnType<typeof getNewYear>;
  readonly effect: ReturnType<typeof getNewYear>['effect'];
  trigger: HTMLElement | null;
  player: { chime(): void };
  change: typeof setNewYearPreferences;
}

interface ExtrasController {
  sync(labels: ExtrasLabels): void;
  destroy(): void;
}

type ExtrasModule = { WinterExtras: new (owner: ExtrasOwner) => ExtrasController };

function PixelSnowCanvas({ motion, revision }: { motion: boolean | null; revision: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const events = new AbortController();
    const options = { signal: events.signal };
    let engine: PixelSnowEngine | undefined;
    let printing = false;

    const refresh = () => {
      engine?.pause();
      canvas.removeAttribute('data-snow-interactive');
      if (!engine || document.hidden || printing) return;
      const box = canvas.getBoundingClientRect();
      if (box.width < 1 || box.height < 1) return;
      const scale = Math.min(1, Math.sqrt(4_000_000 / (box.width * box.height)));
      canvas.width = Math.max(1, Math.round(box.width * scale));
      canvas.height = Math.max(1, Math.round(box.height * scale));
      const moving = motion ?? !media.matches;
      canvas.toggleAttribute('data-snow-interactive', moving);
      engine.start(context, box.top, scale, getComputedStyle(canvas).color, moving, true);
    };

    const size = new ResizeObserver(refresh);
    size.observe(canvas);
    const scheme = new MutationObserver(refresh);
    scheme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-kep-color-scheme', 'class', 'style'],
    });
    media.addEventListener('change', refresh, options);
    document.addEventListener('visibilitychange', refresh, options);
    window.addEventListener(
      'beforeprint',
      () => {
        printing = true;
        refresh();
      },
      options,
    );
    window.addEventListener(
      'afterprint',
      () => {
        printing = false;
        refresh();
      },
      options,
    );

    const url = assetRoot + 'pixel-snow.js' + version;
    void (import(/* @vite-ignore */ url) as Promise<PixelSnowModule>)
      .then(({ PixelSnow }) => {
        if (events.signal.aborted) return;
        engine = new PixelSnow();
        refresh();
      })
      .catch(() => {});

    return () => {
      events.abort();
      engine?.pause();
      size.disconnect();
      scheme.disconnect();
      canvas.removeAttribute('data-snow-interactive');
    };
  }, [motion, revision]);

  return (
    <canvas
      ref={canvasRef}
      className="kep-new-year-art kep-new-year-viewport"
      aria-hidden="true"
      data-new-year-effect="snow"
    />
  );
}

export default function NewYearInteractiveViewport() {
  const { effect, snowMotion, revision, snowman, snowmanPosition, surprises } = useNewYear();
  const { currentUser } = useAuth();
  const { pathname, search } = useLocation();
  const journalTests =
    Boolean(getIndividualAlias(pathname) || matchPath(resources.Individual, pathname)) &&
    new URLSearchParams(search).get('tab') === 'tests';
  const { t, i18n } = useTranslation();
  const extrasRef = useRef<ExtrasController | null>(null);
  const userId = currentUser?.id ?? currentUser?.username;
  const language = i18n.resolvedLanguage ?? i18n.language;
  const labels = useMemo(
    () => ({
      show: t('menu.newYear.snowmanShow'),
      hide: t('menu.newYear.snowmanHide'),
      play: t('menu.newYear.snowmanPlay'),
      surprises: t('menu.newYear.surprises'),
      times: t('menu.newYear.surpriseTimes'),
    }),
    [t, language],
  );

  useEffect(() => {
    if (journalTests) return;
    const events = new AbortController();
    const button = document.querySelector<HTMLElement>('.kep-new-year-trigger');
    const attributes: Record<string, string> = {
      'overlay-z': '3',
      'compact-snow': '',
    };
    if (userId !== undefined && userId !== null) attributes['user-id'] = String(userId);
    if (pathname.startsWith('/problems/') || pathname.includes('/problem/'))
      attributes['snowman-top'] = '';

    const owner: ExtrasOwner = {
      scene: {
        header: button?.closest('header') ?? null,
        motion: window.matchMedia('(prefers-reduced-motion: reduce)'),
      },
      events,
      getAttribute: (name) => attributes[name] ?? null,
      hasAttribute: (name) => Object.prototype.hasOwnProperty.call(attributes, name),
      key: newYearStorageKey,
      lang: language,
      get prefs() {
        return getNewYear();
      },
      get effect() {
        return getNewYear().effect;
      },
      trigger: button,
      player: { chime: playSnowmanChime },
      change: setNewYearPreferences,
    };
    const url = assetRoot + 'extras.js' + version;
    void (import(/* @vite-ignore */ url) as Promise<ExtrasModule>)
      .then(({ WinterExtras }) => {
        if (events.signal.aborted) return;
        extrasRef.current = new WinterExtras(owner);
        extrasRef.current.sync(labels);
      })
      .catch(() => {});

    return () => {
      extrasRef.current?.destroy();
      extrasRef.current = null;
      events.abort();
    };
  }, [pathname, userId, language, labels, journalTests]);

  useEffect(() => {
    extrasRef.current?.sync(labels);
  }, [effect, snowman, snowmanPosition, surprises, labels]);

  if (
    journalTests ||
    matchPath(resources.TestPass, pathname) ||
    matchPath(resources.TestReview, pathname)
  )
    return null;
  return effect === 'snow' ? <PixelSnowCanvas motion={snowMotion} revision={revision} /> : null;
}
