import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router';
import { Box, Button, IconButton, Stack, useMediaQuery, useTheme } from '@mui/material';
import { resources } from 'app/routes/resources';
import { useProblemsRatingPage } from 'modules/problems/application/hooks/useProblemsRatingPage';
import { useRatingSearch } from 'modules/problems/application/hooks/useRatingSearch';
import { ratingPeriods } from 'modules/problems/domain/utils/problem-rating';
import {
  RankingPeriods,
  RankingToolbar,
  RankingTotal,
} from 'modules/problems/ui/shared/components/ProblemRanking';
import ProblemsRatingDataGrid from 'modules/problems/ui/shared/components/ProblemsRatingDataGrid';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import FramedPage from 'shared/components/sections/common/FramedPage';
import PageHeader from 'shared/components/sections/common/PageHeader';
import { formatInteger } from 'shared/lib/numberFormat';
import ProblemsRatingPagePeriodRatings from './ProblemsRatingPagePeriodRatings';
import { RatingSearch, RatingSearchResult } from './RatingSearch';

const ProblemsRatingPage = () => {
  const { t, i18n } = useTranslation();
  const model = useProblemsRatingPage();
  const { period, changePeriod, me, username, showRank, query } = model;
  const search = useRatingSearch(period === 'all');
  const container = useRef<HTMLDivElement>(null);
  const [target, setTarget] = useState<{ name: string; rank: number }>();
  const mobile = useMediaQuery(useTheme().breakpoints.down('sm'));
  const historyPath =
    resources.ProblemsRatingHistory + (period === 'all' ? '' : '?period=' + period);
  useEffect(() => {
    // Ignore the previous page (and the separate pinned row) while the router loads the target.
    if (
      !target ||
      query.isLoading ||
      !query.data?.data.some(
        (row) => row.user.username === target.name && row.rowIndex === target.rank,
      )
    )
      return;
    const frame = requestAnimationFrame(() => {
      const rows = container.current?.querySelectorAll<HTMLElement>('[data-rating-user]');
      const row = Array.from(rows ?? []).find((el) => el.dataset.ratingUser === target.name);
      row?.scrollIntoView({ block: 'center' });
      setTarget(undefined);
    });
    return () => cancelAnimationFrame(frame);
  }, [target, query.isLoading, query.data]);
  return (
    <FramedPage>
      <PageHeader
        title={t('problems.rating.title')}
        backTo={resources.Problems}
        actionComponent={
          mobile ? undefined : (
            <Button
              component={RouterLink}
              to={historyPath}
              startIcon={<IconifyIcon icon="mdi:history" fontSize={19} />}
              sx={{ textTransform: 'none' }}
            >
              {t('problems.ratingHistory.breadcrumb')}
            </Button>
          )
        }
      />
      <Box ref={container} data-list-start sx={{ containerType: 'inline-size', minWidth: 0 }}>
        <RankingToolbar>
          <Stack direction="row" alignItems="center" gap={1} sx={{ alignSelf: 'stretch' }}>
            <RankingPeriods
              options={['all', ...ratingPeriods]}
              value={period}
              onChange={changePeriod}
            />
            {mobile && (
              <IconButton
                component={RouterLink}
                to={historyPath}
                color="primary"
                aria-label={t('problems.ratingHistory.title')}
                size="small"
              >
                <IconifyIcon icon="mdi:history" fontSize={21} />
              </IconButton>
            )}
          </Stack>
          {period === 'all' ? (
            <Stack direction="row" alignItems="center" gap={1.5} sx={{ minWidth: 0 }}>
              <Box sx={{ '@container (max-width: 1120px)': { display: 'none' } }}>
                <RankingTotal total={query.data?.total} />
              </Box>
              {me && me.rowIndex > 0 && (
                <Button
                  size="small"
                  color="primary"
                  variant="soft"
                  aria-label={
                    t('problems.ranking.mine') + ' · #' + formatInteger(me.rowIndex, i18n.language)
                  }
                  title={t('problems.ranking.mine')}
                  sx={{
                    borderRadius: 2,
                    textTransform: 'none',
                    whiteSpace: 'nowrap',
                    minHeight: 35,
                    px: 1.25,
                  }}
                  onClick={() => {
                    setTarget({ name: me.user.username, rank: me.rowIndex });
                    showRank(me.rowIndex);
                  }}
                >
                  <Box
                    component="span"
                    sx={{ mr: 0.5, '@container (max-width: 440px)': { display: 'none' } }}
                  >
                    {t('problems.ranking.mine')} ·
                  </Box>
                  <IconifyIcon
                    icon="mdi:account-outline"
                    fontSize={17}
                    sx={{
                      mr: 0.5,
                      display: 'none',
                      '@container (max-width: 440px)': { display: 'inline-flex' },
                    }}
                  />
                  #{formatInteger(me.rowIndex, i18n.language)}
                </Button>
              )}
              <RatingSearch model={search} />
            </Stack>
          ) : (
            <Box sx={{ color: 'text.secondary', fontSize: 13 }}>{t('problems.ranking.top')}</Box>
          )}
        </RankingToolbar>
        {period === 'all' ? (
          <>
            <RatingSearchResult
              model={search}
              showRank={(rank) => {
                if (search.username) setTarget({ name: search.username, rank });
                showRank(rank, true);
              }}
            />
            <ProblemsRatingDataGrid model={model} selected={search.username} />
          </>
        ) : (
          <ProblemsRatingPagePeriodRatings period={period} username={username} />
        )}
      </Box>
    </FramedPage>
  );
};

export default ProblemsRatingPage;
