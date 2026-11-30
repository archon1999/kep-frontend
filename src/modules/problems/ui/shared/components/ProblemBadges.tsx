import { useTranslation } from 'react-i18next';
import { Chip } from '@mui/material';
import { getDifficultyColor, getDifficultyLabelKey } from 'modules/problems/config/difficulty';
import IconifyIcon from 'shared/components/base/IconifyIcon';

export const ProblemDifficultyChip = ({
  difficulty,
  label,
}: {
  difficulty?: number;
  label?: string;
}) => {
  const { t } = useTranslation();
  const key = getDifficultyLabelKey(difficulty);
  const title = label || (key && t(key));
  return title ? (
    <Chip size="small" label={title} color={getDifficultyColor(difficulty)} variant="outlined" />
  ) : null;
};

export const ProblemRatingChip = ({ rating }: { rating?: number }) => {
  const { t } = useTranslation();
  if (rating == null) return null;
  const label = t('problems.summaryRating', { value: rating });
  return (
    <Chip
      size="small"
      variant="soft"
      icon={<IconifyIcon icon="mdi:chart-line" width={16} height={16} aria-hidden />}
      label={rating}
      title={label}
      aria-label={label}
    />
  );
};
