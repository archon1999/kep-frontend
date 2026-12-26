import { useState } from 'react';
import { Box, Link, Stack, Tab, Tabs, Typography } from '@mui/material';
import { getResourceById, getResourceByParams, resources } from 'app/routes/resources';
import { contentInsetSx, interactiveContentSx } from 'app/theme/styles/content';
import { type Solution, byDay, isIndependent, solutionGroups } from 'modules/individual/domain';
import { Count, useJournalText } from 'modules/individual/ui/shared';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import KepIcon from 'shared/components/base/KepIcon';
import SearchTextField from 'shared/components/common/SearchTextField';

const filters = ['all', 'inClass', 'independent', 'assignedSet', 'inContest'] as const;
type Filter = (typeof filters)[number];

export function SolutionRows({
  solutions,
  compact = false,
}: {
  solutions: Solution[];
  compact?: boolean;
}) {
  const { t } = useJournalText();
  return (
    <Box component="ul" sx={{ p: 0, m: 0, listStyle: 'none' }}>
      {solutions.map((s) => {
        const url =
          s.contestId && s.symbol
            ? getResourceByParams(resources.ContestProblem, { id: s.contestId, symbol: s.symbol })
            : getResourceById(resources.Problem, s.id);
        const context = [
          !compact && s.lesson ? t('lesson', { number: s.lesson }) : '',
          s.contestId ? t('competition') + ' · ' + s.symbol : '',
          s.homework ? t('assignedSet') : '',
          !compact && isIndependent(s) ? t('independent') : '',
        ]
          .filter(Boolean)
          .join(' · ');
        return (
          <Box
            component="li"
            key={s.id}
            sx={{ borderBottom: 1, borderColor: 'divider', '&:last-child': { borderBottom: 0 } }}
          >
            <Link
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              underline="hover"
              color="inherit"
              sx={{
                ...interactiveContentSx,
                display: 'grid',
                alignItems: 'center',
                columnGap: { xs: 1.5, sm: 2 },
                rowGap: 0.25,
                gridTemplateColumns: 'minmax(47px,auto) minmax(0,1fr) auto',
                py: 1.5,
                px: compact ? 0 : 'var(--kep-content-inset)',
              }}
            >
              <Typography
                component="span"
                variant="pixel"
                color="primary.main"
                sx={{ fontSize: 15, alignSelf: 'start', pt: 0.25 }}
              >
                #{s.id}
              </Typography>
              <Box component="span" sx={{ minWidth: 0 }}>
                <Typography
                  component="span"
                  display="block"
                  variant="body2"
                  fontWeight={500}
                  sx={{ overflowWrap: 'anywhere' }}
                >
                  {s.title}
                </Typography>
                {context && (
                  <Typography
                    component="span"
                    display="block"
                    variant="caption"
                    color="text.secondary"
                    sx={{ mt: 0.25 }}
                  >
                    {context}
                  </Typography>
                )}
              </Box>
              <Stack
                component="span"
                direction="row"
                alignItems="center"
                gap={0.75}
                sx={{ alignSelf: 'start' }}
              >
                <Typography
                  component="time"
                  dateTime={s.date + 'T' + s.time + '+05:00'}
                  variant="body2"
                  color="text.secondary"
                  sx={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {s.time}
                </Typography>
                <KepIcon name="check" fontSize={16} color="success.main" />
              </Stack>
            </Link>
          </Box>
        );
      })}
    </Box>
  );
}

export function Solutions({ solutions }: { solutions: Solution[] }) {
  const { t, date } = useJournalText();
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const groups = solutionGroups(solutions, query);
  const visible = groups[filter];
  return (
    <>
      <Box sx={{ ...contentInsetSx, pb: { xs: 1.5, md: 1.5 } }}>
        <SearchTextField
          fullWidth
          placeholder={t('searchSolutions')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onClear={() => setQuery('')}
        />
      </Box>
      <Box sx={{ px: 'var(--kep-content-inset)', borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          aria-label={t('solutions')}
          value={filter}
          onChange={(_, v: Filter) => setFilter(v)}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
        >
          {filters.map((k) => (
            <Tab
              key={k}
              value={k}
              aria-label={t(k) + ' ' + groups[k].length}
              label={
                <span>
                  {t(k)}
                  <Count value={groups[k].length} />
                </span>
              }
            />
          ))}
        </Tabs>
      </Box>
      {!visible.length && (
        <Typography role="status" sx={contentInsetSx}>
          {t('emptySolutions')}
        </Typography>
      )}
      {byDay(visible).map(([day, solves]) => (
        <Box component="section" key={day} sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Typography
            component="h2"
            variant="body2"
            fontWeight={600}
            sx={{
              px: 'var(--kep-content-inset)',
              py: 1.75,
              bgcolor: 'background.level1',
              borderBottom: 1,
              borderColor: 'divider',
            }}
          >
            {date(day, true)}
            <Count value={solves.length} />
          </Typography>
          <SolutionRows solutions={solves} />
        </Box>
      ))}
    </>
  );
}

export function IndependentSession({ solutions }: { solutions: Solution[] }) {
  const { t, date } = useJournalText();
  return (
    <Box
      component="details"
      sx={{
        borderBottom: 1,
        borderColor: 'divider',
        '&[open] .expand': { transform: 'rotate(180deg)' },
      }}
    >
      <Box
        component="summary"
        sx={{
          ...contentInsetSx,
          ...interactiveContentSx,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          '&::-webkit-details-marker': { display: 'none' },
        }}
      >
        <KepIcon name="problem" fontSize={21} color="primary.main" />
        <Box sx={{ flex: 1 }}>
          <Typography variant="body2" color="text.secondary">
            {date(solutions[0].date)} · {solutions[0].time}
            {solutions.length > 1 && '–' + solutions[solutions.length - 1].time}
          </Typography>
          <Typography variant="body1" fontWeight={600} sx={{ mt: 0.75 }}>
            {t('selfStudy')}
            <Count value={solutions.length} />
          </Typography>
        </Box>
        <Box className="expand" sx={{ display: 'inline-flex', color: 'text.secondary' }}>
          <IconifyIcon icon="mdi:chevron-down" width={20} />
        </Box>
      </Box>
      <Box sx={{ px: 'var(--kep-content-inset)', pb: 1.5 }}>
        <SolutionRows solutions={solutions} compact />
      </Box>
    </Box>
  );
}
