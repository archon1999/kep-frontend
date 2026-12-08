import assert from 'node:assert/strict';
import test from 'node:test';
import { type AttemptListItem, type SimilarProblem, Verdicts } from '../entities/problem.entity.ts';
import { canShowFormatHint, groupPractice, publicFormatExample } from './practice-guidance.ts';

const link = (id: number, problemRating?: number): SimilarProblem => ({
  id,
  title: String(id),
  problemRating,
  difficulty: 1,
  tags: [],
  topics: [],
});

test('practice groups preserve ranking within each group and keep unrated links', () => {
  const items = [link(6, 1300), link(1710, 400), link(691, 200), link(692, 600), link(10)];
  const groups = groupPractice(200, items);
  assert.deepEqual(
    groups.map(({ key, items }) => [key, items.map((p) => p.id)]),
    [
      ['sameLevel', [691]],
      ['nextLevel', [1710, 692]],
      ['challenge', [6]],
      ['other', [10]],
    ],
  );
  assert.deepEqual(groupPractice(undefined, items), [{ key: 'other', items }]);
  assert.deepEqual(groupPractice(300, []), []);
  assert.deepEqual(
    items.map((p) => p.id),
    [6, 1710, 691, 692, 10],
  );
});

test('a 500 point jump is a challenge and easier tasks are marked separately', () => {
  const groups = groupPractice(400, [link(1, 200), link(2, 300), link(3, 500), link(4, 900)]);
  assert.deepEqual(
    groups.map((g) => g.key),
    ['sameLevel', 'challenge', 'easier'],
  );
  assert.deepEqual(
    groups[0].items.map((p) => p.id),
    [2, 3],
  );
});

const pe: AttemptListItem = {
  id: 1,
  user: { username: 'ali' },
  problemId: 1,
  problemTitle: 'A + B',
  lang: 'py',
  langFull: 'Python',
  verdict: Verdicts.OutputFormatError,
  verdictTitle: 'PE',
  canView: true,
};

test('format help is limited to the owner and practice PE', () => {
  assert.equal(canShowFormatHint(pe, 'ali'), true);
  assert.equal(canShowFormatHint(pe, 'someone'), false);
  assert.equal(canShowFormatHint(pe), false);
  for (const change of [
    { contestId: 7 },
    { contestProblemSymbol: 'A' },
    { teamName: 'Team' },
    { canView: false },
    { verdict: Verdicts.WrongAnswer },
  ]) {
    assert.equal(canShowFormatHint({ ...pe, ...change }, 'ali'), false);
  }
});

test('examples use a short public sample only, never a stale SWR value', () => {
  const problem = {
    id: 1,
    difficulty: 1,
    problemRating: 100,
    sampleTests: [{ input: '2\n2', output: '4\r\n' }],
  };
  assert.deepEqual(publicFormatExample(1, problem), { output: '4', numeric: true });
  assert.equal(publicFormatExample(2, problem), null);
  assert.equal(publicFormatExample(1, { ...problem, difficulty: 2, problemRating: 200 }), null);
  assert.equal(publicFormatExample(1, { ...problem, sampleTests: [] }), null);
  for (const output of ['a\nb', '4 ', '\u200b10', 'a'.repeat(61), '']) {
    assert.equal(
      publicFormatExample(1, { ...problem, sampleTests: [{ input: '', output }] }),
      null,
    );
  }
  assert.deepEqual(
    publicFormatExample(1, { ...problem, sampleTests: [{ input: '2', output: 'Yes' }] }),
    { output: 'Yes', numeric: false },
  );
});
