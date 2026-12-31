import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { scheduleNewYearVisit } from './newYearVisit.ts';

const midnight = Date.parse('2026-12-31T19:00:00Z');

const setup = (t: TestContext, at: number, visible = true) => {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: at });
  const doc = Object.assign(new EventTarget(), { visibilityState: visible ? 'visible' : 'hidden' });
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'document');
  Object.defineProperty(globalThis, 'document', { value: doc, configurable: true });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'document', previous);
    else Reflect.deleteProperty(globalThis, 'document');
  });
  const refresh = t.mock.fn(async () => {});
  const cancel = scheduleNewYearVisit(refresh);
  const show = () => {
    doc.visibilityState = 'visible';
    doc.dispatchEvent(new Event('visibilitychange'));
  };
  return { refresh, cancel, show };
};

test('an open signed-in tab refreshes once during the first Tashkent minute', (t) => {
  const { refresh, show } = setup(t, midnight - 60_000);
  t.mock.timers.tick(59_999);
  assert.equal(refresh.mock.callCount(), 0);
  t.mock.timers.tick(11_000);
  show();
  t.mock.timers.tick(60_000);
  assert.equal(refresh.mock.callCount(), 1);
});

test('background tab waits until it becomes visible within the minute', (t) => {
  const { refresh, show } = setup(t, midnight, false);
  t.mock.timers.tick(59_999);
  assert.equal(refresh.mock.callCount(), 0);
  show();
  assert.equal(refresh.mock.callCount(), 1);
});

test('returning at 00:01 does not trigger the event', (t) => {
  const { refresh, show } = setup(t, midnight, false);
  t.mock.timers.tick(60_000);
  show();
  assert.equal(refresh.mock.callCount(), 0);
});

test('logging out before midnight cancels the refresh', (t) => {
  const { refresh, show, cancel } = setup(t, midnight - 1);
  cancel?.();
  t.mock.timers.tick(20_000);
  show();
  assert.equal(refresh.mock.callCount(), 0);
});

test('no timer remains after the promotion', (t) => {
  const { refresh, show, cancel } = setup(t, midnight + 60_000);
  assert.equal(cancel, undefined);
  show();
  assert.equal(refresh.mock.callCount(), 0);
});
