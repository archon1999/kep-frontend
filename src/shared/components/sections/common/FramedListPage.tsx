import { PropsWithChildren, ReactNode, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';
import {
  Box,
  Button,
  Pagination,
  PaginationItem,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import EmptyState from 'shared/components/common/EmptyState';
import type { PatternArtworkKind } from 'shared/components/common/PatternArtwork';
import useResolvedRoutePage from 'shared/hooks/useResolvedRoutePage';
import { getPageHref } from 'shared/lib/paginationLinks';
import FramedPage from './FramedPage';

export const ListToolbar = ({ children, caption }: PropsWithChildren<{ caption?: ReactNode }>) => (
  <Stack
    direction="row"
    sx={{
      px: 'var(--kep-content-inset)',
      py: 2,
      gap: 2,
      minHeight: 72,
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      borderBottom: 1,
      borderColor: 'divider',
    }}
  >
    {children}
    {caption && (
      <Typography variant="body2" color="text.secondary">
        {caption}
      </Typography>
    )}
  </Stack>
);

export const ListPagination = ({
  page,
  count,
  onChange,
  disabled,
  pageHref,
}: {
  page: number;
  count: number;
  onChange: (page: number) => void;
  disabled?: boolean;
  pageHref?: (page: number) => string;
}) => {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const visible = count > 1;
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    // Sidebars and multi-column lists can be narrow even on a wide screen.
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(container);
    return () => observer.disconnect();
  }, [visible]);
  if (count <= 1) return null;
  return (
    <Stack
      ref={containerRef}
      direction="row"
      justifyContent="center"
      sx={{ width: '100%', minWidth: 0, px: 1, py: 3 }}
    >
      <Pagination
        aria-label={t('common.pagination.label')}
        count={count}
        page={Math.min(Math.max(page, 1), count)}
        disabled={disabled}
        onChange={(_, value) => {
          if (value === page) return;
          // Leave dialogs and local pagers in place. Route lists scroll inside FramedPage.
          const container = containerRef.current;
          const viewport = pageHref && container?.closest<HTMLElement>('[data-page-scroll]');
          if (viewport && container) {
            const list = container.closest<HTMLElement>(
              '[data-list-start], .MuiDataGrid-root, section',
            );
            const top =
              list && viewport.contains(list)
                ? viewport.scrollTop +
                  list.getBoundingClientRect().top -
                  viewport.getBoundingClientRect().top
                : 0;
            if (top < viewport.scrollTop) viewport.scrollTo({ top, behavior: 'instant' });
          }
          onChange(value);
        }}
        siblingCount={width < 460 ? 0 : 1}
        boundaryCount={width < 320 ? 0 : 1}
        color="primary"
        getItemAriaLabel={(type, page, selected) => {
          if (type === 'page') {
            return t(selected ? 'common.pagination.currentPage' : 'common.pagination.goToPage', {
              page,
            });
          }
          if (type === 'previous' || type === 'next') return t(`common.pagination.${type}`);
          return '';
        }}
        renderItem={(item) => {
          if (!pageHref || item.disabled || item.page === null || item.type.endsWith('ellipsis'))
            return <PaginationItem {...item} />;
          return (
            <PaginationItem
              {...item}
              component="a"
              href={pageHref(item.page)}
              onClick={(event) => {
                // Preserve open-in-new-tab and modified clicks; ordinary clicks
                // keep the existing query-state update and scroll behavior.
                if (
                  event.button ||
                  event.metaKey ||
                  event.ctrlKey ||
                  event.shiftKey ||
                  event.altKey
                )
                  return;
                event.preventDefault();
                item.onClick(event);
              }}
            />
          );
        }}
      />
    </Stack>
  );
};

/** For lists whose page is stored in the URL. Dialog/local pagination stays a button. */
export const RouteListPagination = ({
  pageKey = 'page',
  ...props
}: Parameters<typeof ListPagination>[0] & { pageKey?: string }) => {
  const { pathname, search, hash } = useLocation();
  useResolvedRoutePage(!props.disabled && props.count > 0 ? props.count : undefined, pageKey);
  return (
    <ListPagination
      {...props}
      pageHref={(page) => getPageHref(pathname, search, page, pageKey, hash)}
    />
  );
};

export const ListLoadError = ({ message, onRetry }: { message?: string; onRetry?: () => void }) => {
  const { t } = useTranslation();
  return (
    <Box role="alert">
      <EmptyState
        kind="error"
        title={message ?? t('common.loadFailed')}
        compact
        action={
          onRetry ? (
            <Button variant="outlined" onClick={onRetry}>
              {t('common.retry')}
            </Button>
          ) : undefined
        }
      />
    </Box>
  );
};

export const ListFeedback = ({
  loading,
  error,
  empty,
  emptyTitle,
  emptyMessage,
  errorMessage,
  kind = 'empty',
  onRetry,
  loadingContent,
}: {
  loading: boolean;
  error?: unknown;
  empty: boolean;
  emptyTitle: string;
  emptyMessage: string;
  errorMessage: string;
  kind?: PatternArtworkKind;
  onRetry?: () => void;
  loadingContent?: ReactNode;
}) => {
  if (error) return <ListLoadError message={errorMessage} onRetry={onRetry} />;
  if (loading)
    return (
      loadingContent ?? (
        <Stack direction="column" gap={0}>
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} variant="rectangular" height={260} />
          ))}
        </Stack>
      )
    );
  if (!empty) return null;
  return <EmptyState kind={kind} title={emptyTitle} description={emptyMessage} />;
};

export default FramedPage;
