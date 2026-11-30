import assert from 'node:assert/strict';
import test from 'node:test';
import {
  isDeferredResizeNotification,
  reloadStaleClient,
  resolveAppErrorKind,
} from './app-error.ts';

test('responsive layouts survive a browser-deferred resize notification and still report thrown errors', () => {
  const message = 'ResizeObserver loop completed with undelivered notifications.';
  assert.equal(isDeferredResizeNotification({ message, error: null }), true);
  assert.equal(isDeferredResizeNotification({ message, error: new Error(message) }), false);
  assert.equal(isDeferredResizeNotification({ message: 'Script error.', error: null }), false);
});

test('only asset loading failures trigger stale client recovery', () => {
  for (const message of [
    'Failed to fetch dynamically imported module: /assets/Contest.js',
    'Importing a module script failed.',
    'error loading dynamically imported module: /assets/Contest.js',
    'Unable to preload CSS for /assets/Contest.css',
  ]) {
    assert.equal(resolveAppErrorKind(new TypeError(message)), 'stale-client');
  }
  assert.equal(resolveAppErrorKind(new TypeError('Failed to fetch')), 'unexpected');
  assert.equal(resolveAppErrorKind(new Error('Cannot read properties of undefined')), 'unexpected');
});

test('duplicate failures share one reload and the next document can fall back', async (t) => {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const entries = new Map<string, string>();
  const reload = t.mock.fn();
  const browser = {
    navigator: { onLine: false },
    sessionStorage: {
      getItem: (key: string) => entries.get(key) ?? null,
      setItem: (key: string, value: string) => entries.set(key, value),
    },
    location: { reload },
  };
  Object.defineProperty(globalThis, 'window', { configurable: true, value: browser });
  t.after(() => {
    if (previousWindow) Object.defineProperty(globalThis, 'window', previousWindow);
    else Reflect.deleteProperty(globalThis, 'window');
  });

  assert.equal(reloadStaleClient(), false);
  browser.navigator.onLine = true;
  const blockedStorage = t.mock.method(browser.sessionStorage, 'setItem', () => {
    throw new Error('Storage unavailable');
  });
  assert.equal(reloadStaleClient(), false);
  assert.equal(reload.mock.callCount(), 0);
  blockedStorage.mock.restore();

  assert.equal(reloadStaleClient(), true);
  assert.equal(reloadStaleClient(), true);
  assert.equal(reload.mock.callCount(), 1);

  // A navigation resets module state while preserving the tab's session storage.
  const nextDocument = await import(new URL('./app-error.ts?reloaded', import.meta.url).href);
  assert.equal(nextDocument.reloadStaleClient(), false);
  const later = Date.now() + 60_000;
  t.mock.method(Date, 'now', () => later);
  assert.equal(nextDocument.reloadStaleClient(), true);
  assert.equal(reload.mock.callCount(), 2);
});
