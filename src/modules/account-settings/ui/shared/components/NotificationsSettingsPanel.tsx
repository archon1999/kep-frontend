import { useTranslation } from 'react-i18next';
import {
  Alert,
  Button,
  Divider,
  FormControlLabel,
  LinearProgress,
  Stack,
  Switch,
  Typography,
} from '@mui/material';
import { useAuth } from 'app/providers/AuthProvider.tsx';
import {
  useTelegramNotificationPreferences,
  useUpdateTelegramNotificationPreference,
} from 'modules/account-settings/application';
import type { TelegramNotificationPreference } from 'modules/account-settings/domain';
import { toast } from 'sonner';
import SettingsSection from './SettingsSection';

const notificationGroups = ['general', 'competitions', 'duels'] as const;

const getNotificationGroup = (notificationType: string) => {
  const [family] = notificationType.split('_', 1);
  if (family === 'duel') return 'duels';
  if (family === 'contest' || family === 'challenge' || family === 'arena') return 'competitions';
  return 'general';
};

const NotificationsSettingsPanel = () => {
  const { t } = useTranslation();
  const { currentUser } = useAuth();
  const {
    data: preferences,
    isLoading,
    error: loadError,
    mutate,
  } = useTelegramNotificationPreferences(currentUser?.username);
  const { trigger: updatePreference, isMutating } = useUpdateTelegramNotificationPreference();

  const handlePreferenceChange = async (preference: TelegramNotificationPreference) => {
    if (!preferences || isMutating) return;
    const applyPreference = (updated: TelegramNotificationPreference, current = preferences) =>
      current.map((item) => (item.notificationType === updated.notificationType ? updated : item));

    try {
      await mutate(
        async (current) => applyPreference(await updatePreference(preference), current),
        {
          optimisticData: (current) => applyPreference(preference, current),
          rollbackOnError: true,
          revalidate: false,
        },
      );
      toast.success(t('settings.saved'));
    } catch {
      toast.error(t('settings.error'));
    }
  };

  if (loadError)
    return (
      <SettingsSection title={t('notifications.title')}>
        <Alert
          severity="error"
          action={<Button onClick={() => mutate()}>{t('common.retry')}</Button>}
        >
          {t('common.loadFailed')}
        </Alert>
      </SettingsSection>
    );

  return (
    <SettingsSection
      title={t('notifications.title')}
      description={t('settings.botNotificationsSubtitle')}
    >
      {isLoading || isMutating ? <LinearProgress sx={{ mb: 3 }} /> : null}
      {preferences && (
        <Stack spacing={3}>
          {notificationGroups.map((group) => {
            const items = preferences.filter(
              ({ notificationType }) => getNotificationGroup(notificationType) === group,
            );
            if (!items.length) return null;

            return (
              <Stack key={group} component="section" spacing={0.75}>
                <Typography component="h3" variant="subtitle2" color="text.secondary">
                  {t(`settings.telegramNotificationGroups.${group}`)}
                </Typography>
                <Stack divider={<Divider />}>
                  {items.map(({ notificationType, enabled }) => (
                    <FormControlLabel
                      key={notificationType}
                      label={t(`settings.telegramNotificationTypes.${notificationType}`, {
                        defaultValue: notificationType.replace(/_/g, ' '),
                      })}
                      labelPlacement="start"
                      slotProps={{ typography: { variant: 'body2' } }}
                      sx={{
                        m: 0,
                        minHeight: 48,
                        width: 1,
                        gap: 2,
                        justifyContent: 'space-between',
                        '& .MuiSwitch-root': { flexShrink: 0 },
                      }}
                      control={
                        <Switch
                          checked={enabled}
                          disabled={isMutating}
                          onChange={(_, checked) =>
                            void handlePreferenceChange({ notificationType, enabled: checked })
                          }
                        />
                      }
                    />
                  ))}
                </Stack>
              </Stack>
            );
          })}
        </Stack>
      )}
    </SettingsSection>
  );
};

export default NotificationsSettingsPanel;
