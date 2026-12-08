import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  type Query,
  completionLanguage,
  headerSuggestions,
  localCompletions,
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
    localCompletions('cpp', scope, source, 'v.', '', true).items.map((item) => item.label);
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

test('serve common prefixes locally and hand unusual names back to clangd', () => {
  for (const [before, word, name] of [
    ['', 'in', 'int'],
    ['int ', 'mai', 'main'],
    ['std::', '', 'vector'],
    ['std::', 'vec', 'vector'],
    ['std::', 'so', 'sort'],
  ]) {
    const plan = localCompletions('cpp', 1, before + word, before, word, !word);
    assert.ok(plan.immediate && plan.incomplete);
    assert.ok(plan.items.some((item) => item.label === name));
  }
  for (const [before, word] of [
    ['std::', 'launder'],
    ['mine::', 'sort'],
    ['', 'solveProblem'],
  ]) {
    assert.equal(localCompletions('cpp', 1, before + word, before, word, false).immediate, false);
  }
});

test('keep editor sessions available for custom, shadowed and ambiguous types', () => {
  const cpp = (source: string, triggered = true) =>
    localCompletions('cpp', 1, source, 'x.', '', triggered);
  assert.equal(
    localCompletions('cpp', 1, 'std::vector<int> x;', 'obj.x.', '', true).immediate,
    false,
  );
  assert.equal(cpp('const std::vector<int> x;').immediate, false);
  assert.equal(cpp('Widget x; // std::vector<int> x;').immediate, false);
  for (const [declaration, name] of [
    ['std::vector<int> x;', 'shrink_to_fit'],
    ['std::pair<int,int> x;', 'second'],
    ['using namespace std; bitset<10> x;', 'count'],
    ['std::unordered_map<int, int> x;', 'try_emplace'],
    ['std::list<int> x;', 'splice'],
  ]) {
    const plan = cpp(declaration);
    assert.ok(plan.immediate && !plan.incomplete);
    assert.ok(plan.items.some((item) => item.label === name));
    assert.equal(cpp(declaration, false).immediate, false);
  }
  for (const source of [
    'Widget x;',
    'vector<int> x;',
    'auto x=build();',
    'std::vector<int> x; { Widget x;',
  ]) {
    assert.equal(cpp(source).immediate, false);
  }
});

test('respect the judge standard in offline suggestions', () => {
  for (const type of ['string', 'map<int,int>', 'unordered_multiset<int>']) {
    const cpp = (scope: number | 'playground') =>
      localCompletions('cpp', scope, 'std::' + type + ' s;', 's.', '', true).items;
    assert.ok(!cpp(1).some((item) => item.label === 'contains'));
    assert.ok(cpp('playground').some((item) => item.label === 'contains'));
  }
});

test('keep common Python members available while the worker is starting', () => {
  const python = (source: string, variable = 'a') =>
    localCompletions('python', 1, source, variable + '.', '', true);
  for (const [source, name] of [
    ['a = [1,2]', 'append'],
    ['a = input().split()', 'index'],
    ['a: dict = {}', 'items'],
    ['a = set()', 'add'],
    ['from collections import deque\na = deque()', 'popleft'],
    ['a = list()\na = input()', 'split'],
    ['a = "ABC"', 'lower'],
  ]) {
    const plan = python(source);
    assert.equal(plan.immediate, false);
    assert.ok(plan.items.some((item) => item.label === name));
  }
  assert.ok(python('import heapq', 'heapq').items.some((item) => item.label === 'heappush'));
  assert.deepEqual(python('a = []\na = UserType()').items, []);
  assert.deepEqual(python('a = UserType()').items, []);
  assert.deepEqual(python('', 'constructor').items, []);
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
    for (const type of ['list', 'dict', 'set', 'deque', 'str', 'tuple']) {
      const code = 'from collections import deque\na = ' + type + '()\na.';
      const actual = labels(code);
      const local = localCompletions('python', 1, code, 'a.', '', true).items;
      assert.ok(local.length);
      for (const { label } of local) assert.ok(actual.includes(label), type + '.' + label);
    }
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

test('back off on busy C++ replies, retry once and only send the newest edit', async (t) => {
  const sent: Query[] = [];
  const timers = new Map<number, { ms: number; run: () => void }>();
  let next = 0;
  const clock = {
    location: new URL('https://kep.uz/problems/1'),
    setTimeout(run: () => void, ms: number) {
      timers.set(++next, { ms, run });
      return next;
    },
    clearTimeout(id: number) {
      timers.delete(id);
    },
  };
  const advance = () => {
    const pending = [...timers.entries()];
    assert.equal(pending.length, 1);
    const [id, timer] = pending[0];
    assert.ok(timer.ms >= 1550 && timer.ms < 2000);
    timers.delete(id);
    timer.run();
  };
  const sockets: MockSocket[] = [];
  class MockSocket {
    static OPEN = 1;
    readyState = 1;
    onopen?: () => void;
    onmessage?: (event: { data: string }) => void;
    constructor(url: URL) {
      assert.equal(url.href, 'wss://kep.uz/ws/editor/cpp/?scope=1');
      sockets.push(this);
    }
    send(data: string) {
      sent.push(JSON.parse(data));
    }
    respond(busy: boolean) {
      const id = sent[sent.length - 1].id;
      this.onmessage?.({
        data: JSON.stringify({ id, busy, items: busy ? [] : [{ label: 'custom' }] }),
      });
    }
    close() {
      this.readyState = 3;
    }
  }
  for (const [name, value] of Object.entries({
    WebSocket: MockSocket,
    window: clock,
    location: clock.location,
  })) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { value, configurable: true });
    t.after(() => {
      if (previous) Object.defineProperty(globalThis, name, previous);
      else Reflect.deleteProperty(globalThis, name);
    });
  }
  const session = new CompletionSession('cpp', 1);
  const request = (source: string) =>
    session.complete({ source, line: 1, column: source.length + 1 }, () => false);
  const first = request('x.');
  assert.equal(sockets.length, 1);
  const ws = sockets[0];
  ws.onopen?.();
  ws.respond(true);
  const stale = request('x.c');
  const newest = request('x.cu');
  assert.deepEqual(await first, []);
  assert.deepEqual(await stale, []);
  assert.equal(sent.length, 1);
  advance();
  ws.respond(true);
  advance();
  ws.respond(false);
  assert.deepEqual(await newest, [{ label: 'custom' }]);
  assert.deepEqual(
    sent.map((message) => message.source),
    ['x.', 'x.cu', 'x.cu'],
  );
  const last = request('other.');
  ws.respond(true);
  advance();
  ws.respond(true);
  assert.deepEqual(await last, []);
  assert.equal(sent.length, 5);
  const pending = request('x.');
  session.dispose();
  assert.deepEqual(await pending, []);
  assert.equal(timers.size, 0);
  assert.equal(ws.readyState, 3);
});
