import { SITE_NAME } from './routes.ts';

/** Search titles may be descriptive while the visible page names stay short. */
export const formatSeoTitle = (title?: string) => {
  const value = title?.replace(/\s+/g, ' ').trim();
  return !value || value === SITE_NAME ? SITE_NAME : `${value} - ${SITE_NAME}`;
};
