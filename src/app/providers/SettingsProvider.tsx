import {
  Dispatch,
  PropsWithChildren,
  createContext,
  use,
  useEffect,
  useReducer,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { Config, initialConfig } from 'app/config.ts';
import { getStoredLocale, toBackendLanguage, toI18nLanguage } from 'app/locales/locale';
import {
  ACTIONTYPE,
  COLLAPSE_NAVBAR,
  EXPAND_NAVBAR,
  SET_CONFIG,
  SYNC_STORED_CONFIG,
  settingsReducer,
} from 'app/reducers/SettingsReducer';
import { loadReadingFont } from 'app/theme/fontLoading';
import { normalizeFontFamily } from 'app/theme/fonts';
import { normalizeThemePreset, resolveInitialMode } from 'app/theme/presets';
import { preferencesApiClient } from 'shared/api/preferences.client';
import { subscribeToLocalStorage } from 'shared/lib/localStorageChanges';
import { getItemFromStore, setItemToStore } from 'shared/lib/utils';
import { useSWRConfig } from 'swr';
import { getNavigationDrawerWidth, getStoredConfig, storedConfigKeys } from './storedSettings';

interface SettingsContextInterFace {
  config: Config;
  configDispatch: Dispatch<ACTIONTYPE>;
  setConfig: (payload: Partial<Config>) => void;
  setResponsiveSidenavCollapsed: (collapsed: boolean | undefined) => void;
  handleDrawerToggle: () => void;
  toggleNavbarCollapse: () => void;
}

export const SettingsContext = createContext({} as SettingsContextInterFace);

interface SettingsState {
  config: Config;
  localeChangedLocally: boolean;
}

const initializeSettings = (): SettingsState => {
  const config = { ...initialConfig, ...getStoredConfig() };
  config.drawerWidth = getNavigationDrawerWidth(config);
  return { config, localeChangedLocally: false };
};

const reduceSettings = (state: SettingsState, action: ACTIONTYPE): SettingsState => {
  const config = settingsReducer(state.config, action);
  if (config === state.config) return state;

  return {
    config,
    localeChangedLocally:
      config.locale === state.config.locale
        ? state.localeChangedLocally
        : action.type !== SYNC_STORED_CONFIG,
  };
};

const SettingsProvider = ({ children }: PropsWithChildren) => {
  const [{ config, localeChangedLocally }, configDispatch] = useReducer(
    reduceSettings,
    undefined,
    initializeSettings,
  );
  const [responsiveSidenavCollapsed, setResponsiveSidenavCollapsed] = useState<boolean>();
  const responsiveConfig =
    responsiveSidenavCollapsed !== undefined &&
    config.navigationMenuType === 'sidenav' &&
    config.sidenavType === 'default'
      ? { ...config, sidenavCollapsed: responsiveSidenavCollapsed }
      : undefined;
  if (responsiveConfig) {
    responsiveConfig.drawerWidth = getNavigationDrawerWidth(responsiveConfig);
  }

  useEffect(
    () =>
      subscribeToLocalStorage(storedConfigKeys, (key) => {
        const stored = getStoredConfig();
        if (key === null) {
          configDispatch({ type: SYNC_STORED_CONFIG, payload: stored });
        } else if (key === 'themePreset' || key === 'primaryColor') {
          configDispatch({
            type: SYNC_STORED_CONFIG,
            payload: { themePreset: stored.themePreset, primaryColor: stored.primaryColor },
          });
        } else {
          configDispatch({ type: SYNC_STORED_CONFIG, payload: { [key]: stored[key] } });
        }
      }),
    [],
  );
  useEffect(() => {
    loadReadingFont(config.fontFamily, document);
  }, [config.fontFamily]);
  useEffect(() => {
    // Migrate storage once. Subsequent user selections are persisted by the settings reducer.
    const savedFont = getItemFromStore('fontFamily', initialConfig.fontFamily);
    const readingFont = normalizeFontFamily(savedFont);
    if (savedFont !== readingFont) setItemToStore('fontFamily', readingFont);
    const savedPreset = getItemFromStore('themePreset', initialConfig.themePreset);
    if (getItemFromStore('kep-mode', null) === null) {
      setItemToStore('kep-mode', resolveInitialMode(savedPreset, null));
    }
    const canonicalPreset = normalizeThemePreset(savedPreset);
    if (savedPreset !== canonicalPreset) {
      setItemToStore('themePreset', canonicalPreset);
    }
  }, []);
  const { i18n } = useTranslation();
  const { mutate } = useSWRConfig();

  const setConfig = (payload: Partial<Config>) => {
    configDispatch({
      type: SET_CONFIG,
      payload,
    });
  };

  const handleDrawerToggle = () => {
    setConfig({
      openNavbarDrawer: !config.openNavbarDrawer,
    });
  };

  const toggleNavbarCollapse = () => {
    if (responsiveConfig) {
      setResponsiveSidenavCollapsed(!responsiveConfig.sidenavCollapsed);
      return;
    }
    if (config.sidenavCollapsed) {
      configDispatch({
        type: EXPAND_NAVBAR,
      });
    } else {
      configDispatch({
        type: COLLAPSE_NAVBAR,
      });
    }
  };

  const prevLocaleRef = useRef(config.locale);
  const languagePreferenceUpdate = useRef(Promise.resolve());
  const language = i18n.language;
  const revalidatedLanguage = useRef(language);

  useEffect(() => {
    if (revalidatedLanguage.current === language) {
      return;
    }
    revalidatedLanguage.current = language;
    void mutate(() => true, undefined, { revalidate: true });
  }, [language, mutate]);

  useEffect(() => {
    const nextLocale = config.locale;
    const nextLanguage = toBackendLanguage(nextLocale);
    const nextI18nLanguage = toI18nLanguage(nextLocale);
    let active = true;

    const syncLanguage = async () => {
      await i18n.changeLanguage(nextI18nLanguage);

      if (!active || prevLocaleRef.current === nextLocale) {
        return;
      }

      prevLocaleRef.current = nextLocale;
      if (!localeChangedLocally) return;

      languagePreferenceUpdate.current = languagePreferenceUpdate.current
        .then(() =>
          active && getStoredLocale() === nextLocale
            ? preferencesApiClient.setLanguage(nextLanguage)
            : undefined,
        )
        .catch((error) => {
          console.error('Failed to update language preference', error);
        });
    };

    void syncLanguage();
    return () => {
      active = false;
    };
  }, [config.locale, i18n, localeChangedLocally]);

  return (
    <SettingsContext
      value={{
        config: responsiveConfig ?? config,
        configDispatch,
        setConfig,
        setResponsiveSidenavCollapsed,
        handleDrawerToggle,
        toggleNavbarCollapse,
      }}
    >
      {children}
    </SettingsContext>
  );
};

export const useSettingsContext = () => use(SettingsContext);

export default SettingsProvider;
