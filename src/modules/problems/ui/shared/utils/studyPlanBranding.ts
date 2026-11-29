import { alpha } from '@mui/material/styles';

type StudyPlanBrandingInput = {
  code?: string;
  icon?: string | null;
  themeColor?: string;
  themeColorSecondary?: string;
};

const catalogCodes = new Set([
  'kep-intro',
  'best-of-kep',
  'programming-basics',
  'algorithms-i',
  'algorithms-ii',
  'algorithms-iii',
  'competitive-programming-math',
  'implementation-bootcamp',
  'contest-prep',
  'olympiad-prep-i',
  'olympiad-prep-ii',
]);

const legacyIcon = /(?:^|\/)(?:1|2_bKvHidO|3_3Ji3pIc)\.webp(?:[?#].*)?$/;

function getIcon(code?: string, icon?: string | null) {
  if (!code || !catalogCodes.has(code)) return icon;
  const stockPath = code === 'kep-intro' ? '/logo.svg' : `/assets/study-plans/${code}.svg`;
  const iconPath = icon?.replace(/^(?:https?:)?\/\/[^/]+/, '').split(/[?#]/)[0];
  return !icon || legacyIcon.test(icon) || iconPath === stockPath ? stockPath : icon;
}

export const getStudyPlanBranding = (
  { code, icon, themeColor, themeColorSecondary }: StudyPlanBrandingInput,
  mode: 'light' | 'dark' = 'light',
) => {
  const lightColor = themeColor || themeColorSecondary || '#0F766E';
  const darkColor = themeColorSecondary || themeColor || '#38BDF8';
  const accentColor = mode === 'dark' ? darkColor : lightColor;

  return {
    iconSrc: getIcon(code, icon),
    lightColor,
    darkColor,
    accentColor,
    surfaceColor: alpha(darkColor, mode === 'dark' ? 0.14 : 0.1),
    surfaceStrongColor: alpha(darkColor, mode === 'dark' ? 0.22 : 0.14),
    borderColor: alpha(darkColor, mode === 'dark' ? 0.12 : 0.18),
    progressTrackColor: alpha(darkColor, mode === 'dark' ? 0.24 : 0.12),
  };
};
