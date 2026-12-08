import { useTranslation } from 'react-i18next';
import { Alert, Box, Divider, Stack, Typography } from '@mui/material';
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

const formatScore = (value?: number | null) => {
  if (value === undefined || value === null) return '0';
  if (Number.isInteger(value)) return String(value);
  return value.toFixed(2).replace(/\.?0+$/, '');
};

const AttemptJudgeSummaryCard = ({ summary, balls }: AttemptJudgeSummaryCardProps) => {
  const { t } = useTranslation();
  const feedback = formatAttemptFeedback(t, summary?.feedback);

  const score = summary?.score ?? balls;
  const maxScore = summary?.maxScore;
  const isIoiSummary = summary?.mode === 'ioi';

  const scoreLabel =
    score == null
      ? undefined
      : maxScore == null
        ? formatBallsLabel(t, score)
        : t('problems.attempts.modal.ballScore', {
            value: `${formatScore(score)} / ${formatScore(maxScore)}`,
          });

  if (!summary) return null;

  return (
    <Box>
      <Stack spacing={2}>
        {feedback && <Alert severity="warning">{feedback}</Alert>}
        <Stack spacing={0.5}>
          {scoreLabel && (!feedback || summary.score != null || Boolean(balls)) && (
            <Typography variant="h4" fontWeight={800}>
              {scoreLabel}
            </Typography>
          )}
          {summary.tests ? (
            <Typography variant="body2" color="text.secondary">
              {t('problems.attempts.modal.testsPassed', {
                passed: summary.tests.passed,
                total: summary.tests.total,
              })}
            </Typography>
          ) : null}
        </Stack>

        <Divider />
        {summary.subtasks.length ? (
          <Stack spacing={0.5}>
            {summary.subtasks.map((subtask) => (
              <Typography key={`subtask-${subtask.id}`} variant="body1" fontWeight={700}>
                {formatSubtaskLabel(t, subtask.id)}:{' '}
                {t('problems.attempts.modal.ballScore', {
                  value: `${formatScore(subtask.score)} / ${formatScore(subtask.maxScore)}`,
                })}
              </Typography>
            ))}
          </Stack>
        ) : null}
        {summary.subtasks.length ? <Divider /> : null}
        <Stack spacing={1}>
          {summary.groups.map((group) => (
            <Box key={`group-${group.id}`}>
              <Typography variant="body1" fontWeight={700}>
                {formatGroupLabel(t, group.id)}
                {isIoiSummary ? '' : `: ${formatBallsLabel(t, group.score ?? 0)}`}
              </Typography>
              <Stack spacing={0.25} sx={{ pl: 2.5, pt: 0.5 }}>
                {group.cases.map((testCase) => (
                  <Stack
                    key={`case-${group.id}-${testCase.number}`}
                    direction="row"
                    spacing={1}
                    alignItems="center"
                  >
                    <Typography variant="body2">
                      {t('problems.attempts.modal.caseProtocolLine', {
                        number: testCase.number,
                      })}
                    </Typography>
                    <AttemptVerdict
                      title={verdictShortTitle[testCase.verdict]}
                      verdict={testCase.verdict}
                      size="small"
                    />
                  </Stack>
                ))}
              </Stack>
            </Box>
          ))}
        </Stack>
      </Stack>
    </Box>
  );
};

export default AttemptJudgeSummaryCard;
