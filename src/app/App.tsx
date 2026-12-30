import { Suspense, lazy, useEffect, useLayoutEffect } from 'react';
import { Outlet, useLocation, useMatch } from 'react-router';
import AuthProvider, { useAuth } from 'app/providers/AuthProvider.tsx';
import DocumentTitleProvider from 'app/providers/DocumentTitleProvider.tsx';
import { useSettingsContext } from 'app/providers/SettingsProvider.tsx';
import { REFRESH } from 'app/reducers/SettingsReducer.ts';
import { resources } from 'app/routes/resources.ts';
import NewYearMusicProvider from 'shared/components/new-year/NewYearMusicProvider';
import NewYearScene from 'shared/components/new-year/NewYearScene';
import SettingPanelToggler from 'shared/components/settings-panel/SettingPanelToggler.tsx';
import SettingsPanel from 'shared/components/settings-panel/SettingsPanel.tsx';
import { useThemeMode } from 'shared/hooks/useThemeMode.tsx';
import { subscribeToLocalStorage } from 'shared/lib/localStorageChanges';
import { addRecentPage } from 'shared/lib/recent-pages.ts';
import { SYSTEM_SETTINGS_STORAGE_KEY } from 'shared/lib/soundSettings';
import {
  THEME_TOGGLE_EFFECT_STORAGE_KEY,
  applyThemeToggleEffectStyle,
  getStoredThemeToggleEffect,
} from 'shared/lib/themeToggleEffects.ts';

const normalizeTitle = (title: string, fallback: string) =>
  title.replace(/ - KEP\.uz$/, '') || fallback;
const SPLASH_FADE_MS = 420;

const FirstPasswordDialog = lazy(
  () => import('modules/authentication/ui/shared/components/FirstPasswordDialog'),
);
const SubmissionAcceptanceFeedback = lazy(
  () => import('modules/problems/ui/shared/components/SubmissionAcceptanceFeedback'),
);

const SignedInSubmissionFeedback = () => {
  const { currentUser, sessionExpired } = useAuth();
  if (!currentUser?.username || sessionExpired) return null;
  return (
    <Suspense fallback={null}>
      <SubmissionAcceptanceFeedback key={currentUser.username} username={currentUser.username} />
    </Suspense>
  );
};

const AccountSetupDialog = () => {
  const { currentUser, sessionExpired } = useAuth();
  if (sessionExpired || !currentUser?.requiresPasswordSetup) return null;
  return (
    <Suspense fallback={null}>
      <FirstPasswordDialog key={currentUser.id} user={currentUser} />
    </Suspense>
  );
};

const hideInitialSplash = () => {
  const splash = document.getElementById('loading-bg');
  if (!splash) return undefined;

  splash.classList.add('kep-splash-hidden');
  const timeoutId = window.setTimeout(() => splash.remove(), SPLASH_FADE_MS);

  return () => window.clearTimeout(timeoutId);
};

const InitialSplashController = () => {
  const { isAuthLoading } = useAuth();

  useEffect(() => {
    if (isAuthLoading) return undefined;

    return hideInitialSplash();
  }, [isAuthLoading]);

  return null;
};

const App = () => {
  const { pathname, search, hash } = useLocation();
  const isGameDetail = Boolean(useMatch(`${resources.Games}/:gameId`));
  const isLabsWorkspace = Boolean(useMatch(`${resources.LabsProject}/*`));
  const { mode } = useThemeMode();
  const { configDispatch } = useSettingsContext();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const applyPreference = () => applyThemeToggleEffectStyle(getStoredThemeToggleEffect());
    applyPreference();
    return subscribeToLocalStorage(
      [THEME_TOGGLE_EFFECT_STORAGE_KEY, SYSTEM_SETTINGS_STORAGE_KEY],
      applyPreference,
    );
  }, []);

  useEffect(() => {
    if (pathname === resources.Login) return;
    const fullPath = `${pathname}${search}${hash}`;
    const pageTitle = normalizeTitle(document.title, fullPath);

    addRecentPage({
      path: fullPath,
      title: pageTitle,
    });
  }, [pathname, search, hash]);

  useLayoutEffect(() => {
    configDispatch({ type: REFRESH });
  }, [mode]);

  return (
    <AuthProvider>
      <InitialSplashController />
      <DocumentTitleProvider>
        <NewYearMusicProvider>
          <Outlet />
          {!isLabsWorkspace && <NewYearScene placement="viewport" />}
          <SignedInSubmissionFeedback />
        </NewYearMusicProvider>
        <AccountSetupDialog />
        {!isGameDetail && <SettingsPanel />}
        {!isGameDetail && !isLabsWorkspace && <SettingPanelToggler />}
      </DocumentTitleProvider>
    </AuthProvider>
  );
};

export default App;
