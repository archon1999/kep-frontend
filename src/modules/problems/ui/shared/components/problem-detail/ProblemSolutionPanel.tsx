import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, LinearProgress, Stack, Typography } from '@mui/material';
import { useAuth } from 'app/providers/AuthProvider';
import { useProblemSolution } from 'modules/problems/application/queries';
import type { ProblemDetail } from 'modules/problems/domain/entities/problem.entity';
import { solutionChoices, solutionSource } from 'modules/problems/domain/utils/solution-display';
import KepcoinSpendConfirm from 'shared/components/common/KepcoinSpendConfirm';
import KepcoinValue from 'shared/components/common/KepcoinValue';
import ResponsiveTabs from 'shared/components/common/ResponsiveTabs';
import RichCodeContent from 'shared/components/common/rich-code/RichCodeContent';
import { useLoginHref } from 'shared/lib/authRedirect';

interface Props {
  problem: ProblemDetail;
  editorLang?: string;
  onUnlock: () => Promise<void>;
}

export default function ProblemSolutionPanel({ problem, editorLang, onUnlock }: Props) {
  const { t } = useTranslation();
  const { currentUser } = useAuth();
  const loginHref = useLoginHref();
  const allowed = Boolean(currentUser && problem.userInfo?.canViewSolution);
  const { data, error, isLoading, mutate } = useProblemSolution(problem.id, allowed);
  const [selected, setSelected] = useState('');
  const price = problem.solutionKepcoinValue;
  if (!currentUser) {
    return (
      <Button component={RouterLink} to={loginHref} size="small" variant="outlined">
        {t('problems.detail.loginForSolution')}
      </Button>
    );
  }
  if (!allowed) {
    if (price == null || price <= 0)
      return <Typography variant="body2">{t('problems.detail.noSolution')}</Typography>;
    return (
      <KepcoinSpendConfirm
        key={currentUser.username}
        value={price}
        purchaseUrl={`/api/problems/${problem.id}/purchase-solution/`}
        requestBody={{ expected_price: price }}
        onSuccess={onUnlock}
      >
        <Button size="small" variant="outlined" sx={{ gap: 1 }}>
          {t('problems.detail.unlockSolution')}
          <KepcoinValue value={price} iconSize={16} color="inherit" animateValue={false} />
        </Button>
      </KepcoinSpendConfirm>
    );
  }
  if (isLoading) return <LinearProgress aria-label={t('problems.detail.solution')} />;
  if (error) {
    return (
      <Stack direction="row" flexWrap="wrap" gap={1} alignItems="center">
        <Typography role="alert" variant="body2">
          {t('problems.detail.solutionError')}
        </Typography>
        <Button size="small" onClick={() => void mutate()}>
          {t('common.retry')}
        </Button>
      </Stack>
    );
  }
  const { choices, active } = solutionChoices(
    data?.codes ?? [],
    problem.availableLanguages,
    selected,
    editorLang,
  );
  const hasText = Boolean(data?.solution?.trim());
  if (!hasText && !active)
    return <Typography variant="body2">{t('problems.detail.noSolution')}</Typography>;
  return (
    <Stack direction="column" gap={1.5} sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
      {hasText && (
        <RichCodeContent
          inlineBackticks
          rawHtml={data?.solution}
          className="problem-statement-text problem-solution-content"
          sx={{
            overflowX: 'auto',
            '& img': { maxWidth: 1, height: 'auto' },
          }}
        />
      )}
      {active && (
        <Box sx={{ minWidth: 0 }}>
          {choices.length > 1 ? (
            <ResponsiveTabs
              value={active.id}
              items={choices.map((item) => ({ value: item.id, label: item.label }))}
              onChange={(value: string) => setSelected(value)}
              ariaLabel={t('problems.attempts.language')}
              tabsProps={{
                variant: 'scrollable',
                scrollButtons: 'auto',
                sx: { minHeight: 36, '& .MuiTab-root': { minHeight: 36, fontSize: 13 } },
              }}
            />
          ) : (
            <Typography variant="subtitle2" color="text.secondary">
              {active.label}
            </Typography>
          )}
          <RichCodeContent
            rawHtml={solutionSource(active)}
            renderMath={false}
            sx={{
              '& .rich-code-block': { mb: 0 },
              '& .rich-code-source': { maxHeight: 'min(55vh, 500px)', overflowY: 'auto' },
            }}
          />
        </Box>
      )}
    </Stack>
  );
}
