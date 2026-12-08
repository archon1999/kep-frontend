import { useTranslation } from 'react-i18next';
import { Box, Stack, StackProps, Typography, TypographyProps } from '@mui/material';
import fire1 from 'shared/assets/images/icons/fire-1.webp';
import fire2 from 'shared/assets/images/icons/fire-2.webp';
import fire3 from 'shared/assets/images/icons/fire-3.webp';
import fire4 from 'shared/assets/images/icons/fire-4.webp';
import { ScrambleText } from 'shared/components/motion/InteractionEffects';
import NewYearSpark from 'shared/components/new-year/NewYearSpark';

const getStreakIcon = (streak: number, maxStreak: number) => {
  if (streak === 0) {
    return maxStreak === 0 ? fire1 : fire2;
  }

  if (streak < 7) {
    return fire3;
  }

  return fire4;
};

interface StreakProps extends StackProps {
  streak?: number | null;
  maxStreak?: number | null;
  iconSize?: number;
  iconAlt?: string;
  fallback?: string;
  textVariant?: TypographyProps['variant'];
  fontWeight?: TypographyProps['fontWeight'];
  color?: TypographyProps['color'];
  animateValue?: boolean;
  festive?: boolean;
}

const Streak = ({
  streak,
  maxStreak,
  iconSize = 20,
  iconAlt,
  fallback = '--',
  textVariant = 'body2',
  fontWeight = 700,
  color = 'text.primary',
  animateValue = false,
  festive = false,
  spacing = 0.75,
  alignItems = 'center',
  direction = 'row',
  ...stackProps
}: StreakProps) => {
  const { t } = useTranslation();
  const numericStreak = typeof streak === 'number' ? streak : 0;
  const numericMaxStreak = typeof maxStreak === 'number' ? maxStreak : 0;
  const displayValue = typeof streak === 'number' ? streak : fallback;
  const streakIcon = getStreakIcon(numericStreak, numericMaxStreak);
  const icon = (
    <Box
      component="img"
      src={streakIcon}
      alt={iconAlt ?? t('users.columns.streak')}
      sx={{ width: iconSize, height: iconSize }}
    />
  );

  return (
    <Stack direction={direction} spacing={spacing} alignItems={alignItems} {...stackProps}>
      {festive && numericStreak > 0 ? (
        <Box component="span" sx={{ display: 'inline-flex', position: 'relative' }}>
          {icon}
          <NewYearSpark className="kep-new-year-streak-spark" />
        </Box>
      ) : (
        icon
      )}
      <Typography variant={textVariant} fontWeight={fontWeight} color={color}>
        {animateValue ? <ScrambleText>{String(displayValue)}</ScrambleText> : displayValue}
      </Typography>
    </Stack>
  );
};

export default Streak;
