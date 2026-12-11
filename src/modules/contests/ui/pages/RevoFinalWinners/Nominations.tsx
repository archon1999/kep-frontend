import { useTranslation } from 'react-i18next';
import { Box, Stack, Typography } from '@mui/material';
import type { FinalNomination } from 'modules/contests/domain/entities/final-awards';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import { type EditAward, EditButton } from './PrizePlaces';

const icons: Record<string, string> = {
  female: 'mdi:star-outline',
  youngest: 'mdi:sprout',
  veteran: 'mdi:shield-star-outline',
  solution: 'mdi:code-braces',
  lastMinute: 'mdi:timer-outline',
  persistent: 'mdi:flag-checkered',
};
export default function Nominations({
  entries,
  edit,
}: {
  entries: FinalNomination[];
  edit: EditAward;
}) {
  const { t } = useTranslation();
  const root = 'competitionEvents.events.revo2026.nominations.';
  const firsts = entries.filter((i) => i.key.startsWith('firstBlood:'));
  function editor(item: FinalNomination, title: string) {
    return item.choices && (item.choices.length > 0 || item.selection) ? (
      <EditButton
        title={t('contests.awards.choose') + ' · ' + title}
        click={() => edit(item, title)}
      />
    ) : null;
  }
  const text = (item: FinalNomination) =>
    item.winner?.name ??
    t(item.state === 'review' ? 'contests.awards.juryPending' : 'contests.awards.pending');
  return (
    <Box component="section">
      <Typography variant="h4" component="h2" sx={{ mb: 2 }}>
        {t('competitionEvents.sections.nominations')}
      </Typography>
      <Box
        sx={{
          border: 1,
          borderColor: 'divider',
          bgcolor: 'background.paper',
          p: { xs: 2, md: 2.5 },
          mb: 1.5,
        }}
      >
        <Typography variant="h6">{t(root + 'firstBlood.title')}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35, mb: 2 }}>
          {t(root + 'firstBlood.body')}
        </Typography>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,185px),1fr))',
            gap: 1,
          }}
        >
          {firsts.map((item) => {
            const symbol = item.key.split(':')[1];
            return (
              <Stack
                key={item.key}
                direction="row"
                alignItems="center"
                spacing={1}
                sx={{ p: 1, border: 1, borderColor: 'divider', minHeight: 42 }}
              >
                <Typography fontWeight={700} color="primary.main" sx={{ minWidth: 24 }}>
                  {symbol}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ flex: 1, overflowWrap: 'anywhere' }}
                  color={item.winner ? 'text.primary' : 'text.secondary'}
                >
                  {text(item)}
                </Typography>
                {editor(item, 'First Blood · ' + symbol)}
              </Stack>
            );
          })}
        </Box>
      </Box>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(3,1fr)' },
          gap: 1.5,
        }}
      >
        {entries
          .filter((i) => !i.key.startsWith('firstBlood:'))
          .map((item) => {
            const title = t(root + item.key + '.title');
            return (
              <Stack
                component="article"
                key={item.key}
                spacing={1}
                sx={{ p: 2, bgcolor: 'background.paper', border: 1, borderColor: 'divider' }}
              >
                <Stack direction="row" alignItems="center" spacing={1}>
                  <IconifyIcon icon={icons[item.key]} color="primary.main" fontSize={20} />
                  <Typography variant="subtitle1" fontWeight={700} sx={{ flex: 1 }}>
                    {title}
                  </Typography>
                  {editor(item, title)}
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ flex: 1 }}>
                  {t(root + item.key + '.body')}
                </Typography>
                <Typography
                  variant="subtitle2"
                  sx={{
                    pt: 1,
                    color: item.winner ? 'text.primary' : 'text.secondary',
                    overflowWrap: 'anywhere',
                  }}
                >
                  {text(item)}
                </Typography>
              </Stack>
            );
          })}
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        {t('competitionEvents.events.revo2026.nominationRules')}
      </Typography>
    </Box>
  );
}
