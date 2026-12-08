import { PropsWithChildren, useEffect, useLayoutEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { CssBaseline, ThemeProvider as MuiThemeProvider } from '@mui/material';
import { REFRESH } from 'app/reducers/SettingsReducer';
import { resolveInitialMode } from 'app/theme/presets';
import { createTheme } from 'app/theme/theme.ts';
import { getItemFromStore } from 'shared/lib/utils';
import { useSettingsContext } from './SettingsProvider';

const ThemeProvider = ({ children }: PropsWithChildren) => {
  const { t } = useTranslation();
  const {
    config: {
      locale,
      themePreset,
      primaryColor,
      fontFamily,
      fontSize,
      backgroundPattern,
      cardStyle,
      cardBackground,
    },
    configDispatch,
  } = useSettingsContext();

  const customTheme = useMemo(() => {
    return createTheme({
      locale,
      preset: themePreset,
      primaryColor,
      fontFamily,
      fontSize,
      autocompleteLabels: {
        clearText: t('common.autocomplete.clear'),
        closeText: t('common.close'),
        openText: t('common.autocomplete.open'),
        noOptionsText: t('common.autocomplete.noOptions'),
        loadingText: t('common.loading'),
      },
    });
  }, [fontFamily, fontSize, locale, primaryColor, t, themePreset]);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-aurora-preset', themePreset);
    root.setAttribute('data-kep-bg-pattern', backgroundPattern);
    root.setAttribute('data-kep-card-style', cardStyle);
    root.setAttribute('data-kep-card-background', cardBackground);
  }, [
    backgroundPattern,
    cardBackground,
    cardStyle,
    customTheme.typography.fontFamily,
    themePreset,
  ]);

  useEffect(() => {
    const observer = new MutationObserver(() => configDispatch({ type: REFRESH }));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-kep-color-scheme'],
    });
    return () => observer.disconnect();
  }, [configDispatch]);

  return (
    <MuiThemeProvider
      disableTransitionOnChange
      theme={customTheme}
      defaultMode={resolveInitialMode(
        getItemFromStore('themePreset'),
        getItemFromStore('kep-mode'),
      )}
      modeStorageKey="kep-mode"
    >
      <CssBaseline enableColorScheme />
      {children}
    </MuiThemeProvider>
  );
};

export default ThemeProvider;
