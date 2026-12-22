import { Link as RouterLink } from 'react-router';
import { Box, Button, Skeleton } from '@mui/material';
import { resources } from 'app/routes/resources';
import { useFinalAwards } from 'modules/contests/application/finalAwards';
import { useCompetitionEvent } from 'modules/contests/application/hooks/useCompetitionEvent';
import {
  EventNavigation,
  EventPageFrame,
} from 'modules/contests/ui/shared/components/competition-events/EventPageFrame';
import { EventRules } from 'modules/contests/ui/shared/components/competition-events/EventRules';
import { EventSchedule } from 'modules/contests/ui/shared/components/competition-events/EventSchedule';
import { EventSection } from 'modules/contests/ui/shared/components/competition-events/EventSection';
import { RevoEditorials } from 'modules/contests/ui/shared/components/competition-events/RevoEditorials';
import { RevoNominations } from 'modules/contests/ui/shared/components/competition-events/RevoNominations';
import { RevoPodium } from 'modules/contests/ui/shared/components/competition-events/RevoPodium';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import { Revo2026Hero } from './components/Revo2026Hero';

const RevoCup2026Page = () => {
  const model = useCompetitionEvent('revo2026');
  const { data, isLoading } = useFinalAwards();
  const results = data?.public ? data : null;
  const sections = [
    'editorials',
    'results',
    ...(results ? ['nominations'] : []),
    'schedule',
    'rules',
  ];
  return (
    <EventPageFrame model={model}>
      <Revo2026Hero model={model} />
      <Box className="event-rule-strip" aria-hidden="true" />
      <EventNavigation model={model} sections={sections} />
      <EventSection id="editorials" title={model.sectionTitle('editorials')}>
        <RevoEditorials />
      </EventSection>
      <EventSection id="results" title={model.sectionTitle('results')}>
        {isLoading && <Skeleton variant="rectangular" height={200} />}
        {results && <RevoPodium places={results.places} />}
        <Box>
          <Button
            component={RouterLink}
            to={resources.RevoFinalWinners}
            variant="outlined"
            endIcon={<IconifyIcon icon="mdi:arrow-top-right" />}
          >
            {model.copy('allWinners')}
          </Button>
        </Box>
      </EventSection>
      {results && (
        <EventSection id="nominations" title={model.sectionTitle('nominations')}>
          <RevoNominations entries={results.nominations} />
        </EventSection>
      )}
      <EventSchedule model={model} />
      <EventRules model={model} />
    </EventPageFrame>
  );
};

export default RevoCup2026Page;
