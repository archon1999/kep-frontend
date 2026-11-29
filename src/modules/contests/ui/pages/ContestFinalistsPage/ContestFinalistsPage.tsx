import { useTranslation } from 'react-i18next';
import {
  Box,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { getRankColor } from 'app/theme/colors/medals';
import { useContestFinalistsPage } from 'modules/contests/application/hooks/useContestFinalistsPage';
import ContestPageHeader from 'modules/contests/ui/shared/components/ContestPageHeader';
import ContestPageLayout from 'modules/contests/ui/shared/components/ContestPageLayout';
import ContestantView from 'modules/contests/ui/shared/components/ContestantView';
import {
  contestHasPenalties,
  formatContestPoints,
} from 'modules/contests/ui/shared/utils/contestType';
import { Page404 } from 'modules/errors/ui/pages';
import IconifyIcon from 'shared/components/base/IconifyIcon';

const ContestFinalistsPage = () => {
  const { t } = useTranslation();
  const { contestId, contest, finalists, contestLoading, loading, error, notFound } =
    useContestFinalistsPage();
  const title = t('contests.tabs.finalists');
  const showPenalties = contestHasPenalties(contest?.type, contest?.typeInfo);

  if (notFound) return <Page404 />;

  return (
    <ContestPageLayout
      flush
      error={error}
      header={
        <ContestPageHeader
          title={contest?.title ?? title}
          contestId={contestId}
          contest={contest}
          isLoading={contestLoading}
        />
      }
    >
      <Box
        component="section"
        aria-labelledby="contest-finalists-heading"
        sx={{ borderBottom: '1px solid var(--kep-line)' }}
      >
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={2}
          sx={{
            px: 'var(--kep-content-inset)',
            py: 2,
            borderBottom: '1px solid var(--kep-line)',
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1.25}>
            <IconifyIcon icon="mdi:trophy-outline" color="warning.main" fontSize={24} />
            <Typography variant="h5" component="h2" id="contest-finalists-heading">
              {title}
            </Typography>
          </Stack>
          {finalists && (
            <Typography
              variant="h6"
              color="text.secondary"
              sx={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {finalists.length}
            </Typography>
          )}
        </Stack>
        {loading || finalists?.length ? (
          <Table
            size="small"
            aria-label={title}
            aria-busy={loading}
            sx={{
              tableLayout: 'fixed',
              '& tr > :first-child': { pl: 'var(--kep-content-inset)', pr: { xs: 0.5, sm: 2 } },
              '& tr > :last-child': { pr: 'var(--kep-content-inset)', pl: { xs: 0.5, sm: 2 } },
            }}
          >
            <TableHead>
              <TableRow>
                <TableCell sx={{ width: { xs: 86, sm: 134 } }}>
                  {t('contests.finalists.place')}
                </TableCell>
                <TableCell sx={{ px: { xs: 1, sm: 2 } }}>
                  {t('contests.standings.contestant')}
                </TableCell>
                <TableCell align="right" sx={{ width: { xs: 96, sm: 128 } }}>
                  {t('contests.finalists.result')}
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading
                ? Array.from({ length: 4 }, (_, index) => (
                    <TableRow key={index}>
                      <TableCell sx={{ py: 1 }}>
                        <Skeleton width={42} height={26} sx={{ maxWidth: '100%' }} />
                      </TableCell>
                      <TableCell sx={{ px: { xs: 1, sm: 2 } }}>
                        <Skeleton width="65%" height={32} />
                      </TableCell>
                      <TableCell align="right">
                        <Skeleton width={42} height={26} sx={{ maxWidth: '100%', ml: 'auto' }} />
                      </TableCell>
                    </TableRow>
                  ))
                : finalists?.map((finalist, index) => {
                    const place = index + 1;
                    return (
                      <TableRow key={finalist.id} hover>
                        <TableCell
                          sx={{ whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}
                        >
                          <Typography
                            component="span"
                            variant="body2"
                            fontWeight={800}
                            color={getRankColor(place, 'text.primary')}
                          >
                            {place}
                          </Typography>{' '}
                          <Typography component="span" variant="caption" color="text.secondary">
                            ({finalist.rank || '—'})
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ px: { xs: 1, sm: 2 }, py: 1, overflow: 'hidden' }}>
                          <ContestantView contestant={finalist} imgSize={26} showCountry />
                        </TableCell>
                        <TableCell
                          align="right"
                          sx={{ whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}
                        >
                          <Typography
                            component="span"
                            variant="body2"
                            fontWeight={800}
                            color="primary.main"
                          >
                            {formatContestPoints(finalist.points)}
                          </Typography>
                          {showPenalties && (
                            <>
                              {' '}
                              <Typography
                                component="span"
                                variant="caption"
                                color="error.main"
                                title={t('contests.standings.penalties')}
                              >
                                ({finalist.penalties ?? 0})
                              </Typography>
                            </>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
            </TableBody>
          </Table>
        ) : (
          <Typography
            color="text.secondary"
            sx={{ px: 'var(--kep-content-inset)', py: 4, textAlign: 'center' }}
          >
            {t('contests.finalists.empty')}
          </Typography>
        )}
      </Box>
    </ContestPageLayout>
  );
};

export default ContestFinalistsPage;
