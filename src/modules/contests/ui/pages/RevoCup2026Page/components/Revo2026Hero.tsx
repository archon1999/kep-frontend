import { Link as RouterLink } from 'react-router';
import { Box, Button, Stack, Typography } from '@mui/material';
import { getResourceById, resources } from 'app/routes/resources';
import type { CompetitionEventModel } from 'modules/contests/application/hooks/useCompetitionEvent';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import MixedText from 'shared/components/common/MixedText';
import { PageHeroSurface } from 'shared/components/sections/common/PageHeader';

export const Revo2026Hero = ({ model }: { model: CompetitionEventModel }) => {
  const { event, common, copy, formatters } = model;
  const finalId = event.stages.find((stage) => stage.key === 'final')?.contestId;
  const totalProblems = event.stages.reduce((sum, stage) => sum + stage.problems, 0);
  return (
    <Box
      component={PageHeroSurface}
      className="event-hero event-revo26-hero"
      aria-labelledby="event-title"
    >
      <Typography className="event-kicker">{copy('context')}</Typography>
      <Box className="event-hero-grid" sx={{ mt: 3 }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography
            component="h1"
            id="event-title"
            aria-label={copy('title')}
            className="event-display"
          >
            <MixedText>REVO CUP</MixedText>
            <Typography component="span" variant="pixel" className="event-year">
              2026
            </Typography>
          </Typography>
          <Typography className="event-summary" color="text.secondary" sx={{ mt: 3 }}>
            {copy('summary')}
          </Typography>
          <Stack direction="row" gap={1.5} className="event-actions" sx={{ mt: 3 }} flexWrap="wrap">
            <Button
              component={RouterLink}
              to={resources.RevoFinalWinners}
              variant="contained"
              startIcon={<IconifyIcon icon="mdi:trophy-outline" />}
            >
              {copy('openWinners')}
            </Button>
            <Button
              component="a"
              href="#editorials"
              variant="outlined"
              startIcon={<IconifyIcon icon="mdi:download-outline" />}
            >
              {copy('sections.editorials')}
            </Button>
            {finalId && (
              <Button
                component={RouterLink}
                to={getResourceById(resources.ContestStandings, finalId)}
                variant="text"
                endIcon={<IconifyIcon icon="mdi:arrow-top-right" />}
              >
                {copy('openFinal')}
              </Button>
            )}
          </Stack>
        </Box>
        <Box className="event-revo26-signal">
          <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2}>
            <Typography className="event-kicker">{copy('fundLabel')}</Typography>
            <IconifyIcon icon="mdi:trophy-outline" sx={{ fontSize: 30, color: 'secondary.main' }} />
          </Stack>
          <Typography
            component="strong"
            variant="metric"
            className="event-fund-value"
            sx={{ display: 'block', lineHeight: 1, mt: 2 }}
          >
            {formatters.number.format(event.fund)}
          </Typography>
          <Typography component="p" variant="h6" sx={{ mt: 1 }}>
            {common('currency')}
          </Typography>
          <Box
            sx={{
              borderTop: 1,
              borderColor: 'divider',
              mt: 3,
              pt: 2.5,
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 1.5,
            }}
          >
            {[
              { label: copy('finalistsLabel'), count: event.finalists },
              { label: copy('problemsLabel'), count: totalProblems },
            ].map(({ label, count }) => (
              <Stack key={label} spacing={0.75}>
                <Typography variant="metric" sx={{ fontSize: { xs: 28, md: 34 }, lineHeight: 1 }}>
                  {count}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {label}
                </Typography>
              </Stack>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
