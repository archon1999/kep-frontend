import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router';
import { IconButton, Stack } from '@mui/material';
import { resources } from 'app/routes/resources';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import BackToListButton from 'shared/components/sections/common/BackToListButton';
import PageHeader from 'shared/components/sections/common/PageHeader';

const GameHeader = ({ title, children }: { title: string; children?: ReactNode }) => {
  const { t } = useTranslation();

  return (
    <PageHeader
      title={title}
      variant="detail"
      sx={{
        '&&.kep-page-detail': {
          flexWrap: 'nowrap',
          gap: 1,
          py: { xs: 1.75, md: 2.5 },
          '& h1': { fontSize: { xs: 22, sm: 28, md: 34 }, lineHeight: 1.15 },
          '& .kep-page-header-actions': { width: 'auto', flexShrink: 0 },
        },
      }}
      actionComponent={
        <Stack direction="row" alignItems="center" gap={1}>
          <Stack sx={{ display: { xs: 'none', sm: 'flex' } }}>
            <BackToListButton to={resources.Games} />
          </Stack>
          <IconButton
            component={RouterLink}
            to={resources.Games}
            aria-label={t('games.back')}
            sx={{ display: { sm: 'none' }, color: 'primary.main', width: 42, height: 42 }}
          >
            <IconifyIcon icon="mdi:arrow-left" width={22} />
          </IconButton>
          {children}
        </Stack>
      }
    />
  );
};

export default GameHeader;
