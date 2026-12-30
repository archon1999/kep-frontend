import assert from 'node:assert/strict';
import test from 'node:test';
import { nextStep, prerequisites, resolveLabPage, searchText } from './navigation.ts';

const data = {
  steps: ['solve', 'git-2'],
  tickets: [{ key: 'OLD-1', done: false, kind: 'projectSlug', taken: false, mine: false, pr: '' }],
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

test('prerequisites start at the first unlocked task and stop at completed work', () => {
  const course = {
    steps: ['ship', 'api', 'server', 'plan'],
    requires: { ship: 'api', api: 'server', server: 'plan' },
    completed: ['plan'],
  };
  assert.equal(nextStep(course), 'server');
  assert.deepEqual(prerequisites(course, 'ship'), ['server', 'api']);
  assert.deepEqual(prerequisites(course, 'server'), []);
  assert.deepEqual(
    prerequisites({ ...course, requires: { ...course.requires, server: 'ship' } }, 'ship'),
    [],
  );
  assert.deepEqual(prerequisites({ ...course, requires: { ship: 'unlisted' } }, 'ship'), []);
});

test('board and map search agree across keyboards and task ID separators', () => {
  assert.equal(searchText('  Git—2 '), searchText('GIT  2'));
  assert.equal(searchText('OLD-10'), searchText('old_10'));
  assert.equal(searchText("O'z KEP"), searchText('O‘z KEP'));
  assert.equal(searchText('SQL-1'), 'sql 1');
});
