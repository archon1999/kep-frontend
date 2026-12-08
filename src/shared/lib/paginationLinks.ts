export const getPageHref = (
  pathname: string,
  search: string,
  page: number,
  pageKey = 'page',
  hash = '',
) => {
  const params = new URLSearchParams(search);
  if (page <= 1) params.delete(pageKey);
  else params.set(pageKey, String(page));
  const query = params.toString();
  return pathname + (query ? `?${query}` : '') + hash;
};
