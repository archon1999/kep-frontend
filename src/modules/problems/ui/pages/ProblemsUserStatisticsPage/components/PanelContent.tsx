import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Button, Skeleton, Typography } from '@mui/material';

export default function PanelContent({
  children,
  error,
  retry,
  height,
}: {
  children: ReactNode;
  error: unknown;
  retry: () => Promise<unknown>;
  height: number;
}) {
  const { t } = useTranslation();
  if (error && !children) {
    return (
      <Alert
        severity="error"
        action={<Button onClick={() => void retry()}>{t('common.statistics.retry')}</Button>}
      >
        {t('common.statistics.error')}
      </Alert>
    );
  }
  return children ?? <Skeleton aria-busy variant="rounded" height={height} />;
}

export function EmptyPanel({ message }: { message?: string }) {
  const { t } = useTranslation();
  return (
    <Typography variant="body2" textAlign="center" sx={{ color: 'text.secondary', py: 5 }}>
      {message ?? t('problems.statisticsPage.noData')}
    </Typography>
  );
}
