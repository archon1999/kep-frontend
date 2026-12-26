import { useState } from 'react';
import { Box, Link, Stack, Tooltip, Typography } from '@mui/material';
import { contentInsetSx, interactiveContentSx } from 'app/theme/styles/content';
import {
  type Entry,
  type Solution,
  byDay,
  isIndependent,
  taskStatus,
} from 'modules/individual/domain';
import { Count, Terms, useJournalText } from 'modules/individual/ui/shared';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import KepIcon from 'shared/components/base/KepIcon';
import { cssVarRgba } from 'shared/lib/utils';
import { IndependentSession } from './Solutions';

function LessonMode({ entry }: { entry: Entry }) {
  const { t } = useJournalText();
  const [open, setOpen] = useState(false);
  if (!entry.mode) return null;
  const title = [t(entry.mode), entry.place].filter(Boolean).join(' · ');
  return (
    <Tooltip
      arrow
      title={title}
      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      disableTouchListener
    >
      <Box
        component="button"
        type="button"
        aria-label={title}
        onClick={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setOpen(false);
        }}
        sx={{
          p: 0.5,
          m: -0.5,
          border: 0,
          display: 'inline-flex',
          position: 'relative',
          zIndex: 1,
          bgcolor: 'transparent',
          cursor: 'help',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'text.secondary',
          '&:hover,&:focus-visible': { color: 'primary.main' },
        }}
      >
        <IconifyIcon
          icon={entry.mode === 'online' ? 'mdi:video-outline' : 'mdi:map-marker-outline'}
          width={20}
          height={20}
          sx={{ fontSize: 20, width: 20, height: 20 }}
        />
      </Box>
    </Tooltip>
  );
}

export function Meta({ entry }: { entry: Entry }) {
  const { label, date } = useJournalText();
  return (
    <Stack
      direction="row"
      alignItems="center"
      flexWrap="wrap"
      columnGap={{ xs: 1.25, sm: 2.5 }}
      rowGap={1.25}
      sx={{
        typography: 'body2',
        fontSize: { xs: 13, sm: 14 },
        color: 'text.secondary',
        '& > span': { display: 'inline-flex', alignItems: 'center', gap: { xs: 0.5, sm: 0.85 } },
      }}
    >
      <Box component="span" sx={{ color: 'primary.main', fontWeight: 600 }}>
        <KepIcon
          name={
            entry.kind === 'lesson'
              ? 'course'
              : entry.kind === 'assignment'
                ? 'todo'
                : 'competition'
          }
          fontSize={18}
        />
        {label(entry)}
      </Box>
      <span>{date(entry.date)}</span>
      <Stack direction="row" alignItems="center" gap={{ xs: 1.25, sm: 2.5 }}>
        {entry.time && (
          <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.85 }}>
            <KepIcon
              name="challenge-time"
              fontSize={17}
              sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
            />
            {entry.time}
          </Box>
        )}
        {entry.kind === 'lesson' ? (
          <LessonMode entry={entry} />
        ) : (
          entry.place && (
            <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.85 }}>
              <IconifyIcon icon="mdi:map-marker-outline" width={18} />
              {entry.place}
            </Box>
          )
        )}
      </Stack>
    </Stack>
  );
}

function Outcomes({ entry, compact = false }: { entry: Entry; compact?: boolean }) {
  const { t } = useJournalText();
  const solved = entry.solved;
  const solvedLabel = t(entry.kind === 'lesson' ? 'inClass' : 'solved');
  const done = entry.tasks.filter((task) => taskStatus(task) === 'done').length;
  if (!solved && !entry.tasks.length && !entry.reminders.length) return null;
  return (
    <Stack
      direction="row"
      flexWrap="wrap"
      alignItems="center"
      columnGap={{ xs: 1.5, sm: compact ? 2 : 3 }}
      rowGap={1.5}
      sx={{
        mt: compact ? 0 : 2.75,
        display: compact ? { xs: 'none', sm: 'flex' } : 'flex',
        flexShrink: 0,
        typography: 'body2',
        fontSize: { xs: 13, sm: 14 },
        color: 'text.secondary',
        '& > span': { display: 'inline-flex', alignItems: 'center', gap: 0.75 },
      }}
    >
      {!!solved && (
        <Box component="span" title={solvedLabel} sx={{ color: 'success.main' }}>
          <KepIcon name="check" fontSize={17} />
          {compact ? (
            <span aria-label={solvedLabel + ' ' + solved}>{solved}</span>
          ) : (
            <span>
              {solvedLabel}
              <Count value={solved} />
            </span>
          )}
        </Box>
      )}
      {!!entry.tasks.length && (
        <span title={t('homework')}>
          <KepIcon name="todo" fontSize={17} />
          {compact ? (
            <span aria-label={t('exerciseProgress', { done, all: entry.tasks.length })}>
              {done}/{entry.tasks.length}
            </span>
          ) : (
            <span>
              {t('homework')}
              <Count value={done + '/' + entry.tasks.length} />
            </span>
          )}
        </span>
      )}
      {!compact && !!entry.reminders.length && (
        <span>
          <IconifyIcon icon="mdi:history" width={16} />
          {t('reminded')}
        </span>
      )}
    </Stack>
  );
}

export function Timeline({
  entries,
  solutions,
  onSelect,
  newest,
  latestLesson,
}: {
  entries: Entry[];
  solutions: Solution[];
  onSelect: (e: Entry) => void;
  newest: boolean;
  latestLesson?: Entry;
}) {
  const { t } = useJournalText();
  const independent = byDay(solutions.filter(isIndependent));
  const ordered = [
    ...entries
      .filter((e) => e.kind !== 'competition')
      .map((entry) => ({ stamp: entry.date + (entry.time.slice(0, 5) || '00:00'), entry })),
    ...independent.map(([day, list]) => ({ stamp: day + list[0].time, list })),
  ].sort((a, b) => (newest ? -1 : 1) * a.stamp.localeCompare(b.stamp));
  return (
    <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none' }}>
      {ordered.map((item) => {
        if ('list' in item)
          return (
            <li key={'self' + item.stamp}>
              <IndependentSession solutions={item.list} />
            </li>
          );
        const { entry } = item;
        const latest = entry === latestLesson;
        return (
          <Box
            component="li"
            key={entry.date + entry.title}
            aria-current={latest ? 'step' : undefined}
            sx={{
              ...contentInsetSx,
              ...interactiveContentSx,
              py: latest ? { xs: 3, md: 4 } : { xs: 2.5, md: 2.75 },
              ...(latest && {
                bgcolor: (theme) => cssVarRgba(theme.vars.palette.primary.mainChannel, 0.045),
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  insetBlock: 0,
                  left: 0,
                  width: 3,
                  bgcolor: 'primary.main',
                },
              }),
              position: 'relative',
              borderBottom: 1,
              borderColor: 'divider',
            }}
          >
            <Stack
              direction={{ xs: 'column-reverse', sm: 'row' }}
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              justifyContent="space-between"
              gap={1.5}
            >
              <Meta entry={entry} />
              {latest ? (
                <Typography
                  component="span"
                  variant="label"
                  color="primary.main"
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.75,
                    whiteSpace: 'nowrap',
                  }}
                >
                  <IconifyIcon icon="mdi:bookmark" width={16} />
                  {t('latestLesson')}
                </Typography>
              ) : (
                <Outcomes entry={entry} compact />
              )}
            </Stack>
            <Typography
              component="h2"
              variant={latest ? 'h5' : 'h6'}
              sx={{
                mt: latest ? 2 : 1.25,
                mb: latest ? 1.5 : 0,
                lineHeight: 1.35,
                fontSize: latest ? { xs: 20, md: 24 } : { xs: 16, md: 18 },
              }}
            >
              <Link
                component="button"
                type="button"
                onClick={() => onSelect(entry)}
                underline="none"
                color="inherit"
                variant="inherit"
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1.5,
                  width: 1,
                  textAlign: 'left',
                  '&::after': { content: '""', position: 'absolute', inset: 0 },
                  '&:hover': { color: 'primary.main' },
                }}
              >
                {entry.title}
                <IconifyIcon
                  icon="mdi:chevron-right"
                  width={21}
                  sx={{ flexShrink: 0, color: 'text.secondary' }}
                />
              </Link>
            </Typography>
            {latest && (
              <>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ lineHeight: 1.75, maxWidth: '78ch' }}
                >
                  {entry.summary}
                </Typography>
                <Terms terms={entry.terms} limit={6} onMore={() => onSelect(entry)} />
                <Outcomes entry={entry} />
              </>
            )}
          </Box>
        );
      })}
    </Box>
  );
}
