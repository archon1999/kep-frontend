import { useTranslation } from 'react-i18next';
import { Box, Stack, Tooltip, Typography, useTheme } from '@mui/material';
import { getResourceById, resources } from 'app/routes/resources.ts';
import { ProblemListItem } from 'modules/problems/domain/entities/problem.entity.ts';
import {
  ProblemDifficultyChip,
  ProblemRatingChip,
} from 'modules/problems/ui/shared/components/ProblemBadges';
import IconifyIcon from 'shared/components/base/IconifyIcon.tsx';
import { createNumberFormatter } from 'shared/lib/numberFormat';
import ProblemListRow from './ProblemListRow';

interface ProblemListCardProps {
  problem: ProblemListItem;
  listSearch: string;
  onOpen: () => void;
}

const ProblemListCard = ({ problem, listSearch, onOpen }: ProblemListCardProps) => {
  const { t, i18n } = useTranslation();
  const integer = createNumberFormatter({ maximumFractionDigits: 0 }, i18n.language);
  const theme = useTheme();

  const renderStatusIcon = () => {
    if (problem.userInfo?.hasSolved) {
      return (
        <Tooltip title={t('problems.statusSolved')}>
          <IconifyIcon
            icon="mdi:check-circle"
            width={20}
            height={20}
            color={theme.palette.success.main}
          />
        </Tooltip>
      );
    }

    if (problem.userInfo?.hasAttempted) {
      return (
        <Tooltip title={t('problems.statusUnsolved')}>
          <IconifyIcon
            icon="mdi:close-circle"
            width={20}
            height={20}
            color={theme.palette.error.main}
          />
        </Tooltip>
      );
    }

    return <Box width={20}></Box>;
  };

  const solved = t('problems.listCounts.solved', {
    value: integer.format(problem.solved ?? 0),
  });
  const notSolved = problem.notSolved;
  const attempts = problem.attemptsCount;
  const secondaryCount =
    notSolved != null
      ? t('problems.listCounts.unsolved', { value: integer.format(notSolved) })
      : attempts != null
        ? t('problems.listCounts.attempts', { value: integer.format(attempts) })
        : undefined;

  return (
    <ProblemListRow
      href={`${getResourceById(resources.Problem, problem.id)}?${listSearch}`}
      problemId={problem.id}
      onOpen={onOpen}
      title={problem.id + '. ' + problem.title}
      status={renderStatusIcon()}
      counts={
        <Stack direction="row" alignItems="baseline" gap={1} useFlexGap flexWrap="wrap">
          <Typography variant="caption" fontWeight={700} color="success.main">
            {solved}
          </Typography>
          {secondaryCount && (
            <Typography variant="caption" color="text.secondary">
              {secondaryCount}
            </Typography>
          )}
        </Stack>
      }
      difficulty={
        <ProblemDifficultyChip difficulty={problem.difficulty} label={problem.difficultyTitle} />
      }
      rating={<ProblemRatingChip rating={problem.problemRating} />}
    />
  );
};

export default ProblemListCard;
