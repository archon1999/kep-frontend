import { useTranslation } from 'react-i18next';
import { Alert, Box, LinearProgress, Stack, Typography } from '@mui/material';
import type { AttemptJudgeSummary } from 'modules/problems/domain/entities/problem.entity';
import AttemptVerdict from 'shared/components/problems/AttemptVerdict.tsx';
import { formatAttemptFeedback } from 'shared/components/problems/attemptFeedback';
import {
  formatBallsLabel,
  formatGroupLabel,
  formatSubtaskLabel,
  verdictShortTitle,
} from 'shared/components/problems/attemptVerdict.utils';

interface AttemptJudgeSummaryCardProps {
  summary?: AttemptJudgeSummary;
  balls?: number | null;
}

const panelSx = {
  border: 1,
  borderColor: 'divider',
  bgcolor: 'background.elevation1',
};

const AttemptJudgeSummaryCard = ({ summary, balls }: AttemptJudgeSummaryCardProps) => {
  const { t } = useTranslation();
  if (!summary) return null;

  const feedback = formatAttemptFeedback(t, summary.feedback);
  const scoreLabel = formatBallsLabel(t, summary.score ?? balls, summary.maxScore);
  const showScore = scoreLabel && (!feedback || summary.score != null || Boolean(balls));
  const { tests } = summary;
  const testsLabel = tests
    ? t('problems.attempts.modal.testsPassed', { passed: tests.passed, total: tests.total })
    : undefined;
  const progress =
    tests && tests.total > 0 ? Math.min(100, Math.max(0, (100 * tests.passed) / tests.total)) : 0;

  return (
    <Stack spacing={2.5}>
      {feedback && <Alert severity="warning">{feedback}</Alert>}
      {(showScore || tests) && (
        <Stack spacing={1.25} sx={{ ...panelSx, px: 2, py: 1.75 }}>
          {showScore && (
            <Typography variant="metric" sx={{ fontSize: { xs: 24, sm: 30 } }}>
              {scoreLabel}
            </Typography>
          )}
          {tests && (
            <Stack spacing={0.75}>
              <Typography variant="body2" color="text.secondary">
                {testsLabel}
              </Typography>
              {tests.total > 0 && (
                <LinearProgress
                  variant="determinate"
                  value={progress}
                  aria-label={testsLabel}
                  sx={{ height: 4 }}
                />
              )}
            </Stack>
          )}
        </Stack>
      )}

      {summary.subtasks.length > 0 && (
        <Stack spacing={1}>
          <Typography component="h3" variant="label" color="text.secondary">
            {t('problems.attempts.modal.subtasks')}
          </Typography>
          <Box
            component="dl"
            sx={{
              m: 0,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 196px), 1fr))',
              gap: 1,
            }}
          >
            {summary.subtasks.map((subtask) => (
              <Stack
                key={subtask.id}
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                gap={1}
                sx={{ ...panelSx, px: 1.5, py: 1 }}
              >
                <Typography component="dt" variant="body2" color="text.secondary">
                  {formatSubtaskLabel(t, subtask.id)}
                </Typography>
                <Typography
                  component="dd"
                  variant="metric"
                  color={subtask.passed ? 'success.main' : 'text.primary'}
                  sx={{ m: 0, fontSize: 16, whiteSpace: 'nowrap' }}
                >
                  {formatBallsLabel(t, subtask.score, subtask.maxScore)}
                </Typography>
              </Stack>
            ))}
          </Box>
        </Stack>
      )}

      {summary.groups.length > 0 && (
        <Stack spacing={1.5}>
          {summary.groups.map((group) => {
            const title = formatGroupLabel(t, group.id);
            return (
              <Box
                key={group.id}
                component="section"
                aria-label={title}
                sx={{ ...panelSx, bgcolor: 'transparent' }}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  gap={1}
                  sx={{ px: 1.5, py: 1, bgcolor: 'background.elevation1' }}
                >
                  <Typography component="h3" variant="subtitle2" fontWeight={600}>
                    {title}
                  </Typography>
                  {summary.mode !== 'ioi' && (
                    <Typography variant="metric" sx={{ fontSize: 16 }}>
                      {formatBallsLabel(t, group.score ?? 0)}
                    </Typography>
                  )}
                </Stack>
                {group.cases.length > 0 && (
                  <Box
                    component="ul"
                    sx={{
                      m: 0,
                      p: 1,
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 114px), 1fr))',
                      gap: 0.75,
                      listStyle: 'none',
                      borderTop: 1,
                      borderColor: 'divider',
                    }}
                  >
                    {group.cases.map((testCase) => (
                      <Stack
                        key={testCase.number}
                        component="li"
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        gap={0.75}
                        sx={{ px: 1, py: 0.5, bgcolor: 'background.elevation1' }}
                      >
                        <Typography variant="caption" color="text.secondary">
                          {t('problems.attempts.modal.caseProtocolLine', {
                            number: testCase.number,
                          })}
                        </Typography>
                        <AttemptVerdict
                          title={verdictShortTitle[testCase.verdict] ?? '—'}
                          verdict={testCase.verdict}
                          size="small"
                        />
                      </Stack>
                    ))}
                  </Box>
                )}
              </Box>
            );
          })}
        </Stack>
      )}
    </Stack>
  );
};

export default AttemptJudgeSummaryCard;
