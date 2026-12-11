import { type Config, initialConfig } from 'app/config';
import { getStoredLocale } from 'app/locales/locale';
import { normalizeFontFamily } from 'app/theme/fonts';
import { normalizeThemePreset } from 'app/theme/presets';
import { COLOR_GROUPS } from 'app/theme/primaryColorOverride';
import { mainDrawerWidth } from 'shared/lib/constants';
import { getItemFromStore } from 'shared/lib/utils';

export const storedConfigKeys = [
  'sidenavCollapsed',
  'sidenavType',
  'topnavType',
  'navigationMenuType',
  'navColor',
  'locale',
  'themePreset',
  'primaryColor',
  'fontFamily',
  'fontSize',
  'backgroundPattern',
  'cardStyle',
  'cardBackground',
] as const satisfies readonly (keyof Config)[];

export type StoredConfig = Pick<Config, (typeof storedConfigKeys)[number]>;

export const getStoredConfig = (): StoredConfig => {
  const themePreset = normalizeThemePreset(
    getItemFromStore('themePreset', initialConfig.themePreset),
  );
  const savedColor = getItemFromStore('primaryColor', initialConfig.primaryColor);
  const primaryColor =
    typeof savedColor === 'string' && savedColor
      ? savedColor
      : (COLOR_GROUPS.find((group) => group.key === themePreset)?.main ?? null);
  const fontSize = Number(getItemFromStore('fontSize', initialConfig.fontSize));

  return {
    sidenavCollapsed: getItemFromStore('sidenavCollapsed', initialConfig.sidenavCollapsed),
    sidenavType: getItemFromStore('sidenavType', initialConfig.sidenavType),
    topnavType: getItemFromStore('topnavType', initialConfig.topnavType),
    navigationMenuType: getItemFromStore('navigationMenuType', initialConfig.navigationMenuType),
    navColor: getItemFromStore('navColor', initialConfig.navColor),
    locale: getStoredLocale(),
    themePreset,
    primaryColor,
    fontFamily: normalizeFontFamily(getItemFromStore('fontFamily', initialConfig.fontFamily)),
    fontSize: Number.isFinite(fontSize) ? fontSize : initialConfig.fontSize,
    backgroundPattern: getItemFromStore('backgroundPattern', initialConfig.backgroundPattern),
    cardStyle: getItemFromStore('cardStyle', initialConfig.cardStyle),
    cardBackground: getItemFromStore('cardBackground', initialConfig.cardBackground),
  };
};

export const getNavigationDrawerWidth = ({
  navigationMenuType,
  sidenavType,
  sidenavCollapsed,
}: Pick<Config, 'navigationMenuType' | 'sidenavType' | 'sidenavCollapsed'>) => {
  if (navigationMenuType === 'topnav') return mainDrawerWidth.full;
  if (sidenavType === 'slim') return mainDrawerWidth.slim;
  return sidenavCollapsed ? mainDrawerWidth.collapsed : mainDrawerWidth.full;
};
