import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveLabPage } from './navigation.ts';

const data = {
  steps: ['solve', 'git-2'],
  tickets: [{ key: 'OLD-1', done: false, kind: 'archive', taken: false, mine: false, pr: '' }],
};

test('project roots open the map, retaining a valid focus only in this project', () => {
  assert.equal(resolveLabPage(data, {}, ''), null);
  assert.equal(resolveLabPage(data, { project: 'team' }, '', 'OLD-1')?.focus, 'OLD-1');
  assert.equal(resolveLabPage(data, { project: 'solo' }, '', 'OLD-1')?.focus, undefined);
  assert.equal(resolveLabPage(data, { project: 'team' }, '?task=OLD-1')?.task, undefined);
  assert.equal(resolveLabPage(data, { project: 'other' }, '?project=solo'), null);
});

test('task URLs take precedence over old search params and a map fragment', () => {
  const route = { project: 'solo', task: 'git-2', run: '12' };
  assert.deepEqual(resolveLabPage(data, route, '?map=1&project=team', 'solve'), route);
  assert.deepEqual(resolveLabPage(data, {}, '?project=solo&task=git-2&run=12'), route);
  assert.equal(resolveLabPage(data, {}, '?project=team&task=OLD-1')?.task, 'OLD-1');
});

test('old map links select the right project and never pin a run', () => {
  assert.deepEqual(resolveLabPage(data, {}, '?map=1&node=OLD-1'), {
    project: 'team',
    focus: 'OLD-1',
  });
  assert.deepEqual(resolveLabPage(data, {}, '?project=solo&task=solve&map=1&node=git-2&run=5'), {
    project: 'solo',
    focus: 'git-2',
  });
  assert.equal(resolveLabPage(data, {}, '?map=1&node=missing'), null);
  assert.equal(
    resolveLabPage(data, { project: 'team', task: 'git-2', run: '2' }, '')?.run,
    undefined,
  );
});
