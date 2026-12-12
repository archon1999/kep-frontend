import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';
import { Button, Skeleton, Stack } from '@mui/material';
import { ProblemsListParams } from 'modules/problems/domain/contracts/problems.repository.ts';
import { ProblemListItem } from 'modules/problems/domain/entities/problem.entity.ts';
import EmptyState from 'shared/components/common/EmptyState';
import { RouteListPagination } from 'shared/components/sections/common/FramedListPage';
import ProblemListCard from './ProblemListCard.tsx';
import { ProblemListCardSkeleton } from './ProblemListRow';

interface ProblemsListProps {
  problems: ProblemListItem[];
  listSearch: string;
  isLoading: boolean;
  filter: ProblemsListParams;
  total: number;
  onPageChange: (page: number) => void;
  onReset: () => void;
}

// Browser Back restores the original history entry. The workspace's return link creates a new one.
let lastOpenedRow: { key: string; id: number } | undefined;

const ProblemList = ({
  problems,
  listSearch,
  isLoading,
  filter,
  total,
  onPageChange,
  onReset,
}: ProblemsListProps) => {
  const { t } = useTranslation();
  const { key, state } = useLocation();
  const restored = useRef<string | undefined>(undefined);
  const focusId = lastOpenedRow?.key === key ? lastOpenedRow.id : state?.focusProblemId;

  useEffect(() => {
    if (isLoading || !focusId || restored.current === key) return;
    const frame = requestAnimationFrame(() => {
      restored.current = key;
      const row = document.getElementById(`problem-${focusId}`);
      row?.focus({ preventScroll: true });
      row?.scrollIntoView({ block: 'center', behavior: 'instant' });
    });
    return () => cancelAnimationFrame(frame);
  }, [key, isLoading, focusId]);

  return (
    <>
      {isLoading ? (
        <Stack direction="column" spacing={0} role="status" aria-label={t('common.loading')}>
          {Array.from({ length: Math.min(filter.pageSize ?? 20, 100) }).map((_, idx) => (
            <ProblemListCardSkeleton key={idx} />
          ))}
        </Stack>
      ) : problems.length === 0 ? (
        <EmptyState
          title={t('problems.emptyTitle')}
          description={t('problems.emptySubtitle')}
          kind="search"
          action={
            <Button variant="outlined" onClick={onReset}>
              {t('problems.showAllProblems')}
            </Button>
          }
        />
      ) : (
        <Stack direction="column" spacing={0}>
          {problems.map((problem) => (
            <ProblemListCard
              key={problem.id}
              problem={problem}
              listSearch={listSearch}
              onOpen={() => {
                lastOpenedRow = { key, id: problem.id };
              }}
            />
          ))}
        </Stack>
      )}

      {isLoading && !problems.length ? (
        <Stack direction="row" justifyContent="center" gap={0.5} sx={{ py: 3, px: 1 }}>
          {Array.from({ length: 7 }, (_, index) => (
            <Skeleton key={index} variant="rectangular" width={32} height={40} />
          ))}
        </Stack>
      ) : (
        problems.length > 0 && (
          <RouteListPagination
            count={Math.ceil(total / (filter.pageSize ?? 20))}
            page={filter.page ?? 1}
            onChange={(page) => {
              onPageChange(page);
              window.scrollTo({ top: 0, behavior: 'instant' });
            }}
            disabled={isLoading}
          />
        )
      )}
    </>
  );
};

export default ProblemList;
