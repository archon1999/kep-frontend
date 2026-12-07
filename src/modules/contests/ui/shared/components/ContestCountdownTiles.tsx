import { useTranslation } from 'react-i18next';
import { Stack, Typography } from '@mui/material';
import { getCountdownParts } from 'shared/lib/dateTime';

interface ContestCountdownTilesProps {
  remainingMs: number;
  label: string;
}

export const ContestCountdownTiles = ({ remainingMs, label }: ContestCountdownTilesProps) => {
  const { t } = useTranslation();
  const { hours, minutes, seconds } = getCountdownParts(remainingMs);
  const parts = [
    { value: hours, label: t('contests.timeLabels.hour') },
    { value: minutes, label: t('contests.timeLabels.minute') },
    { value: seconds, label: t('contests.timeLabels.second') },
  ];

  return (
    <Stack direction="row" gap={1} role="timer" aria-label={label} aria-live="off">
      {parts.map((part) => (
        <Stack
          key={part.label}
          spacing={0.75}
          alignItems="center"
          justifyContent="center"
          sx={{ flex: 1, minWidth: 0, py: 1.5, border: 1, borderColor: 'divider' }}
        >
          <Typography
            variant="metric"
            sx={{
              fontSize: part.value >= 1000 ? { xs: 24, md: 32 } : { xs: 32, md: 36 },
              fontVariantNumeric: 'tabular-nums',
              lineHeight: 1.1,
            }}
          >
            {String(part.value).padStart(2, '0')}
          </Typography>
          <Typography variant="label" color="text.secondary">
            {part.label}
          </Typography>
        </Stack>
      ))}
    </Stack>
  );
};
