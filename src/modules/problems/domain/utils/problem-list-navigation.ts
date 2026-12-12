import type { PageResult } from '../contracts/problems.repository.ts';

type ListPage = PageResult<{ id: number }>;
type Direction = 'previous' | 'next';

export function getListNeighbors(page: ListPage | undefined, problemId: number) {
  if (!page) return undefined;
  const index = page.data.findIndex((item) => item.id === problemId);
  if (index < 0) return undefined;

  const current = (page.page - 1) * page.pageSize + index + 1;
  return {
    position: { current, total: page.total },
    previous: current > 1 && {
      id: index > 0 ? page.data[index - 1].id : undefined,
      page: index > 0 ? page.page : page.page - 1,
    },
    next: current < page.total && {
      id: index + 1 < page.data.length ? page.data[index + 1].id : undefined,
      page: index + 1 < page.data.length ? page.page : page.page + 1,
    },
  };
}

export function getPageEdge(page: ListPage, direction: Direction, problemId: number) {
  // A result can shift across the page boundary while a solution is being written.
  const items = direction === 'previous' ? [...page.data].reverse() : page.data;
  return items.find((item) => item.id !== problemId)?.id;
}
