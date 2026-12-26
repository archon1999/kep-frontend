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
      columnGap={{ xs: 1.75, sm: 2.5 }}
      rowGap={1.25}
      sx={{
        typography: 'body2',
        color: 'text.secondary',
        '& > span': { display: 'inline-flex', alignItems: 'center', gap: 0.85 },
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
      {entry.time && (
        <span>
          <KepIcon name="challenge-time" fontSize={17} />
          {entry.time}
        </span>
      )}
      {entry.kind === 'lesson' ? (
        <LessonMode entry={entry} />
      ) : (
        entry.place && (
          <span>
            <IconifyIcon icon="mdi:map-marker-outline" width={18} />
            {entry.place}
          </span>
        )
      )}
    </Stack>
  );
}

function Outcomes({ entry }: { entry: Entry }) {
  const { t } = useJournalText();
  const solved = entry.result?.solved ?? entry.solved;
  const done = entry.tasks.filter((task) => taskStatus(task) === 'done').length;
  if (!solved && !entry.tasks.length && !entry.reminders.length) return null;
  return (
    <Stack
      direction="row"
      flexWrap="wrap"
      alignItems="center"
      columnGap={3}
      rowGap={1.5}
      sx={{
        mt: 2.75,
        typography: 'body2',
        color: 'text.secondary',
        '& > span': { display: 'inline-flex', alignItems: 'center', gap: 0.75 },
      }}
    >
      {!!solved && (
        <Box component="span" sx={{ color: 'success.main' }}>
          <KepIcon name="check" fontSize={17} />
          <span>
            {t(entry.kind === 'lesson' ? 'inClass' : 'solved')}
            <Count value={solved} />
          </span>
          {entry.result?.rank && ' · ' + t('rank', { n: entry.result.rank })}
        </Box>
      )}
      {!!entry.tasks.length && (
        <span>
          <KepIcon name="todo" fontSize={17} />
          <span>
            {t('homework')}
            <Count value={done + '/' + entry.tasks.length} />
          </span>
        </span>
      )}
      {!!entry.reminders.length && (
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
}: {
  entries: Entry[];
  solutions: Solution[];
  onSelect: (e: Entry) => void;
  newest: boolean;
}) {
  const independent = byDay(solutions.filter(isIndependent));
  const ordered = [
    ...entries.map((entry) => ({ stamp: entry.date + (entry.time.slice(0, 5) || '00:00'), entry })),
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
        return (
          <Box
            component="li"
            key={entry.date + entry.title}
            sx={{
              ...contentInsetSx,
              ...interactiveContentSx,
              py: { xs: 3.25, md: 4.25 },
              position: 'relative',
              borderBottom: 1,
              borderColor: 'divider',
            }}
          >
            <Meta entry={entry} />
            <Typography
              component="h2"
              variant="h5"
              sx={{ mt: 2, mb: 1.5, lineHeight: 1.35, fontSize: { xs: 20, md: 23 } }}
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
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ lineHeight: 1.75, maxWidth: '78ch' }}
            >
              {entry.summary}
            </Typography>
            <Terms terms={entry.terms} limit={6} onMore={() => onSelect(entry)} />
            <Outcomes entry={entry} />
          </Box>
        );
      })}
    </Box>
  );
}
