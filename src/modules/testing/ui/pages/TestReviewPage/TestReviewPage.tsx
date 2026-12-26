import { useTranslation } from 'react-i18next';
import { Alert, Box, Button, Skeleton, Stack, Typography } from '@mui/material';
import { useTestReviewPage } from 'modules/testing/application/hooks/useTestReviewPage';
import FramedPage from 'shared/components/sections/common/FramedPage';
import PageHeader from 'shared/components/sections/common/PageHeader';
import ReviewNavigation from './components/ReviewNavigation';
import ReviewedAnswer from './components/ReviewedAnswer';

const TestReviewPage = () => {
  const { t } = useTranslation();
  const review = useTestReviewPage();
  const { data, error, isLoading, mutate, back, current } = review;
  const score = data?.total ? Math.round((data.solved / data.total) * 100) : 0;
  return (
    <FramedPage>
      <PageHeader
        variant="detail"
        title={t('tests.review.title')}
        backTo={back}
        backLabel={t(
          data?.journal
            ? 'individual.backToTests'
            : data && !data.hidden
              ? 'tests.returnToTest'
              : 'tests.backToList',
        )}
        subtitle={data?.title}
      />
      {isLoading ? (
        <Stack
          gap={2}
          p="var(--kep-content-inset)"
          aria-busy="true"
          aria-label={t('tests.loading')}
        >
          <Skeleton height={42} width="46%" />
          <Skeleton height={50} />
          <Skeleton variant="rectangular" height={220} />
        </Stack>
      ) : error || !data ? (
        <Alert
          severity="error"
          action={<Button onClick={() => void mutate()}>{t('tests.retry')}</Button>}
        >
          {t('tests.review.error')}
        </Alert>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'minmax(0,1fr) 320px' },
            gridTemplateAreas: { xs: '"summary" "answer"', md: '"answer summary"' },
            minWidth: 0,
          }}
        >
          <Box
            component="aside"
            sx={{
              gridArea: 'summary',
              minWidth: 0,
              borderInlineStart: { md: '1px solid var(--kep-line)' },
              borderBottom: { xs: 1, md: 0 },
              borderColor: 'divider',
            }}
          >
            <Stack gap={2.25} sx={{ p: 'var(--kep-content-inset)', py: { xs: 2, md: 3.5 } }}>
              <Stack
                direction="row"
                alignItems="baseline"
                justifyContent="space-between"
                flexWrap="wrap"
                gap={1}
              >
                <Typography variant="body1" fontWeight={600}>
                  {t('tests.resultsColumns.score')}
                </Typography>
                <Stack direction="row" alignItems="baseline" gap={0.75}>
                  <Typography variant="metric" sx={{ fontSize: 30, lineHeight: 1 }}>
                    {data.solved}
                  </Typography>
                  <Typography variant="metric" color="text.secondary" sx={{ fontSize: 18 }}>
                    / {data.total}
                  </Typography>
                  <Typography variant="metric" color="primary.main" sx={{ fontSize: 24, ml: 1.25 }}>
                    {score}%
                  </Typography>
                </Stack>
              </Stack>
              {current && <ReviewNavigation review={review} />}
            </Stack>
          </Box>
          <Box sx={{ gridArea: 'answer', minWidth: 0, p: 'var(--kep-content-inset)' }}>
            {current ? (
              <ReviewedAnswer
                key={current.number}
                item={current}
                total={data.total}
                trainingUrl={data.journal ? back : undefined}
                review={review}
              />
            ) : (
              <Alert severity="info">{t('tests.review.unavailable')}</Alert>
            )}
          </Box>
        </Box>
      )}
    </FramedPage>
  );
};
export default TestReviewPage;
