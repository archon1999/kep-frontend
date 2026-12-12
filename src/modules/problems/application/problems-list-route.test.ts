import assert from 'node:assert/strict';
import test from 'node:test';
import { buildAdvisorListState, problemsListQueryDefaults } from './problems-list-filters.ts';
import { problemListSearch, workspaceListSchema } from './problems-list-route.ts';

test('catalogue filters survive an editor tab change and crossing a page boundary', () => {
  const state = {
    ...problemsListQueryDefaults,
    page: 2,
    activeTab: 'mostViewed' as const,
    ordering: 'problem_rating,-solved',
    search: 'C++ #2',
    pageSize: 10,
    status: 0,
    tags: [8, 14],
    groups: [1, 5],
    favorites: true,
    character: 'Humoyun',
    difficulty: '2',
    problem_rating_min: '200',
    problem_rating_max: '400',
  };
  const editor = new URLSearchParams(problemListSearch(state, 'problem'));
  assert.equal(editor.get('list'), '2');
  assert.equal(editor.get('listTab'), state.activeTab);
  editor.set('tab', 'attempts');
  editor.set('attemptsPage', '4');
  for (const [key, codec] of Object.entries(workspaceListSchema)) {
    const param = 'param' in codec ? codec.param : key;
    const field = key as keyof typeof state;
    assert.deepEqual(
      codec.parse(editor.get(param)) ?? problemsListQueryDefaults[field],
      state[field],
    );
  }
  const restored = new URLSearchParams(problemListSearch(state, 'list', 3));
  assert.equal(restored.get('page'), '3');
  assert.equal(restored.get('tab'), 'mostViewed');
  assert.equal(restored.get('status'), '0');
  assert.equal(restored.get('search'), 'C++ #2');
  assert.equal(restored.has('list'), false);
  assert.equal(restored.has('attemptsPage'), false);
});

test('first page links distinguish the catalogue from direct problem visits', () => {
  assert.equal(problemListSearch(problemsListQueryDefaults, 'problem'), 'list=1');
  assert.equal(problemListSearch(problemsListQueryDefaults, 'list'), '');
});

test('advisor links use the suggested filter and the original catalogue page size', () => {
  const state = buildAdvisorListState(
    { search: 'graph', status: 2, page: 8, pageSize: 50, favorites: true },
    { tags: [88], ordering: '-id', favorites: false, search: '' },
    'attempts',
  );
  assert.deepEqual(Object.fromEntries(new URLSearchParams(problemListSearch(state, 'problem'))), {
    list: '1',
    listTab: 'attempts',
    ordering: '-id',
    pageSize: '50',
    tags: '88',
  });
});
