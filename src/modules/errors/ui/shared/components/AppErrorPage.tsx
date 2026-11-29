import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Button, Stack, Typography } from '@mui/material';
import { useUnexpectedErrorContent } from 'modules/errors/application';
import MixedText from 'shared/components/common/MixedText';
import PatternArtwork from 'shared/components/common/PatternArtwork';
import StandalonePage from 'shared/components/sections/common/StandalonePage';
import { type AppErrorKind, reloadStaleClient } from '../utils/app-error';

interface AppErrorPageProps {
  kind: AppErrorKind;
}

const ErrorContent = () => {
  const { t } = useTranslation();
  const content = useUnexpectedErrorContent();

  const handleReload = () => {
    window.location.reload();
  };

  const handleGoHome = () => {
    window.location.assign('/');
  };

  return (
    <StandalonePage maxWidth={760}>
      <Stack spacing={3} sx={{ p: { xs: 3, sm: 5 } }}>
        <PatternArtwork kind="error" sx={{ width: 240 }} />
        <Stack spacing={1.5}>
          <Typography
            variant="overline"
            sx={{
              fontWeight: 700,
              letterSpacing: 1.6,
              color: 'error.main',
            }}
          >
            {t('errors.unexpectedLabel', { defaultValue: 'Frontend xatoligi' })}
          </Typography>
          <Typography
            component="h1"
            variant="h3"
            sx={{
              fontFamily: 'var(--kep-reading-font)',
              fontWeight: 500,
              fontSize: { xs: '2rem', sm: '2.5rem' },
            }}
          >
            <MixedText>{content.title}</MixedText>
          </Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 560 }}>
            {content.description}
          </Typography>
        </Stack>

        <Alert severity="error" variant="outlined">
          {t('errors.unexpectedHint', { defaultValue: 'Xatolik tafsilotlari konsolda saqlanadi.' })}
        </Alert>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <Button size="large" variant="contained" onClick={handleReload}>
            {content.ctaLabel}
          </Button>
          <Button size="large" variant="outlined" onClick={handleGoHome}>
            {t('errors.goHome', { defaultValue: "Bosh sahifaga o'tish" })}
          </Button>
        </Stack>
      </Stack>
    </StandalonePage>
  );
};

const StaleClientRecovery = () => {
  const [showError, setShowError] = useState(false);

  useEffect(() => {
    if (!reloadStaleClient()) setShowError(true);
  }, []);

  return showError ? <ErrorContent /> : null;
};

const AppErrorPage = ({ kind }: AppErrorPageProps) =>
  kind === 'stale-client' ? <StaleClientRecovery /> : <ErrorContent />;

export default AppErrorPage;
