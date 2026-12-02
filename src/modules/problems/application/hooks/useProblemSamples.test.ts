import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
// @ts-expect-error jsdom is a test-only runtime dependency without bundled types.
import { JSDOM } from 'jsdom';
import assert from 'node:assert/strict';
import test from 'node:test';
import { type ProblemSamples, useProblemSamples } from './useProblemSamples.ts';

const official = [
  { input: '1 2', output: '3' },
  { input: '2 3', output: '5' },
];

test('problem editor custom samples', async (t) => {
  const dom = new JSDOM('', { url: 'https://example.test' });
  Object.assign(globalThis, {
    window: dom.window,
    document: dom.window.document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  t.after(() => dom.window.close());
  const mount = () => {
    const root = createRoot(document.createElement('div'));
    let model: ProblemSamples;
    type Props = { id: number; tests: typeof official; user: string };
    function View({ id, tests, user }: Props) {
      model = useProblemSamples({ id, sampleTests: tests }, user);
      return null;
    }
    const open = (id = 1, tests = official, user = 'alice') =>
      act(() => root.render(createElement(View, { id, tests, user })));
    return { open, model: () => model, close: () => act(() => root.unmount()) };
  };

  await t.test('editing either field forks exactly once and keeps the other field intact', () => {
    const view = mount();
    view.open();
    const model = view.model;
    act(() => model().editSample('input', '1 2'));
    assert.equal(model().options.length, 2);
    act(() => {
      model().editSample('input', '8');
      model().editSample('input', '8 9\n');
    });
    const id = model().selected.id;
    assert.equal(model().options.length, 3);
    assert.deepEqual(model().selected, { id, input: '8 9\n', output: '3' });
    act(() => model().editSample('output', '17\n'));
    act(() => model().selectSample('official-0'));
    assert.deepEqual(model().selected, { id: 'official-0', ...official[0] });
    act(() => {
      model().selectSample('official-1');
      model().editSample('output', '');
    });
    assert.deepEqual(model().selected, { id: model().selected.id, input: '2 3', output: '' });
    assert.equal(model().options.length, 4);
    act(() => model().selectSample(id));
    view.open(1, [...official, { input: '4 5', output: '9' }]);
    assert.deepEqual(model().selected, { id, input: '8 9\n', output: '17\n' });
    view.close();

    const reopened = mount();
    reopened.open();
    assert.deepEqual(reopened.model().selected, { id, input: '8 9\n', output: '17\n' });
    reopened.close();
  });

  await t.test('blank samples, selection and edits are scoped to each problem and account', () => {
    const view = mount();
    const model = view.model;
    view.open(2, []);
    assert.equal(model().options.length, 0);
    act(() => {
      model().addSample();
      model().addSample();
      model().editSample('output', '0');
    });
    assert.equal(model().options.length, 2);
    const id = model().selected.id;
    view.open(3, []);
    act(() => model().editSample('input', 'no official tests'));
    assert.equal(model().options.length, 1);
    view.open(2, [], 'bob');
    assert.equal(model().options.length, 0);
    view.open(2, []);
    assert.deepEqual(model().selected, { id, input: '', output: '0' });
    act(() => model().selectSample(model().options[0].id));
    assert.equal(model().selected.output, '');
    view.close();
  });

  await t.test('two open editors preserve additions and edits to different fields', () => {
    const a = mount();
    const b = mount();
    a.open(4);
    b.open(4);
    act(() => a.model().editSample('input', '1'));
    const firstId = a.model().selected.id;
    act(() => b.model().editSample('output', '2'));
    assert.equal(b.model().options.length, 4);
    act(() => b.model().selectSample(firstId));
    act(() => a.model().editSample('input', '7'));
    act(() => b.model().editSample('output', '9'));
    assert.deepEqual(b.model().selected, { id: firstId, input: '7', output: '9' });
    a.open(6, []);
    b.open(6, []);
    act(() => a.model().editSample('input', 'from A'));
    act(() => b.model().editSample('input', 'from B'));
    assert.equal(b.model().options.length, 2);
    act(() => {
      dom.window.dispatchEvent(
        new dom.window.StorageEvent('storage', { key: 'problem-6-samples-alice' }),
      );
    });
    assert.equal(a.model().selected.input, 'from A');
    assert.equal(a.model().options.length, 2);
    a.close();
    b.close();
  });

  await t.test('invalid storage and failed writes still allow editing', (context) => {
    dom.window.localStorage.setItem('problem-5-samples-alice', '{');
    const write = context.mock.method(dom.window.Storage.prototype, 'setItem', () => {
      throw new Error('Storage full');
    });
    const view = mount();
    view.open(5);
    act(() => {
      view.model().editSample('output', 'first edit');
      view.model().editSample('input', 'second edit');
    });
    assert.equal(view.model().options.length, 3);
    assert.equal(view.model().selected.output, 'first edit');
    assert.equal(view.model().selected.input, 'second edit');
    assert.equal(view.model().storageError, true);
    write.mock.restore();
    act(() => view.model().editSample('input', 'saved on retry'));
    assert.equal(view.model().storageError, false);
    view.close();
    const reopened = mount();
    reopened.open(5);
    assert.equal(reopened.model().selected.output, 'first edit');
    assert.equal(reopened.model().selected.input, 'saved on retry');
    reopened.close();
  });
});
