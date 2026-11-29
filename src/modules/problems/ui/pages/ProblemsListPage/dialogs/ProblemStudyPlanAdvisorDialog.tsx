import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Button,
  Card,
  CardActionArea,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  LinearProgress,
  Stack,
  Typography,
} from '@mui/material';
import { useAuth } from 'app/providers/AuthProvider';
import { getResourceById, resources } from 'app/routes/resources';
import { useResolveRecommendation } from 'modules/problems/application/mutations';
import type { ProblemsListParams } from 'modules/problems/domain/contracts/problems.repository';
import type { StudyPlanListItem } from 'modules/problems/domain/entities/problem.entity';
import DialogHeader from 'shared/components/common/DialogHeader';
import ProblemAdvisorResult from './ProblemAdvisorResult';

type AdvisorProps = {
  onClose: () => void;
  studyPlans: StudyPlanListItem[];
  currentFilters: Partial<ProblemsListParams>;
  onApplyFilters: (patch: Partial<ProblemsListParams>) => void;
};

type Answer = [questionId: string, value: string];

const AdvisorSession = ({ onClose, ...resultProps }: AdvisorProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [history, setHistory] = useState<Answer[]>([]);
  const { data, error, trigger, reset } = useResolveRecommendation();

  const resolve = useCallback(
    (answers: Answer[]) => {
      reset();
      void trigger({ answers: Object.fromEntries(answers) });
    },
    [reset, trigger],
  );

  useEffect(() => {
    resolve([]);
    return reset;
  }, [resolve, reset]);

  const directProblemId = data?.status === 'result' ? data.directProblemId : undefined;
  useEffect(() => {
    if (directProblemId) {
      onClose();
      navigate(getResourceById(resources.Problem, directProblemId));
    }
  }, [directProblemId, navigate, onClose]);

  const changeAnswers = (next: Answer[]) => {
    setHistory(next);
    resolve(next);
  };
  const back = () => changeAnswers(history.slice(0, -1));
  const question = data?.status === 'question' ? data.question : undefined;
  const answered = data?.progress.answered ?? 0;
  const recentLanguage =
    question?.id === 'backend_language' ? data?.profile.inferredLanguage : null;

  if (data?.status === 'result' && data.profile.track !== 'random' && !directProblemId) {
    return <ProblemAdvisorResult result={data} onBack={back} onClose={onClose} {...resultProps} />;
  }

  return (
    <>
      <DialogContent dividers>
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
          <Stack spacing={2}>
            <div aria-live="polite">
              <Typography variant="body2" color="text.secondary">
                {t('problems.recommendation.step', { count: answered + 1 })}
              </Typography>
              <Typography component="h3" variant="h6" mt={0.5}>
                {question.title}
              </Typography>
              {question.subtitle && (
                <Typography variant="body2" color="text.secondary" mt={0.5}>
                  {question.subtitle}
                </Typography>
              )}
            </div>
            <Stack spacing={1}>
              {question.options.map((option) => (
                <Card key={option.id} variant="outlined">
                  <CardActionArea
                    aria-label={option.label}
                    aria-describedby={
                      [
                        option.helper && `advisor-help-${option.id}`,
                        option.id === recentLanguage && 'advisor-recent-language',
                      ]
                        .filter(Boolean)
                        .join(' ') || undefined
                    }
                    onClick={() =>
                      changeAnswers([...history.slice(0, answered), [question.id, option.id]])
                    }
                    sx={{ px: 2, py: 1.5, textAlign: 'start' }}
                  >
                    <Stack spacing={0.5} alignItems="flex-start">
                      <Typography variant="subtitle2">{option.label}</Typography>
                      {option.helper && (
                        <Typography
                          id={`advisor-help-${option.id}`}
                          variant="body2"
                          color="text.secondary"
                        >
                          {option.helper}
                        </Typography>
                      )}
                      {option.id === recentLanguage && (
                        <Chip
                          id="advisor-recent-language"
                          size="small"
                          label={t('problems.recommendation.recentLanguage')}
                        />
                      )}
                    </Stack>
                  </CardActionArea>
                </Card>
              ))}
            </Stack>
          </Stack>
        ) : data?.status === 'result' && !directProblemId ? (
          <Alert severity="info">{data.primary.subtitle}</Alert>
        ) : (
          <Stack role="status" spacing={1.5} py={1}>
            <Typography color="text.secondary">{t('problems.recommendation.loading')}</Typography>
            <LinearProgress aria-label={t('problems.recommendation.loading')} />
          </Stack>
        )}
      </DialogContent>
      <DialogActions>
        <Button color="inherit" onClick={history.length ? back : onClose}>
          {t(history.length ? 'common.back' : 'common.close')}
        </Button>
      </DialogActions>
    </>
  );
};

const ProblemStudyPlanAdvisorDialog = ({ open, ...props }: AdvisorProps & { open: boolean }) => {
  const { t, i18n } = useTranslation();
  const { currentUser } = useAuth();

  return (
    <Dialog
      aria-labelledby="study-plan-advisor-title"
      open={open}
      onClose={props.onClose}
      fullWidth
      maxWidth="sm"
    >
      <DialogHeader
        id="study-plan-advisor-title"
        title={t('problems.recommendation.title')}
        onClose={props.onClose}
      />
      {open && (
        <AdvisorSession key={JSON.stringify([currentUser?.username, i18n.language])} {...props} />
      )}
    </Dialog>
  );
};

export default ProblemStudyPlanAdvisorDialog;
