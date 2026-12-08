import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Chip, ChipProps, Tooltip } from '@mui/material';
import type { AttemptJudgeSummary } from 'modules/problems/domain/entities/problem.entity';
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
  showVerdictWithScore?: boolean;
  summary?: AttemptJudgeSummary;
}

const AttemptVerdict = ({
  verdict,
  title,
  testCaseNumber,
  balls,
  showBalls = false,
  showVerdictWithScore = false,
  summary,
  ...rest
}: AttemptVerdictProps) => {
  const { t } = useTranslation();
  const color =
    verdict !== undefined && verdictColorMap[verdict] ? verdictColorMap[verdict] : 'default';
  const shortTitleRaw = verdict !== undefined ? verdictShortTitle[verdict as VerdictKey] : '';
  const ballLabel = formatBallsLabel(t, balls);
  const fallbackTitle = title.trim() ? title.trim().slice(0, 3).toUpperCase() : '?';
  const scoreTitle =
    ballLabel &&
    (showBalls || verdict === Verdicts.PartialSolution) &&
    verdict !== Verdicts.InQueue &&
    verdict !== Verdicts.Running
      ? ballLabel
      : undefined;
  const shortTitle =
    verdict === Verdicts.PartialSolution || scoreTitle
      ? (scoreTitle ?? shortTitleRaw)
      : shortTitleRaw;
  const showTestCase =
    !scoreTitle &&
    typeof testCaseNumber === 'number' &&
    testCaseNumber > 0 &&
    !(summary?.feedback && summary.tests?.total === 1) &&
    !(hideTestCaseFor as number[]).includes((verdict ?? 0) as number);

  const label = useMemo(() => {
    const parts =
      showVerdictWithScore && scoreTitle
        ? [shortTitle, '·', shortTitleRaw || fallbackTitle]
        : [shortTitle];
    if (showTestCase) parts.push(`#${testCaseNumber}`);
    return parts.join(' ').trim() || fallbackTitle;
  }, [
    shortTitle,
    fallbackTitle,
    showTestCase,
    showVerdictWithScore,
    scoreTitle,
    shortTitleRaw,
    testCaseNumber,
  ]);

  return (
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
};

export default AttemptVerdict;
