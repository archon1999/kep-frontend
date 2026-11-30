export type AppErrorKind = 'stale-client' | 'unexpected';

export const isDeferredResizeNotification = (event: Pick<ErrorEvent, 'error' | 'message'>) =>
  event.error == null &&
  (event.message === 'ResizeObserver loop completed with undelivered notifications.' ||
    event.message === 'ResizeObserver loop limit exceeded');

const STALE_CLIENT_PATTERNS = [
  /ChunkLoadError/i,
  /Loading (?:CSS )?chunk [\w-]+ failed/i,
  /Failed to fetch dynamically imported module/i,
  /Importing a module script failed/i,
  /error loading dynamically imported module/i,
  /Unable to preload CSS/i,
];

const getErrorMessage = (error: unknown): string => {
  if (typeof error === 'string') {
    return error;
  }

  if (error instanceof Error) {
    return `${error.name}: ${error.message}`;
  }

  if (error && typeof error === 'object') {
    const maybeMessage = 'message' in error ? error.message : undefined;
    const maybeStatusText = 'statusText' in error ? error.statusText : undefined;

    if (typeof maybeMessage === 'string') {
      return maybeMessage;
    }

    if (typeof maybeStatusText === 'string') {
      return maybeStatusText;
    }
  }

  return '';
};

export const resolveAppErrorKind = (error: unknown): AppErrorKind => {
  const message = getErrorMessage(error);

  if (STALE_CLIENT_PATTERNS.some((pattern) => pattern.test(message))) {
    return 'stale-client';
  }

  return 'unexpected';
};

const LAST_RELOAD_KEY = 'kep.stale-client-reload-at';
const RELOAD_COOLDOWN_MS = 60_000;
let reloadPending = false;

export const reloadStaleClient = (): boolean => {
  if (reloadPending) return true;
  if (!window.navigator.onLine) return false;

  try {
    const now = Date.now();
    const lastReload = Number(window.sessionStorage.getItem(LAST_RELOAD_KEY));
    if (lastReload > now - RELOAD_COOLDOWN_MS && lastReload <= now) return false;

    window.sessionStorage.setItem(LAST_RELOAD_KEY, String(now));
    reloadPending = true;
    window.location.reload();
    return true;
  } catch {
    reloadPending = false;
    return false;
  }
};
