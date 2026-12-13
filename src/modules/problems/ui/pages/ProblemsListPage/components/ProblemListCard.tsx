import { useTranslation } from 'react-i18next';
import { Box, Divider, Stack, Tooltip, Typography, useTheme } from '@mui/material';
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

  const renderCount = (kind: 'solved' | 'unsolved' | 'attempts', count: number) => {
    const value = integer.format(count);
    const icon = {
      solved: 'mdi:account-check',
      unsolved: 'mdi:account-minus',
      attempts: 'mdi:history',
    }[kind];
    const color =
      kind === 'solved' ? 'success.main' : kind === 'unsolved' ? 'error.main' : 'text.secondary';

    return (
      <Tooltip title={t(`problems.listCounts.${kind}`, { value })}>
        <Stack component="span" role="img" direction="row" spacing={0.5} alignItems="center">
          <IconifyIcon icon={icon} width={18} height={18} sx={{ color }} aria-hidden="true" />
          <Typography
            component="span"
            variant="body2"
            fontWeight={700}
            color={kind === 'solved' ? 'text.primary' : count > 0 ? color : 'text.secondary'}
          >
            {value}
          </Typography>
        </Stack>
      </Tooltip>
    );
  };

  return (
    <ProblemListRow
      href={`${getResourceById(resources.Problem, problem.id)}?${listSearch}`}
      problemId={problem.id}
      onOpen={onOpen}
      title={problem.id + '. ' + problem.title}
      status={renderStatusIcon()}
      counts={
        <Stack
          direction="row"
          alignItems="center"
          spacing={1}
          divider={<Divider orientation="vertical" sx={{ height: 16 }} />}
        >
          {renderCount('solved', problem.solved ?? 0)}
          {problem.notSolved != null
            ? renderCount('unsolved', problem.notSolved)
            : problem.attemptsCount != null && renderCount('attempts', problem.attemptsCount)}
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
