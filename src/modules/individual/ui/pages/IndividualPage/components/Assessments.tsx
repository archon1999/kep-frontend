import { useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router';
import { Box, Button, Link, Skeleton, Stack, Typography } from '@mui/material';
import { getResourceById, resources } from 'app/routes/resources';
import { contentInsetSx } from 'app/theme/styles/content';
import { startAssessment } from 'modules/individual/application';
import {
  type Assessment,
  type AssignedTests,
  hasPerfectScore,
  perfectTestIds,
} from 'modules/individual/domain';
import { useJournalText } from 'modules/individual/ui/shared';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import KepIcon from 'shared/components/base/KepIcon';
import EmptyState from 'shared/components/common/EmptyState';
import { AssessmentHistory } from './AssessmentHistory';

type Props = {
  token: string;
  data?: AssignedTests;
  busy: boolean;
  signedIn: boolean;
  error?: { status?: number };
  retry: () => void;
};

export function Assessments({ token, data, busy, signedIn, error, retry }: Props) {
  const { t } = useJournalText();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const params = new URLSearchParams(search);
  const selected = params.get('test');
  const [starting, setStarting] = useState<number>();
  const [failed, setFailed] = useState<number>();
  const start = async (exam: Assessment, retest = false) => {
    if (starting) return;
    setStarting(exam.id);
    setFailed(undefined);
    try {
      const id = (!retest && exam.active) || (await startAssessment(token, exam.id, retest));
      navigate(getResourceById(resources.TestPass, id));
    } catch {
      setFailed(exam.id);
      retry();
    } finally {
      setStarting(undefined);
    }
  };
  if (busy)
    return (
      <Box sx={contentInsetSx}>
        <Skeleton height={52} />
        <Skeleton height={200} />
      </Box>
    );
  if (!signedIn)
    return (
      <EmptyState
        kind="empty"
        title={t('onlyMembers')}
        action={
          <Button
            component={RouterLink}
            to={resources.Login + '?returnUrl=' + encodeURIComponent(pathname + search)}
          >
            {t('signIn')}
          </Button>
        }
      />
    );
  if (error && error.status !== 404 && error.status !== 403)
    return (
      <EmptyState
        kind="error"
        title={t('loadTestsError')}
        action={<Button onClick={retry}>{t('retry')}</Button>}
      />
    );
  if (error || !data?.tests.length) return <EmptyState kind="empty" title={t('noTests')} />;
  const { student, tests } = data;
  const focus = tests.find((exam) => String(exam.id) === selected);
  const ids = perfectTestIds(params.get('perfect'));
  const goalTests = tests.filter((test) => ids.includes(test.id));
  const goal = !focus && goalTests.length > 0;
  const completed = goal
    ? goalTests.filter(hasPerfectScore).length
    : tests.filter((e) => e.attempts.length).length;
  return (
    <>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        gap={1.25}
        sx={{ ...contentInsetSx, borderBottom: 1, borderColor: 'divider' }}
      >
        <Stack direction="row" alignItems="center" gap={1}>
          {focus || goal ? (
            <Link
              component={RouterLink}
              to="?tab=tests"
              underline="hover"
              variant="body2"
              sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}
            >
              <IconifyIcon icon="mdi:arrow-left" width={18} />
              {t('backToTests')}
            </Link>
          ) : (
            <>
              <IconifyIcon icon="mdi:lock-outline" width={18} sx={{ color: 'primary.main' }} />
              <Typography variant="body2">{t(student ? 'assignedTests' : 'mentorView')}</Typography>
            </>
          )}
        </Stack>
        <Typography variant="body2" color="text.secondary">
          {t(goal ? 'perfectScores' : 'done')}{' '}
          <Box
            component="strong"
            sx={{
              ml: 0.5,
              color: 'text.primary',
              whiteSpace: 'nowrap',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {completed} / {goal ? goalTests.length : tests.length}
          </Box>
        </Typography>
      </Stack>
      {tests.map((exam, i) => {
        if ((focus && focus.id !== exam.id) || (goal && !ids.includes(exam.id))) return null;
        const past = !!exam.attempts.length;
        const resume = Boolean(exam.active);
        const done = goal ? hasPerfectScore(exam) : past;
        const canRetest = student && exam.available && Date.parse(exam.available) <= Date.now();
        return (
          <Box
            key={exam.id}
            component="article"
            sx={{
              ...contentInsetSx,
              borderBottom: 1,
              borderColor: 'divider',
              py: { xs: 3, md: 3.5 },
            }}
          >
            <Box
              sx={{
                display: { xs: 'flex', sm: 'grid' },
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                gridTemplateColumns: 'minmax(0, 1fr) auto',
                gridTemplateAreas: '"title action" "description action" "meta action"',
                alignItems: 'center',
                columnGap: { xs: 1, sm: 3 },
                rowGap: 1,
              }}
            >
              <Stack
                direction="row"
                gap={1.5}
                alignItems="flex-start"
                sx={{ gridArea: 'title', width: 1 }}
              >
                <Typography
                  component="span"
                  variant="metric"
                  color="primary.main"
                  sx={{ fontSize: '1.25rem', lineHeight: 1.35, width: '1.25em', flexShrink: 0 }}
                >
                  {String(i + 1).padStart(2, '0')}
                </Typography>
                <Typography
                  component="h2"
                  variant="h6"
                  sx={{
                    fontSize: { xs: '1.125rem', sm: '1.3125rem' },
                    fontWeight: 600,
                    lineHeight: 1.35,
                    letterSpacing: '-.01em',
                    overflowWrap: 'anywhere',
                    textWrap: 'balance',
                  }}
                >
                  {focus ? (
                    exam.title
                  ) : (
                    <Link
                      component={RouterLink}
                      to={'?tab=tests&test=' + exam.id}
                      color="inherit"
                      variant="inherit"
                      underline="hover"
                      sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 0.5,
                        '&:hover': { color: 'primary.main' },
                      }}
                    >
                      {exam.title}
                      <IconifyIcon
                        icon="mdi:chevron-right"
                        width={20}
                        sx={{ flexShrink: 0, color: 'text.secondary' }}
                      />
                    </Link>
                  )}
                </Typography>
              </Stack>
              <Typography
                variant="body1"
                color="text.secondary"
                sx={{
                  gridArea: 'description',
                  width: 1,
                  fontSize: '0.9375rem',
                  lineHeight: 1.6,
                  overflowWrap: 'anywhere',
                }}
              >
                {exam.description}
              </Typography>
              <Stack
                direction="row"
                flexWrap="wrap"
                alignItems="center"
                columnGap={{ xs: 1.25, sm: 2 }}
                rowGap={0.75}
                sx={{
                  gridArea: 'meta',
                  mt: 0.5,
                  typography: 'body2',
                  color: 'text.secondary',
                  fontVariantNumeric: 'tabular-nums',
                  '& > span': { display: 'inline-flex', alignItems: 'center', gap: 0.75 },
                }}
              >
                <span>
                  <KepIcon name="test" fontSize={17} />
                  {t('questionsTotal', { n: exam.total })}
                </span>
                <span>
                  <KepIcon name="challenge-time" fontSize={17} />
                  {t('timeLimit', { n: exam.minutes })}
                </span>
                {exam.retest && (
                  <Typography component="span" variant="subtitle2" color="primary.main">
                    {t('retest')}
                  </Typography>
                )}
              </Stack>
              {student ? (
                <Button
                  variant={resume || focus || (!past && !i) ? 'contained' : 'outlined'}
                  disabled={!!starting}
                  onClick={() => void start(exam)}
                  sx={{
                    gridArea: 'action',
                    ml: 'auto',
                    mt: { xs: 0.5, sm: 0 },
                    width: { xs: 1, sm: 'auto' },
                  }}
                >
                  {t(resume ? 'resume' : past ? 'repeat' : 'start')}
                </Button>
              ) : (
                <Typography
                  variant="subtitle2"
                  color={resume ? 'primary.main' : done ? 'success.main' : 'text.secondary'}
                  sx={{
                    gridArea: 'action',
                    ml: { sm: 'auto' },
                    alignSelf: { sm: 'start' },
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.75,
                    mt: 0.5,
                  }}
                >
                  <IconifyIcon
                    icon={
                      resume
                        ? 'mdi:progress-clock'
                        : done
                          ? 'mdi:check-circle-outline'
                          : 'mdi:circle-outline'
                    }
                    width={17}
                  />
                  {t(resume ? 'ongoing' : done ? 'done' : past ? 'open' : 'unstarted')}
                </Typography>
              )}
            </Box>
            {past && <AssessmentHistory exam={exam} showDate={!canRetest} />}
            {canRetest && (
              <Button sx={{ mt: 1.5 }} onClick={() => void start(exam, true)} disabled={!!starting}>
                {t('startRetest')}
              </Button>
            )}
            {failed === exam.id && (
              <Typography role="alert" color="error.main" variant="body2">
                {t('startError')}
              </Typography>
            )}
          </Box>
        );
      })}
    </>
  );
}
