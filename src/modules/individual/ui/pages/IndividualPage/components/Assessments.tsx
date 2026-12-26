import { useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router';
import { Box, Button, Link, Skeleton, Stack, Typography } from '@mui/material';
import { getResourceById, resources } from 'app/routes/resources';
import { contentInsetSx } from 'app/theme/styles/content';
import { startAssessment } from 'modules/individual/application';
import type { Assessment, AssignedTests } from 'modules/individual/domain';
import { Count, useJournalText } from 'modules/individual/ui/shared';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import EmptyState from 'shared/components/common/EmptyState';

function History({ exam }: { exam: Assessment }) {
  const { t, date } = useJournalText();
  const attempts = exam.attempts;
  const best = Math.max(...attempts.map((a) => a.solved));
  const score = best / exam.total;
  const band =
    score >= 0.9 ? 'excellent' : score >= 0.8 ? 'good' : score >= 0.6 ? 'revise' : 'relearn';
  return (
    <Box
      component="details"
      sx={{ mt: 2, '& summary': { cursor: 'pointer', typography: 'body2', color: 'primary.main' } }}
    >
      <summary>
        {t('history')}
        <Count value={attempts.length} />
        <Box component="span" sx={{ ml: 2, color: 'text.secondary' }}>
          {t('firstScore')} {attempts[0].solved}/{exam.total} · {t('bestScore')} {best}/{exam.total}
        </Box>
      </summary>
      <Typography
        variant="body2"
        color={score >= 0.8 ? 'success.main' : 'warning.main'}
        sx={{ my: 1.25 }}
      >
        {Math.round(score * 100)}% · {t(band)}
      </Typography>
      {[...attempts].reverse().map((a) => (
        <Stack
          key={a.id}
          direction="row"
          flexWrap="wrap"
          alignItems="center"
          gap={1.5}
          sx={{ borderTop: 1, borderColor: 'divider', py: 1.5 }}
        >
          <Typography variant="pixel" sx={{ fontSize: 18 }}>
            {a.solved}/{exam.total}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {date(a.finished.slice(0, 10))} · {Math.floor(a.seconds / 60)}:
            {String(a.seconds % 60).padStart(2, '0')}
          </Typography>
          <Link
            component={RouterLink}
            to={getResourceById(resources.TestReview, a.id)}
            underline="hover"
            variant="body2"
            sx={{ ml: 'auto' }}
          >
            {t('analysis')} →
          </Link>
          {!!a.missed.length && (
            <Stack
              direction="row"
              gap={1.5}
              flexWrap="wrap"
              sx={{ width: 1, typography: 'caption', color: 'text.secondary' }}
            >
              {t('reviewLessons')}
              {a.missed.map((n) => (
                <Link
                  key={n}
                  component={RouterLink}
                  to={'?tab=tests&test=' + exam.id + '&lesson=' + n}
                  underline="hover"
                >
                  {t('lesson', { number: n })}
                </Link>
              ))}
            </Stack>
          )}
        </Stack>
      ))}
    </Box>
  );
}

type Props = {
  token: string;
  data?: AssignedTests;
  busy: boolean;
  signedIn: boolean;
  error?: { status?: number };
  retry: () => void;
};

export function Assessments({ token, data, busy, signedIn, error, retry }: Props) {
  const { t, date } = useJournalText();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const selected = new URLSearchParams(search).get('test');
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
  const completed = tests.filter((e) => e.attempts.length).length;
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
          {focus ? (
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
          {t('done')}
          <Count value={completed + '/' + tests.length} />
        </Typography>
      </Stack>
      {tests.map((exam, i) => {
        if (focus && focus.id !== exam.id) return null;
        const past = !!exam.attempts.length;
        const ready = exam.available && Date.parse(exam.available) <= Date.now();
        const resume = Boolean(exam.active);
        return (
          <Box
            key={exam.id}
            component="article"
            sx={{ ...contentInsetSx, borderBottom: 1, borderColor: 'divider' }}
          >
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              alignItems={{ xs: 'start', sm: 'center' }}
              gap={2}
            >
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Stack
                  direction="row"
                  flexWrap="wrap"
                  gap={1.25}
                  alignItems="center"
                  sx={{ color: 'text.secondary', typography: 'body2' }}
                >
                  <Typography variant="pixel" color="primary.main" sx={{ fontSize: 17 }}>
                    {String(i + 1).padStart(2, '0')}
                  </Typography>
                  <span>{t('questionsTotal', { n: exam.total })}</span>
                  <span>·</span>
                  <span>{t('timeLimit', { n: exam.minutes })}</span>
                  {exam.retest && (
                    <Typography variant="label" color="primary.main">
                      {t('retest')}
                    </Typography>
                  )}
                </Stack>
                <Typography component="h2" variant="h6" sx={{ my: 0.75, overflowWrap: 'anywhere' }}>
                  {focus ? (
                    exam.title
                  ) : (
                    <Link
                      component={RouterLink}
                      to={'?tab=tests&test=' + exam.id}
                      color="inherit"
                      variant="inherit"
                      underline="hover"
                      sx={{ '&:hover': { color: 'primary.main' } }}
                    >
                      {exam.title}
                      <IconifyIcon
                        icon="mdi:link-variant"
                        width={16}
                        sx={{ ml: 1, color: 'text.secondary', verticalAlign: 'middle' }}
                      />
                    </Link>
                  )}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                  {exam.description}
                </Typography>
              </Box>
              {student ? (
                <Button
                  variant={resume || focus || (!past && !i) ? 'contained' : 'outlined'}
                  disabled={!!starting}
                  onClick={() => void start(exam)}
                >
                  {t(resume ? 'resume' : past ? 'repeat' : 'start')}
                </Button>
              ) : (
                <Typography variant="body2" color={past ? 'success.main' : 'text.secondary'}>
                  {t(resume ? 'ongoing' : past ? 'done' : 'unstarted')}
                </Typography>
              )}
            </Stack>
            {past && <History exam={exam} />}
            {exam.available &&
              (ready && student ? (
                <Button sx={{ mt: 1 }} onClick={() => void start(exam, true)} disabled={!!starting}>
                  {t('startRetest')}
                </Button>
              ) : (
                <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 1 }}>
                  {t('retestAt', { date: date(exam.available.slice(0, 10)) })}
                </Typography>
              ))}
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
