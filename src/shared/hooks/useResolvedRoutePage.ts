import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { getPageHref } from 'shared/lib/paginationLinks';
import { numberParam } from 'shared/lib/queryParams';

const pageParam = numberParam({ min: 1, max: Number.MAX_SAFE_INTEGER });

/** Replace an out-of-range link once the list has resolved a real page. */
const useResolvedRoutePage = (resolvedPage: number | undefined, pageKey = 'page') => {
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (resolvedPage === undefined) return;
    const rawPage = new URLSearchParams(search).get(pageKey);
    if (rawPage === null) return;
    const requestedPage = pageParam.parse(rawPage);
    if (requestedPage !== undefined && requestedPage <= resolvedPage) return;

    void navigate(
      getPageHref(pathname, search, requestedPage === undefined ? 1 : resolvedPage, pageKey, hash),
      {
        replace: true,
        preventScrollReset: true,
      },
    );
  }, [hash, navigate, pageKey, pathname, resolvedPage, search]);
};

export default useResolvedRoutePage;
