import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Button,
  Dialog,
  DialogContent,
  LinearProgress,
  Stack,
  Typography,
} from '@mui/material';
import { useAuth } from 'app/providers/AuthProvider';
import { getAttemptDetails } from 'modules/problems/application/queries';
import { AttemptDetail, AttemptListItem } from 'modules/problems/domain/entities/problem.entity';
import { canOpenAttemptProtocol } from 'modules/problems/domain/utils/attempt-protocol';
import { getFailedTestAction } from 'modules/problems/domain/utils/failed-test';
import { canShowFormatHint } from 'modules/problems/domain/utils/practice-guidance';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import DialogHeader from 'shared/components/common/DialogHeader';
import KepcoinSpendConfirm from 'shared/components/common/KepcoinSpendConfirm';
import { useScopedAsyncTask } from 'shared/hooks/useScopedAsyncTask';
import AttemptFormatHint from './AttemptFormatHint';
import AttemptJudgeSummaryCard from './AttemptJudgeSummaryCard';

interface AttemptProtocolDialogProps {
  open: boolean;
  attempt: AttemptListItem | null;
  onClose: () => void;
  onAttemptUpdated: (attemptId: number, changes: Partial<AttemptListItem>) => void;
}

const AttemptProtocolDialog = ({
  open,
  attempt,
  onClose,
  onAttemptUpdated,
}: AttemptProtocolDialogProps) => {
  const { t } = useTranslation();
  const { currentUser } = useAuth();
  const contentRef = useRef<HTMLDivElement>(null);
  const [loadedDetail, setDetail] = useState<AttemptDetail | null>(null);
  const [failedAttemptId, setFailedAttemptId] = useState<number | null>(null);
  const attemptId = open && attempt?.canView && !attempt.judgeSummary ? attempt.id : undefined;
  const { run } = useScopedAsyncTask(attemptId ? `protocol:${attemptId}` : 'closed');
  const detail = loadedDetail?.id === attemptId ? loadedDetail : null;
  const loadFailed = failedAttemptId === attemptId;
  const isLoading = Boolean(attemptId && !detail && !loadFailed);

  const fetchDetail = useCallback(() => {
    setFailedAttemptId(null);
    if (!attemptId) return;
    void run(() => getAttemptDetails(attemptId), {
      onSuccess: setDetail,
      onError: () => setFailedAttemptId(attemptId),
    });
  }, [attemptId, run]);

  useEffect(() => {
    setDetail(null);
    fetchDetail();
  }, [fetchDetail]);

  const handleRetry = () => {
    contentRef.current?.focus({ preventScroll: true });
    fetchDetail();
  };

  if (!attempt || !canOpenAttemptProtocol(detail ?? attempt)) return null;

  const baseAttempt = detail ?? attempt;
  const test = getFailedTestAction(baseAttempt, currentUser);
  const handleTestPurchaseSuccess = () => {
    onAttemptUpdated(attempt.id, { canTestView: true });
    setDetail((prev) => (prev?.id === attempt.id ? { ...prev, canTestView: true } : prev));
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby="attempt-protocol-title"
    >
      <DialogHeader
        id="attempt-protocol-title"
        title={t('problems.attempts.modal.testingProtocol')}
        subtitle={`#${attempt.id} ${attempt.problemTitle ?? ''}`}
        onClose={onClose}
      />
      <DialogContent dividers ref={contentRef} tabIndex={-1} aria-busy={isLoading}>
        {isLoading ? (
          <LinearProgress aria-label={t('common.loading')} />
        ) : loadFailed ? (
          <Alert
            severity="error"
            action={<Button onClick={handleRetry}>{t('common.retry')}</Button>}
          >
            {t('problems.attempts.modal.loadError')}
          </Alert>
        ) : (
          <Stack direction="column" spacing={2}>
            {open && canShowFormatHint(baseAttempt, currentUser?.username) && (
              <AttemptFormatHint problemId={baseAttempt.problemId} />
            )}
            {test && (
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                alignItems={{ xs: 'flex-start', sm: 'center' }}
                justifyContent="space-between"
                gap={1.5}
              >
                <Stack direction="column" gap={0.5}>
                  <Typography variant="subtitle2">
                    {t('problems.attempts.modal.failedTestTitle', { number: test.number })}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {t('problems.attempts.modal.failedTestDescription')}
                  </Typography>
                </Stack>
                {test.type === 'view' ? (
                  <Button
                    component="a"
                    href={`/api/attempts/${attempt.id}/failed-test/?number=${test.number}`}
                    target="_blank"
                    rel="noopener"
                    variant="outlined"
                    startIcon={<IconifyIcon icon="mdi:open-in-new" />}
                    sx={{ flexShrink: 0 }}
                  >
                    {t('problems.attempts.modal.viewTest')}
                  </Button>
                ) : (
                  <KepcoinSpendConfirm
                    value={test.price}
                    purchaseUrl={`/api/attempts/${attempt.id}/purchase-test/`}
                    onSuccess={handleTestPurchaseSuccess}
                  >
                    <Button
                      variant="contained"
                      color="secondary"
                      startIcon={<IconifyIcon icon="mdi:shield-key" />}
                      sx={{ flexShrink: 0 }}
                    >
                      {t('problems.attempts.modal.purchaseTest')}
                    </Button>
                  </KepcoinSpendConfirm>
                )}
              </Stack>
            )}
            {baseAttempt.judgeSummary ? (
              <AttemptJudgeSummaryCard
                summary={baseAttempt.judgeSummary}
                balls={baseAttempt.balls}
              />
            ) : !test ? (
              <Alert severity="info">{t('problems.attempts.modal.noJudgeSummary')}</Alert>
            ) : null}
          </Stack>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default AttemptProtocolDialog;
