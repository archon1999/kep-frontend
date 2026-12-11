import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { IconButton, Tooltip } from '@mui/material';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import { subscribeToLocalStorage } from 'shared/lib/localStorageChanges';
import { completionLanguage } from './completion';

const storageKey = 'kep.editor.liveCompletion';

const readCompletionPreference = () => {
  try {
    return localStorage.getItem(storageKey) !== 'off';
  } catch {
    return true;
  }
};

export function useCompletionPreference() {
  const [enabled, setEnabled] = useState(readCompletionPreference);
  useEffect(
    () => subscribeToLocalStorage([storageKey], () => setEnabled(readCompletionPreference())),
    [],
  );

  const toggle = () => {
    setEnabled(!enabled);
    try {
      localStorage.setItem(storageKey, enabled ? 'off' : 'on');
    } catch {
      // Private browsing may disable storage. Keep the current editor functional.
    }
  };
  return { enabled, toggle };
}

type Props = ReturnType<typeof useCompletionPreference> & { language: string; disabled?: boolean };

export function CompletionToggle({ language, enabled, toggle, disabled }: Props) {
  const { t } = useTranslation();
  const lang = completionLanguage(language);
  if (!lang) return null;
  const title = !enabled
    ? t('common.completion.enable')
    : lang === 'cpp'
      ? t('common.completion.cpp')
      : t('common.completion.python');
  return (
    <Tooltip title={title}>
      <span>
        <IconButton
          size="small"
          color={enabled ? 'primary' : 'default'}
          disabled={disabled}
          aria-label={t('common.completion.label')}
          aria-pressed={enabled}
          onClick={toggle}
          sx={{ width: 34, height: 34 }}
        >
          <IconifyIcon icon={enabled ? 'mdi:code-tags-check' : 'mdi:code-tags'} width={20} />
        </IconButton>
      </span>
    </Tooltip>
  );
}
