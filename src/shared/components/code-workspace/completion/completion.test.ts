import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  type Query,
  completionLanguage,
  fallback,
  headerSuggestions,
  sameWord,
} from './completion.ts';
import { openPython } from './python.ts';
import { CompletionSession } from './session.ts';

test('a slow result may complete the same word but must not replace a new expression', () => {
  assert.ok(sameWord('v.\nnext', 'v.push_\nnext', 2));
  assert.ok(sameWord('q.', 'q.po', 2));
  assert.ok(!sameWord('q.', 'x.po', 2));
  assert.ok(!sameWord('q.', 'q.pop().', 2));
  assert.ok(!sameWord('q.po', 'q.p', 4));
});

test('only Python and C++ get a completion channel', () => {
  assert.equal(completionLanguage('python'), 'python');
  assert.equal(completionLanguage('py'), 'python');
  assert.equal(completionLanguage('cpp'), 'cpp');
  assert.equal(completionLanguage('js'), undefined);
  assert.equal(completionLanguage('kep'), undefined);
});

test('fall back to local STL members and judge-specific headers without a socket', () => {
  const members = (scope: number | 'playground', source: string) =>
    fallback('cpp', scope, source, 'v.').map((item) => item.label);
  assert.ok(members(1, 'std::vector<int> v;').includes('push_back'));
  assert.ok(members(1, 'queue<int> v;').includes('front'));
  assert.ok(!members(1, 'std::map<int, int> v;').includes('contains'));
  assert.ok(members('playground', 'std::map<int, int> v;').includes('contains'));
  assert.deepEqual(members(1, 'constructor v;'), []);
  assert.deepEqual(headerSuggestions('#include <bits/'), {
    name: 'bits/',
    headers: ['bits/stdc++.h'],
  });
  assert.equal(headerSuggestions('if (a <'), undefined);
});

test('use the real Python 3.12 WASM standard library and infer user types', async () => {
  const binary = new URL(import.meta.resolve('pyrefly-wasm/pyrefly_wasm_bg.wasm'));
  const state = await openPython(readFileSync(binary));
  try {
    const labels = (source: string) => {
      state.updateSingleFile('main.py', source);
      const lines = source.split('\n');
      return state
        .autoComplete(lines.length, lines[lines.length - 1].length + 1)
        .map((item) => item.label);
    };
    assert.ok(labels('a=[1,2]\na.').includes('append'));
    assert.ok(labels('from collections import deque\nq=deque()\nq.').includes('popleft'));
    assert.ok(labels('class T:\n    def solve(self): ...\nx=T()\nx.').includes('solve'));
    assert.ok(labels('import itertools\nitertools.').includes('batched'));
    assert.ok(!labels('import copy\ncopy.').includes('replace'));
  } finally {
    state.free();
  }
});

test('coalesce rapid changes and release pending requests on disposal', async (t) => {
  const messages: Query[] = [];
  let respond: (id: number) => void;
  let terminated = false;
  class WorkerMock {
    onmessage?: (event: unknown) => void;
    postMessage(data: Query) {
      messages.push(data);
      respond = (id) => this.onmessage?.({ data: { id, items: [{ label: 'append' }] } });
    }
    terminate() {
      terminated = true;
    }
  }
  Object.defineProperty(globalThis, 'Worker', { value: WorkerMock, configurable: true });
  Object.defineProperty(globalThis, 'window', { value: globalThis, configurable: true });
  t.after(() => {
    Reflect.deleteProperty(globalThis, 'Worker');
    Reflect.deleteProperty(globalThis, 'window');
  });
  const engine = new CompletionSession('python', 'playground');
  const request = (source: string) => engine.complete({ source, line: 1, column: 1 }, () => false);
  const first = request('a.');
  const stale = request('a.a');
  const last = request('a.ap');
  assert.deepEqual(await stale, []);
  assert.equal(messages.length, 1);
  respond!(1);
  assert.deepEqual(await first, [{ label: 'append' }]);
  assert.equal(messages[1].source, 'a.ap');
  engine.dispose();
  assert.deepEqual(await last, []);
  assert.ok(terminated);
});
