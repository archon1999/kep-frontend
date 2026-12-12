import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildAdvisorFilterPatch,
  buildAdvisorPreviewParams,
  buildProblemsListFilter,
  buildProblemsListPatch,
  canOfferResume,
  characterCountFilters,
  clearedProblemsListFilters,
  problemSearchPatch,
  problemsListQueryDefaults,
} from './problems-list-filters.ts';

test('the resume shortcut stays out of searches, paginated and filtered results', () => {
  const first = buildProblemsListFilter(problemsListQueryDefaults);
  assert.ok(canOfferResume(first));
  assert.ok(canOfferResume({ ...first, ordering: '-id', pageSize: 10 }));
  for (const update of [
    { page: 2 },
    { search: 'Django' },
    { status: 2 },
    { tags: [5] },
    { difficulty: '1' },
    { character: 'Humoyun' },
    { favorites: true },
  ]) {
    assert.equal(canOfferResume({ ...first, ...update }), false);
  }
});

test('problem references and pasted KEP links prioritize the matching number', () => {
  for (const value of [
    '#2003',
    ' № 002003 ',
    '/problems/2003/',
    'kep.uz/problems/2003',
    'https://kep.uz/problems/2003?list=2&ordering=-id&tab=attempts#example',
  ]) {
    assert.deepEqual(problemSearchPatch(value), { search: '2003', ordering: 'relevance' });
    assert.equal(
      buildProblemsListFilter({ ...problemsListQueryDefaults, search: value }).search,
      '2003',
    );
  }
  for (const value of ['XPath #1', 'C#', '42', 'https://example.org/problems/42', '']) {
    assert.deepEqual(problemSearchPatch(value), { search: value });
  }
});

test('character selection is shareable, clearable and excluded from its own counts', () => {
  const selected = buildProblemsListFilter({
    ...problemsListQueryDefaults,
    character: 'Humoyun',
    page: 3,
    tags: [18],
    difficulty: '2',
  });
  assert.equal(selected.character, 'Humoyun');
  const counts = characterCountFilters(selected);
  assert.deepEqual(counts.tags, [18]);
  assert.equal(counts.difficulty, '2');
  assert.equal(counts.character, undefined);
  assert.equal(counts.page, undefined);
  assert.equal(counts.ordering, undefined);
  assert.equal(counts.pageSize, undefined);
  assert.equal(buildProblemsListPatch(clearedProblemsListFilters).character, '');
  assert.equal(buildAdvisorFilterPatch({}).character, '');
});

test('cleared catalog filters become absent API values while zero status stays valid', () => {
  const patch = buildProblemsListPatch({
    category: undefined,
    tags: undefined,
    groups: undefined,
    favorites: undefined,
    status: 0,
    problem_rating_min: undefined,
  });
  const request = buildProblemsListFilter({ ...problemsListQueryDefaults, ...patch });
  assert.equal(request.category, undefined);
  assert.deepEqual(request.tags, []);
  assert.deepEqual(request.groups, []);
  assert.equal(request.favorites, undefined);
  assert.equal(request.status, 0);
  assert.equal(request.problem_rating_min, undefined);
});

test('advisor replaces its managed criteria without losing user search, favorites, tab, or page size', () => {
  const previous = {
    ...problemsListQueryDefaults,
    search: 'graph',
    favorites: true,
    activeTab: 'mostViewed' as const,
    page: 7,
    pageSize: 50,
    category: '3',
    tags: [2],
    lang: 'cpp',
    difficulty: '5',
    has_checker: 'true',
  };
  const next = {
    ...previous,
    ...buildAdvisorFilterPatch({
      problem_rating_min: '1200',
      problem_rating_max: '1600',
      groups: [9],
    }),
  };
  assert.equal(next.page, 1);
  assert.equal(next.pageSize, 50);
  assert.equal(next.search, 'graph');
  assert.equal(next.favorites, true);
  assert.equal(next.activeTab, 'mostViewed');
  assert.equal(next.lang, '');
  assert.equal(next.category, '');
  assert.equal(next.difficulty, '');
  assert.equal(next.has_checker, '');
  assert.deepEqual(next.tags, []);
  assert.deepEqual(next.groups, [9]);
  assert.equal(next.problem_rating_min, '1200');
  assert.equal(next.problem_rating_max, '1600');
});

test('preview requests the first three problems from the same catalogue the viewer will open', () => {
  const current = {
    ...problemsListQueryDefaults,
    search: 'graph',
    favorites: true,
    groups: [3],
    status: 1,
    lang: 'sql',
    page: 4,
    pageSize: 30,
  };
  const option = { tags: [61], ordering: '-problem_rating,solved', competitive_langs_only: 'true' };
  const catalogue = buildProblemsListFilter({ ...current, ...buildAdvisorFilterPatch(option) });
  const preview = buildAdvisorPreviewParams(buildProblemsListFilter(current), option);
  assert.deepEqual(preview, { ...catalogue, pageSize: 3 });
  assert.equal(preview.page, 1);
  assert.equal(preview.search, 'graph');
  assert.equal(preview.favorites, true);
});

test('expanding a recommendation explicitly clears search and favorites while keeping the skill and status', () => {
  const current = { ...problemsListQueryDefaults, search: 'abc', favorites: true, page: 6 };
  const patch = {
    search: '',
    favorites: false,
    status: 2,
    tags: [88],
    exclusive_lang: 'sql',
    ordering: 'problem_rating,id',
  };
  const preview = buildAdvisorPreviewParams(buildProblemsListFilter(current), patch);
  assert.equal(preview.search, undefined);
  assert.equal(preview.favorites, undefined);
  assert.equal(preview.status, 2);
  assert.deepEqual(preview.tags, [88]);
  assert.deepEqual(preview, {
    ...buildProblemsListFilter({ ...current, ...buildAdvisorFilterPatch(patch) }),
    pageSize: 3,
  });
});

test('a topic from the statement survives filtering and disappears on clear or advisor selection', () => {
  const route = { ...problemsListQueryDefaults, topic: 42, tags: [3] };
  const active = buildProblemsListFilter(route);
  assert.equal(active.topic, 42);
  assert.deepEqual(active.tags, [3]);
  assert.equal(characterCountFilters(active).topic, 42);
  assert.equal(buildProblemsListPatch({ topic: undefined }).topic, undefined);
  assert.equal(
    buildProblemsListFilter({ ...route, ...buildAdvisorFilterPatch({}) }).topic,
    undefined,
  );
  assert.equal(
    buildProblemsListFilter({ ...route, ...buildProblemsListPatch(clearedProblemsListFilters) })
      .topic,
    undefined,
  );
});
