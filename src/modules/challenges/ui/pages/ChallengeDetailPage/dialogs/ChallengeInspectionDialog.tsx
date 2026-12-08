import { Chessboard } from 'react-chessboard';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  LinearProgress,
  Stack,
  Typography,
} from '@mui/material';
import { useChallengeInspection } from 'modules/challenges/application/queries';
import type { Challenge } from 'modules/challenges/domain';
import type { InspectionQuestion } from 'modules/challenges/domain/entities/challenge-inspection';
import { questionTypeKeys } from 'modules/challenges/ui/shared/questionTypeKeys';
import QuestionHeader from 'modules/testing/ui/shared/components/QuestionHeader';
import UserPopover from 'modules/users/ui/shared/components/UserPopover';
import MathJaxView from 'shared/components/base/MathJaxView';
import DialogHeader from 'shared/components/common/DialogHeader';
import { decodeHtmlEntities } from 'shared/lib/html';
import { buildPuzzleGame } from '../lib/buildPuzzleGame';

interface InspectionProps {
  challenge: Challenge;
  number: number;
  viewer: string;
  onChange: (number: number) => void;
  onClose: () => void;
}

const BoardPreview = ({ board }: { board: NonNullable<InspectionQuestion['board']> }) => {
  const { t } = useTranslation();
  let position: string;
  try {
    position = buildPuzzleGame(board).fen();
  } catch {
    return <Alert severity="warning">{t('challenges.inspection.boardUnavailable')}</Alert>;
  }
  return (
    <Box sx={{ width: '100%', maxWidth: 360, alignSelf: 'center' }}>
      <Chessboard
        options={{
          boardOrientation: board.orientation,
          position,
          allowDragging: false,
          allowDrawingArrows: false,
        }}
      />
    </Box>
  );
};

const QuestionPreview = ({
  item,
  challenge,
}: {
  item: InspectionQuestion;
  challenge: Challenge;
}) => {
  const { t } = useTranslation();
  const player = item.player === 1 ? challenge.playerFirst : challenge.playerSecond;
  const typeKey = questionTypeKeys[item.type];
  const groups = [item.options, item.secondary].filter((values) => values.length > 0);
  return (
    <Stack component="article" gap={2} sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
      <Stack direction="row" useFlexGap flexWrap="wrap" alignItems="center" gap={1}>
        {item.player && (
          <Typography variant="subtitle2">
            <UserPopover username={player.username} avatar={player.avatar} />
          </Typography>
        )}
        <Typography variant="body2" color="text.secondary">
          {[
            `#${item.id}`,
            item.chapter,
            typeKey && t('challenges.statisticsPage.questionTypes.' + typeKey),
          ]
            .filter(Boolean)
            .join(' · ')}
        </Typography>
      </Stack>
      <QuestionHeader question={{ body: item.body, number: item.id, audio: item.audio }} />
      {item.board && <BoardPreview board={item.board} />}
      {item.problem && (
        <Stack gap={1}>
          <Typography variant="subtitle1">{item.problem.title}</Typography>
          {[item.problem.body, item.problem.inputData, item.problem.outputData].map(
            (text, i) => text && <MathJaxView key={i} rawHtml={text} />,
          )}
        </Stack>
      )}
      {groups.length > 0 && (
        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: {
              xs: 'minmax(0,1fr)',
              sm: `repeat(${groups.length}, minmax(0,1fr))`,
            },
          }}
        >
          {groups.map((values, group) => (
            <Stack key={group} component="ul" gap={1} sx={{ listStyle: 'none', p: 0, m: 0 }}>
              {values.map((value, i) => (
                <Box
                  component="li"
                  key={i}
                  sx={{
                    border: 1,
                    borderColor: 'divider',
                    borderRadius: 1,
                    px: 2,
                    py: 1.25,
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {decodeHtmlEntities(value)}
                </Box>
              ))}
            </Stack>
          ))}
        </Box>
      )}
    </Stack>
  );
};

const ChallengeInspectionDialog = ({
  challenge,
  viewer,
  number,
  onChange,
  onClose,
}: InspectionProps) => {
  const { t, i18n } = useTranslation();
  const { data, error, mutate } = useChallengeInspection(challenge.id, viewer, i18n.language);
  const row = data?.find((item) => item.number === number);
  const total = Math.max(challenge.questionsCount, data?.length ?? 0);
  return (
    <Dialog
      open
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="challenge-inspection-title"
    >
      <DialogHeader
        id="challenge-inspection-title"
        title={t('challenges.inspection.title', { current: number, total })}
        subtitle={t('challenges.ratingChangesTooltip.challenge', { id: challenge.id })}
        onClose={onClose}
      />
      <DialogContent
        dividers
        key={number}
        sx={{ minHeight: 120, '& img': { maxWidth: '100%' }, '& pre': { overflowX: 'auto' } }}
      >
        {error ? (
          <Alert
            severity="error"
            action={<Button onClick={() => void mutate()}>{t('common.retry')}</Button>}
          >
            {t('common.loadFailed')}
          </Alert>
        ) : !data ? (
          <LinearProgress aria-label={t('common.loading')} />
        ) : !row?.questions.length ? (
          <Alert severity="info">{t('challenges.inspection.unavailable')}</Alert>
        ) : (
          <Stack gap={3} divider={<Divider />}>
            {row.questions.map((item) => (
              <QuestionPreview key={item.id} item={item} challenge={challenge} />
            ))}
          </Stack>
        )}
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'space-between' }}>
        <Button disabled={number <= 1} onClick={() => onChange(number - 1)}>
          {t('common.pagination.previous')}
        </Button>
        <Button disabled={number >= total} onClick={() => onChange(number + 1)}>
          {t('common.pagination.next')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ChallengeInspectionDialog;
