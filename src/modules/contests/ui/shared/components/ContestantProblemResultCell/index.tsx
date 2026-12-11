import { useTranslation } from 'react-i18next';
import { Chip, Stack, Tooltip } from '@mui/material';
import { contestHasBalls } from 'modules/contests/ui/shared/utils/contestType';
import type { ContestantProblemResultProps } from './types';
import AcmStyleProblemResult from './AcmStyleProblemResult';
import BallScoringProblemResult from './BallScoringProblemResult';
import resultComponents from './registry';

const ContestantProblemResultCell = (props: ContestantProblemResultProps) => {
  const { t } = useTranslation();
  const Renderer = props.contestType ? resultComponents[props.contestType] : undefined;
  const FallbackRenderer = contestHasBalls(props.contestType, props.typeInfo)
    ? BallScoringProblemResult
    : AcmStyleProblemResult;

  const Component = Renderer ?? FallbackRenderer;
  if (props.info?.pendingCount) {
    return (
      <Stack width="100%" alignItems="center" spacing={0.25}>
        {Boolean(props.info.points || props.info.firstAcceptedTime) && <Component {...props} />}
        <Tooltip title={t('contests.freeze.pendingAttempts', { count: props.info.pendingCount })}>
          <Chip
            size="small"
            color="warning"
            variant="outlined"
            label={`?${props.info.pendingCount}`}
          />
        </Tooltip>
      </Stack>
    );
  }
  return <Component {...props} />;
};

export default ContestantProblemResultCell;
