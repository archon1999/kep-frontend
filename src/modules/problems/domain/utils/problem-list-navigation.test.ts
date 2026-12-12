import assert from 'node:assert/strict';
import test from 'node:test';
import { getListNeighbors, getPageEdge } from './problem-list-navigation.ts';

const results = (page: number, ids: number[]) => ({
  page,
  pageSize: 3,
  total: 7,
  pagesCount: 3,
  data: ids.map((id) => ({ id })),
});

test('arrows follow the returned order, including sparse ids and the final partial page', () => {
  const page = results(2, [2003, 1997, 1973]);
  assert.deepEqual(getListNeighbors(page, 1997), {
    previous: { page: 2, id: 2003 },
    position: { current: 5, total: 7 },
    next: { page: 2, id: 1973 },
  });
  assert.deepEqual(getListNeighbors(page, 2003)?.previous, { page: 1, id: undefined });
  assert.deepEqual(getListNeighbors(page, 1973)?.next, { page: 3, id: undefined });
  assert.equal(getListNeighbors(results(1, [8, 3, 7]), 8)?.previous, false);
  assert.equal(getListNeighbors(results(3, [40]), 40)?.next, false);
  assert.equal(getListNeighbors(page, 2004), undefined);
});

test('a moving page boundary never sends the user back to the problem already open', () => {
  const page = results(2, [7, 2, 4]);
  assert.equal(getPageEdge(page, 'previous', 4), 2);
  assert.equal(getPageEdge(page, 'next', 7), 2);
  assert.equal(getPageEdge(results(3, [4]), 'next', 4), undefined);
});
