import type { GridPaginationModel } from '@mui/x-data-grid';
import { numberParam } from './queryParams.ts';

export const apiPageSizeLimit = 50;

export const pageSizeParam = (max = apiPageSizeLimit) => {
  const positiveInteger = numberParam({ min: 1 });
  return {
    parse: (raw: string | null) => {
      const value = positiveInteger.parse(raw);
      return value === undefined ? undefined : Math.min(value, max);
    },
    serialize: (value: number) => positiveInteger.serialize(Math.min(value, max)),
  };
};

type LoadedPage<T> = {
  page: number;
  pageSize: number;
  count: number;
  total: number;
  pagesCount: number;
  data: T[];
};

/** Keep the most recent copy when the API resolves a shrinking last page. */
export const mergeLoadedPages = <T extends { id?: number | string }>(
  pages: readonly LoadedPage<T>[],
) => {
  const lastPage = pages[pages.length - 1];
  if (!lastPage) return null;

  const currentPages = new Map<number, LoadedPage<T>>();
  for (const page of pages) {
    if (page.page <= lastPage.pagesCount) currentPages.set(page.page, page);
  }
  const entries = Array.from(currentPages.values()).flatMap((page) => page.data);
  return {
    ...lastPage,
    data: Array.from(new Map(entries.map((entry) => [entry.id ?? entry, entry])).values()),
  };
};

export const gridPaginationToPageParams = (paginationModel: GridPaginationModel) => {
  const pageSize = paginationModel.pageSize;
  const offset = paginationModel.page * pageSize;

  return {
    page: paginationModel.page + 1,
    pageSize,
    offset,
  };
};

export const paginateRows = <T>(rows: readonly T[], paginationModel: GridPaginationModel) => {
  const { offset, pageSize } = gridPaginationToPageParams(paginationModel);
  return rows.slice(offset, offset + pageSize);
};
