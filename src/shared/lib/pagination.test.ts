import assert from 'node:assert/strict';
import test from 'node:test';
import { mergeLoadedPages, pageSizeParam } from './pagination.ts';
import { getPageHref } from './paginationLinks.ts';

test('page sizes respect server and client limits and reject nonintegers', () => {
  assert.equal(pageSizeParam().parse('999'), 50);
  assert.equal(pageSizeParam().serialize(999), '50');
  assert.equal(pageSizeParam(100).parse('100'), 100);
  assert.equal(pageSizeParam().parse('12.5'), undefined);
  assert.equal(pageSizeParam().parse('0'), undefined);
});

test('nested page links retain other filters, pages and sections', () => {
  const query = '?page=3&attemptsPage=4&attemptsPageSize=20&lang=python';
  const href = getPageHref('/problems/1', query, 1, 'attemptsPage', '#attempts');
  assert.equal(href, '/problems/1?page=3&attemptsPageSize=20&lang=python#attempts');
});

test('a shrinking final page replaces stale pages and does not repeat entries', () => {
  const withEntries = (page: number, pagesCount: number, ids: number[]) => ({
    page,
    pagesCount,
    pageSize: 2,
    count: ids.length,
    total: 3,
    data: ids.map((id) => ({ id })),
  });
  const merged = mergeLoadedPages([
    withEntries(1, 3, [1, 2]),
    withEntries(2, 3, [3, 4]),
    withEntries(3, 3, [5]),
    withEntries(2, 2, [2, 3]),
  ]);
  assert.equal(merged?.pagesCount, 2);
  assert.equal(merged?.page, 2);
  assert.deepEqual(
    merged?.data.map((item) => item.id),
    [1, 2, 3],
  );
});
