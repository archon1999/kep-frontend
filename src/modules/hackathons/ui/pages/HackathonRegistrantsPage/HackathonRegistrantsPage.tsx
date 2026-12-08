import { useTranslation } from 'react-i18next';
import { Box, Typography } from '@mui/material';
import { useHackathonRegistrantsPage } from 'modules/hackathons/application/hooks/useHackathonRegistrantsPage';
import { HackathonAsyncState, HackathonDetailLayout } from 'modules/hackathons/ui/shared';
import DebouncedTextField from 'shared/components/common/DebouncedTextField';
import SectionHeader from 'shared/components/sections/common/SectionHeader';
import HackathonRegistrantsTable from './components/HackathonRegistrantsTable';

const HackathonRegistrantsPage = () => {
  const {
    hackathon,
    isHackathonLoading,
    hackathonError,
    registrants,
    isLoading,
    error,
    filteredRegistrants,
    search,
    setSearch,
  } = useHackathonRegistrantsPage();

  const { t } = useTranslation();

  return (
    <HackathonDetailLayout
      hackathon={hackathon}
      isLoading={isHackathonLoading}
      error={hackathonError}
    >
      <Box component="section">
        <SectionHeader
          title={t('hackathons.registrants')}
          description={t('hackathons.registrantsLead')}
          action={
            <Typography variant="caption" color="text.secondary">
              {t('hackathons.participantsCount', { count: registrants?.length ?? 0 })}
            </Typography>
          }
        />
        <Box sx={{ px: { xs: 2.5, md: 4 }, py: 2, borderBottom: 1, borderColor: 'divider' }}>
          <DebouncedTextField
            value={search}
            onValueChange={setSearch}
            placeholder={t('hackathons.registrantsSearchPlaceholder')}
            size="small"
            sx={{ width: { xs: 1, sm: 280 } }}
          />
        </Box>
        {isLoading || error || !filteredRegistrants.length ? (
          <HackathonAsyncState
            isLoading={isLoading}
            error={error}
            isEmpty={!filteredRegistrants.length}
            emptyTitle={
              search.trim() ? t('hackathons.noMatchingRegistrants') : t('hackathons.noRegistrants')
            }
            emptyMessage={search.trim() ? t('hackathons.noMatchingRegistrantsHint') : undefined}
          />
        ) : (
          <HackathonRegistrantsTable registrants={filteredRegistrants} />
        )}
      </Box>
    </HackathonDetailLayout>
  );
};

export default HackathonRegistrantsPage;
