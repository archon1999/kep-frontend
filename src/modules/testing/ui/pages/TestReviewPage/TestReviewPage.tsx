import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router';
import { Alert, Box, Button, Skeleton, Stack, Tab, Tabs, Typography } from '@mui/material';
import { useTestReviewPage } from 'modules/testing/application/hooks/useTestReviewPage';
import FramedPage from 'shared/components/sections/common/FramedPage';
import PageHeader from 'shared/components/sections/common/PageHeader';
import ReviewedAnswer from './components/ReviewedAnswer';

const TestReviewPage = () => {
  const { t } = useTranslation();
  const {
    data,
    error,
    isLoading,
    mutate,
    setOnlyErrors,
    back,
    questions,
    counts,
    mistakes,
    filtered,
    visible,
  } = useTestReviewPage();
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
      <Box
        sx={{
          px: 'var(--kep-content-inset)',
          maxWidth: 1024,
          mx: 'auto',
          width: '100%',
          minWidth: 0,
          pb: 4,
        }}
      >
        {isLoading ? (
          <Stack gap={2} py={3} aria-busy="true" aria-label={t('tests.loading')}>
            <Skeleton height={72} width="46%" />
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
          <>
            <Stack
              direction="row"
              alignItems="center"
              gap={{ xs: 2, md: 5 }}
              flexWrap="wrap"
              sx={{ py: 3 }}
            >
              <Box>
                <Typography variant="label" color="text.secondary">
                  {t('tests.resultsColumns.score')}
                </Typography>
                <Typography variant="metric" display="block" sx={{ fontSize: 44, lineHeight: 1.1 }}>
                  {data.solved}
                  <Box component="span" color="text.secondary" sx={{ fontSize: 24 }}>
                    {' '}
                    / {data.total}
                  </Box>
                </Typography>
              </Box>
              {questions.length > 0 && (
                <Stack direction="row" gap={{ xs: 2, sm: 4 }} flexWrap="wrap">
                  {(['correct', 'incorrect', 'skipped'] as const).map((k, i) => (
                    <Stack key={k}>
                      <Typography variant="caption" color="text.secondary">
                        {t(`tests.review.${k}`)}
                      </Typography>
                      <Typography
                        variant="metric"
                        color={['success.main', 'error.main', 'text.secondary'][i]}
                        sx={{ fontSize: 24 }}
                      >
                        {counts[k]}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              )}
            </Stack>
            {!questions.length ? (
              <Alert severity="info">{t('tests.review.unavailable')}</Alert>
            ) : (
              <>
                <Tabs
                  aria-label={t('tests.review.title')}
                  value={filtered ? 1 : 0}
                  onChange={(_, v: number) => setOnlyErrors(v === 1)}
                  variant="scrollable"
                  scrollButtons="auto"
                >
                  <Tab label={t('tests.review.all', { total: questions.length })} />
                  <Tab
                    label={t('tests.review.mistakes', { total: mistakes })}
                    disabled={!mistakes}
                  />
                </Tabs>
                {visible.map((item) => (
                  <ReviewedAnswer
                    key={item.number}
                    item={item}
                    total={data.total}
                    trainingUrl={data.journal ? back : undefined}
                  />
                ))}
              </>
            )}
          </>
        )}
        <Button component={RouterLink} to={back} variant="outlined" sx={{ mt: 2 }}>
          {t(
            data?.journal
              ? 'individual.backToTests'
              : data && !data.hidden
                ? 'tests.returnToTest'
                : 'tests.backToList',
          )}
        </Button>
      </Box>
    </FramedPage>
  );
};
export default TestReviewPage;
