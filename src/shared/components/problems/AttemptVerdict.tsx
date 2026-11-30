import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Chip, ChipProps, Stack, Tooltip, Typography } from '@mui/material';
import type { AttemptJudgeSummary } from 'modules/problems/domain/entities/problem.entity';
import { formatAttemptFeedback } from './attemptFeedback';
import {
  VerdictKey,
  Verdicts,
  formatBallsLabel,
  hideTestCaseFor,
  verdictColorMap,
  verdictShortTitle,
} from './attemptVerdict.utils';

interface AttemptVerdictProps extends Omit<ChipProps, 'label' | 'color'> {
  verdict?: VerdictKey;
  title: string;
  testCaseNumber?: number | null;
  balls?: number | null;
  showBalls?: boolean;
  summary?: AttemptJudgeSummary;
}

const AttemptVerdict = ({
  verdict,
  title,
  testCaseNumber,
  balls,
  showBalls = false,
  summary,
  ...rest
}: AttemptVerdictProps) => {
  const { t } = useTranslation();
  const feedback = formatAttemptFeedback(t, summary?.feedback);
  const color =
    verdict !== undefined && verdictColorMap[verdict] ? verdictColorMap[verdict] : 'default';
  const shortTitleRaw = verdict !== undefined ? verdictShortTitle[verdict as VerdictKey] : '';
  const ballLabel = useMemo(() => formatBallsLabel(balls), [balls]);
  const fallbackTitle = title.trim() ? title.trim().slice(0, 3).toUpperCase() : '?';
  const scoreTitle =
    ballLabel &&
    (showBalls || verdict === Verdicts.PartialSolution) &&
    verdict !== Verdicts.InQueue &&
    verdict !== Verdicts.Running
      ? ballLabel
      : undefined;
  const shortTitle =
    verdict === Verdicts.PartialSolution || scoreTitle ? (scoreTitle ?? shortTitleRaw) : shortTitleRaw;
  const showTestCase =
    !scoreTitle &&
    typeof testCaseNumber === 'number' &&
    testCaseNumber > 0 &&
    !(feedback && summary?.tests?.total === 1) &&
    !(hideTestCaseFor as number[]).includes((verdict ?? 0) as number);

  const label = useMemo(() => {
    const parts = [shortTitle];
    if (showTestCase) parts.push(`#${testCaseNumber}`);
    return parts.join(' ').trim() || fallbackTitle;
  }, [shortTitle, fallbackTitle, showTestCase, testCaseNumber]);

  const chip = (
    <Tooltip title={title}>
      <Chip
        size="medium"
        variant="outlined"
        color={color}
        label={label}
        sx={{ fontWeight: 700 }}
        {...rest}
      />
    </Tooltip>
  );
  if (!feedback) return chip;
  return (
    <Stack component="span" alignItems="flex-start" spacing={0.25} sx={{ minWidth: 0, py: 0.5 }}>
      {chip}
      <Typography component="span" variant="caption" sx={{ whiteSpace: 'normal', overflowWrap: 'anywhere', textAlign: 'left', lineHeight: 1.35 }}>
        {feedback}
      </Typography>
    </Stack>
  );
};

export default AttemptVerdict;
