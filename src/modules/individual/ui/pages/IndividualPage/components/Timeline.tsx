import { useState } from 'react';
import { Box, InputAdornment, Link, Stack, TextField, Typography } from '@mui/material';
import { contentGridSx, contentInsetSx, interactiveContentSx } from 'app/theme/styles/content';
import { type Entry, type Term, taskStatus } from 'modules/individual/domain';
import { Terms, useJournalText } from 'modules/individual/ui/shared';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import KepIcon from 'shared/components/base/KepIcon';

export function Meta({ entry }: { entry: Entry }) {
  const { t, label, date } = useJournalText();
  const solved = entry.result?.solved ?? entry.solved;
  const progress = entry.tasks.length
    ? entry.tasks.filter((task) => taskStatus(task) === 'done').length + '/' + entry.tasks.length
    : '';
  return (
    <Stack
      direction="row"
      alignItems="center"
      flexWrap="wrap"
      columnGap={2}
      rowGap={0.5}
      sx={{
        typography: 'body2',
        color: 'text.secondary',
        '& > span': { display: 'inline-flex', alignItems: 'center', gap: 0.75 },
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
          <KepIcon name="challenge-time" fontSize={16} />
          {entry.time}
        </span>
      )}
      {entry.place && (
        <span>
          <IconifyIcon
            icon={entry.place === 'Google Meet' ? 'mdi:video-outline' : 'mdi:map-marker-outline'}
            width={17}
          />
          {entry.place}
        </span>
      )}
      {!!solved && (
        <Box component="span" sx={{ color: 'success.main' }}>
          <KepIcon name="check" fontSize={16} />
          {t('solves', { n: solved })}
          {entry.result?.rank && ' · ' + t('rank', { n: entry.result.rank })}
        </Box>
      )}
      {progress && (
        <span>
          <KepIcon name="todo" fontSize={17} />
          {t('homework')} · {progress}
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
  onSelect,
  newest,
}: {
  entries: Entry[];
  onSelect: (e: Entry) => void;
  newest: boolean;
}) {
  const ordered = newest ? [...entries].reverse() : entries;
  return (
    <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none' }}>
      {ordered.map((entry) => (
        <Box
          component="li"
          key={entry.date + entry.title}
          sx={{
            ...contentInsetSx,
            ...interactiveContentSx,
            position: 'relative',
            borderBottom: 1,
            borderColor: 'divider',
          }}
        >
          <Meta entry={entry} />
          <Typography
            component="h2"
            variant="h5"
            sx={{ mt: 1.25, mb: 0.75, lineHeight: 1.3, fontSize: { xs: 19, md: 22 } }}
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
                gap: 1,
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
            sx={{ lineHeight: 1.65, maxWidth: '78ch' }}
          >
            {entry.summary}
          </Typography>
          <Terms terms={entry.terms} limit={6} onMore={() => onSelect(entry)} />
        </Box>
      ))}
    </Box>
  );
}

export function Glossary({ terms }: { terms: Term[] }) {
  const { t } = useJournalText();
  const [query, setQuery] = useState('');
  const matches = terms
    .filter((term) =>
      (term.name + ' ' + term.meaning)
        .toLocaleLowerCase()
        .includes(query.trim().toLocaleLowerCase()),
    )
    .sort((a, b) => a.name.localeCompare(b.name));
  return (
    <>
      <Box sx={{ ...contentInsetSx, borderBottom: 1, borderColor: 'divider' }}>
        <TextField
          fullWidth
          value={query}
          size="small"
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('search')}
          slotProps={{
            htmlInput: { 'aria-label': t('search') },
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <KepIcon name="search" fontSize={20} />
                </InputAdornment>
              ),
              endAdornment: <InputAdornment position="end">{matches.length}</InputAdornment>,
            },
          }}
        />
      </Box>
      {!matches.length && (
        <Typography sx={contentInsetSx} role="status">
          {t('empty')}
        </Typography>
      )}
      <Box
        component="dl"
        sx={{
          ...contentGridSx,
          m: 0,
          gridTemplateColumns: { xs: 'minmax(0,1fr)', sm: 'repeat(2,minmax(0,1fr))' },
        }}
      >
        {matches.map((term) => (
          <Box key={term.name} sx={contentInsetSx}>
            <Typography component="dt" fontWeight={600} color="primary.main" sx={{ mb: 0.75 }}>
              {term.name}
            </Typography>
            <Typography
              component="dd"
              variant="body2"
              color="text.secondary"
              sx={{ m: 0, lineHeight: 1.6 }}
            >
              {term.meaning}
            </Typography>
          </Box>
        ))}
      </Box>
    </>
  );
}
