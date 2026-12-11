import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FormControl, InputLabel, MenuItem, Select, Stack } from '@mui/material';
import { subscribeToLocalStorage } from 'shared/lib/localStorageChanges';
import {
  SUCCESS_SOUND_STORAGE_KEY,
  SYSTEM_SETTINGS_STORAGE_KEY,
  getStoredSuccessSound,
  isSuccessSound,
  playSuccessSound,
  setStoredSuccessSound,
  successSoundOptions,
} from 'shared/lib/soundSettings';
import {
  THEME_TOGGLE_EFFECT_STORAGE_KEY,
  applyThemeToggleEffectStyle,
  getStoredThemeToggleEffect,
  isThemeToggleEffect,
  setStoredThemeToggleEffect,
  themeToggleEffectOptions,
} from 'shared/lib/themeToggleEffects';
import SettingsSection from './SettingsSection';

const SystemSettingsPanel = () => {
  const { t } = useTranslation();
  const [successSound, setSuccessSound] = useState(getStoredSuccessSound);
  const [themeToggleEffect, setThemeToggleEffect] = useState(getStoredThemeToggleEffect);

  useEffect(
    () =>
      subscribeToLocalStorage(
        [SYSTEM_SETTINGS_STORAGE_KEY, SUCCESS_SOUND_STORAGE_KEY, THEME_TOGGLE_EFFECT_STORAGE_KEY],
        () => {
          setSuccessSound(getStoredSuccessSound());
          setThemeToggleEffect(getStoredThemeToggleEffect());
        },
      ),
    [],
  );

  const renderSuccessSoundSelect = () => (
    <FormControl fullWidth>
      <InputLabel>{t('settings.successSound')}</InputLabel>
      <Select
        label={t('settings.successSound')}
        value={successSound}
        onChange={(event) => {
          const selected = event.target.value;
          if (!isSuccessSound(selected)) return;

          setSuccessSound(selected);
          setStoredSuccessSound(selected);
          playSuccessSound(selected);
        }}
      >
        {successSoundOptions.map((sound) => (
          <MenuItem key={sound.value} value={sound.value}>
            {t(sound.labelKey)}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );

  const renderThemeToggleEffectSelect = () => (
    <FormControl fullWidth>
      <InputLabel>{t('settings.themeToggleEffect')}</InputLabel>
      <Select
        label={t('settings.themeToggleEffect')}
        value={themeToggleEffect}
        onChange={(event) => {
          const selected = event.target.value;
          if (!isThemeToggleEffect(selected)) return;

          setThemeToggleEffect(selected);
          setStoredThemeToggleEffect(selected);
          applyThemeToggleEffectStyle(selected);
        }}
      >
        {themeToggleEffectOptions.map((effect) => (
          <MenuItem key={effect.value} value={effect.value}>
            {t(effect.labelKey)}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );

  return (
    <SettingsSection title={t('settings.system')}>
      <Stack direction="column" spacing={3}>
        {renderSuccessSoundSelect()}
        {renderThemeToggleEffectSelect()}
      </Stack>
    </SettingsSection>
  );
};

export default SystemSettingsPanel;
