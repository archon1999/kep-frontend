import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogContent,
  Divider,
  IconButton,
  LinearProgress,
  ListItemButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Tooltip,
  Typography,
} from '@mui/material';
import { useAuth } from 'app/providers/AuthProvider';
import { getResourceById, resources } from 'app/routes/resources';
import { useResolveRecommendation } from 'modules/problems/application/mutations';
import type { ProblemsListParams } from 'modules/problems/domain/contracts/problems.repository';
import type { StudyPlanListItem } from 'modules/problems/domain/entities/problem.entity';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import DialogHeader from 'shared/components/common/DialogHeader';
import ProblemAdvisorResult from './ProblemAdvisorResult';

type AdvisorProps = {
  onClose: () => void;
  studyPlans: StudyPlanListItem[];
  currentFilters: Partial<ProblemsListParams>;
  onApplyFilters: (patch: Partial<ProblemsListParams>) => void;
};

type Answer = { question: string; value: string; label: string };

const trackIcons: Record<string, string> = {
  practice: 'mdi:target',
  beginner: 'mdi:sprout-outline',
  interview: 'mdi:briefcase-outline',
  olympiad: 'mdi:trophy-outline',
  nonstandard: 'mdi:puzzle-outline',
  random: 'mdi:shuffle-variant',
  retry: 'mdi:history',
};

const AnswerMenu = ({
  answers,
  onChange,
}: {
  answers: Answer[];
  onChange: (steps: Answer[]) => void;
}) => {
  const { t } = useTranslation();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const edit = (index: number) => {
    setAnchor(null);
    onChange(answers.slice(0, index));
  };
  return (
    <>
      <Tooltip title={t('problems.recommendation.edit')}>
        <IconButton
          aria-label={t('problems.recommendation.edit')}
          aria-haspopup="menu"
          aria-expanded={Boolean(anchor)}
          onClick={(event) => setAnchor(event.currentTarget)}
        >
          <IconifyIcon icon="mdi:tune-variant" />
        </IconButton>
      </Tooltip>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
        {answers.map(({ question, label }, index) => (
          <MenuItem key={question} onClick={() => edit(index)} sx={{ whiteSpace: 'normal' }}>
            {label}
          </MenuItem>
        ))}
        <Divider />
        <MenuItem onClick={() => edit(0)}>
          <ListItemIcon>
            <IconifyIcon icon="mdi:restart" />
          </ListItemIcon>
          {t('problems.recommendation.restart')}
        </MenuItem>
      </Menu>
    </>
  );
};

const AdvisorSession = ({ onClose, ...resultProps }: AdvisorProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [history, setHistory] = useState<Answer[]>([]);
  const { data, error, trigger, reset } = useResolveRecommendation();
  const content = useRef<HTMLDivElement>(null);
  const resolve = useCallback(
    (steps: Answer[]) => {
      reset();
      void trigger({
        answers: Object.fromEntries(steps.map(({ question, value }) => [question, value])),
      });
    },
    [reset, trigger],
  );

  useEffect(() => {
    resolve([]);
    return reset;
  }, [resolve, reset]);

  const result = data?.status === 'result' ? data : undefined;
  const question = data?.status === 'question' ? data.question : undefined;
  const directProblemId = result?.directProblemId;
  useEffect(() => {
    if (directProblemId) {
      onClose();
      navigate(getResourceById(resources.Problem, directProblemId));
    }
  }, [directProblemId, navigate, onClose]);

  useEffect(() => {
    if (question || error) content.current?.focus();
  }, [question, error]);

  const changeAnswers = (next: Answer[]) => {
    setHistory(next);
    resolve(next);
  };
  // A previously valid option may disappear when progress changes in another tab.
  const accepted = history.slice(0, data?.progress.answered ?? history.length);
  const recentLanguage =
    question?.id === 'backend_language' ? data?.profile.inferredLanguage : null;
  const title = question?.title || result?.primary.title || t('problems.recommendation.cta');
  return (
    <>
      <DialogHeader
        id="study-plan-advisor-title"
        title={title}
        icon={
          accepted.length ? (
            <IconButton
              edge="start"
              size="small"
              aria-label={t('common.back')}
              onClick={() => changeAnswers(accepted.slice(0, -1))}
            >
              <IconifyIcon icon="mdi:arrow-left" fontSize={22} />
            </IconButton>
          ) : (
            <IconifyIcon
              icon="mdi:star-four-points-circle-outline"
              fontSize={24}
              sx={{ color: 'primary.main' }}
            />
          )
        }
        onClose={onClose}
      />
      {result && result.profile.track !== 'random' && !directProblemId ? (
        <ProblemAdvisorResult
          editAnswers={<AnswerMenu answers={accepted} onChange={changeAnswers} />}
          result={result}
          onClose={onClose}
          {...resultProps}
        />
      ) : (
        <DialogContent
          key={question?.id ?? 'pending'}
          ref={content}
          tabIndex={-1}
          aria-labelledby="study-plan-advisor-title"
          sx={{ outline: 'none' }}
        >
          {error ? (
            <Alert
              severity="error"
              action={
                <Button color="inherit" onClick={() => resolve(history)}>
                  {t('common.retry')}
                </Button>
              }
            >
              {t('problems.recommendation.loadError')}
            </Alert>
          ) : question ? (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: 'minmax(0, 1fr)',
                  sm: question.options.length > 8 ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)',
                },
              }}
            >
              {question.options.map((option) => {
                const icon = question.id === 'entry_track' ? trackIcons[option.id] : undefined;
                const suggested = option.id === 'auto' || option.id === recentLanguage;
                return (
                  <ListItemButton
                    key={option.id}
                    component="button"
                    type="button"
                    aria-label={option.label}
                    aria-describedby={
                      option.helper || option.id === recentLanguage
                        ? `advisor-help-${option.id}`
                        : undefined
                    }
                    onClick={() =>
                      changeAnswers([
                        ...accepted,
                        { question: question.id, value: option.id, label: option.label },
                      ])
                    }
                    sx={{
                      minHeight: { xs: 51, sm: 56 },
                      px: { xs: 2.5, sm: 3 },
                      py: 1.5,
                      gap: 1.5,
                      borderRadius: 0,
                      borderBottom: 1,
                      borderColor: 'divider',
                      textAlign: 'start',
                      color: suggested ? 'primary.main' : 'text.primary',
                      '&:hover, &.Mui-focusVisible': {
                        color: 'primary.main',
                        bgcolor: 'action.hover',
                      },
                      '&.Mui-focusVisible': {
                        outline: '2px solid',
                        outlineColor: 'primary.main',
                        outlineOffset: -2,
                      },
                    }}
                  >
                    {icon && (
                      <IconifyIcon
                        icon={icon}
                        fontSize={21}
                        sx={{ color: 'primary.main', flexShrink: 0 }}
                      />
                    )}
                    <Typography
                      component="span"
                      variant="subtitle1"
                      sx={{ flex: 1, lineHeight: 1.35, overflowWrap: 'anywhere' }}
                    >
                      {option.label}
                    </Typography>
                    {(option.helper || option.id === recentLanguage) && (
                      <Typography
                        component="span"
                        id={`advisor-help-${option.id}`}
                        color={suggested ? 'primary.main' : 'text.secondary'}
                        variant="body2"
                        sx={{ fontVariantNumeric: 'tabular-nums' }}
                      >
                        {option.helper || t('problems.recommendation.recentLanguage')}
                      </Typography>
                    )}
                    <IconifyIcon
                      icon="mdi:chevron-right"
                      fontSize={18}
                      sx={{ color: 'text.secondary', flexShrink: 0 }}
                    />
                  </ListItemButton>
                );
              })}
            </Box>
          ) : result && !directProblemId ? (
            <Alert severity="info">{result.primary.subtitle}</Alert>
          ) : (
            <LinearProgress aria-label={t('problems.recommendation.loading')} />
          )}
        </DialogContent>
      )}
    </>
  );
};

const ProblemStudyPlanAdvisorDialog = ({ open, ...props }: AdvisorProps & { open: boolean }) => {
  const { i18n } = useTranslation();
  const { currentUser } = useAuth();
  return (
    <Dialog
      aria-labelledby="study-plan-advisor-title"
      open={open}
      onClose={props.onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{
        paper: {
          sx: {
            width: 'calc(100% - 32px)',
            '&& .MuiDialogContent-root': { p: 0 },
            '&& .MuiDialogContent-root > .MuiAlert-root': { m: 2 },
          },
        },
      }}
    >
      {open && (
        <AdvisorSession key={JSON.stringify([currentUser?.username, i18n.language])} {...props} />
      )}
    </Dialog>
  );
};

export default ProblemStudyPlanAdvisorDialog;
