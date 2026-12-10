import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Collapse, LinearProgress, Stack, Typography } from '@mui/material';
import { usePracticeHints } from 'modules/problems/application/hooks/usePracticeHints';
import IconifyIcon from 'shared/components/base/IconifyIcon';

export default function PracticeHints({ problemId }: { problemId: number }) {
  const { t } = useTranslation();
  const { hints, loading, retry } = usePracticeHints(problemId);
  const [expanded, setExpanded] = useState(false);
  const secondId = useId();

  if (loading) return <LinearProgress aria-label={t('problems.detail.practiceHints')} />;
  if (!hints) {
    return (
      <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1}>
        <Typography variant="body2" role="alert">
          {t('problems.detail.hintsError')}
        </Typography>
        <Button size="small" onClick={() => void retry()}>
          {t('common.retry')}
        </Button>
      </Stack>
    );
  }

  return (
    <Stack alignItems="flex-start" gap={1} sx={{ overflowWrap: 'anywhere' }}>
      <Typography variant="body2">{hints[0]}</Typography>
      <Button
        size="small"
        aria-expanded={expanded}
        aria-controls={expanded ? secondId : undefined}
        onClick={() => setExpanded((value) => !value)}
        endIcon={<IconifyIcon icon={expanded ? 'mdi:chevron-up' : 'mdi:chevron-down'} />}
        sx={{ ml: -1, textAlign: 'left' }}
      >
        {t(expanded ? 'problems.detail.hideSecondHint' : 'problems.detail.showSecondHint')}
      </Button>
      <Collapse in={expanded} timeout={160} unmountOnExit>
        <Typography
          id={secondId}
          variant="body2"
          sx={{ pl: 1.5, borderLeft: 2, borderColor: 'primary.main' }}
        >
          {hints[1]}
        </Typography>
      </Collapse>
    </Stack>
  );
}
