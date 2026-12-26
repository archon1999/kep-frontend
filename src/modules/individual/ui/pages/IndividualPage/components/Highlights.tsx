import { useState } from 'react';
import { Box, Button, Link, Stack, Typography } from '@mui/material';
import { resources } from 'app/routes/resources';
import { contentInsetSx, interactiveContentSx } from 'app/theme/styles/content';
import type { Entry, Reading, Task } from 'modules/individual/domain';
import { taskStatus } from 'modules/individual/domain';
import { Count, useJournalText } from 'modules/individual/ui/shared';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import KepIcon from 'shared/components/base/KepIcon';
import PatternArtwork from 'shared/components/common/PatternArtwork';
import { TaskList } from './Homework';

export function Project({ project }: { project: Reading }) {
  const { t } = useJournalText();
  return (
    <Link
      href={project.url}
      target="_blank"
      rel="noopener noreferrer"
      color="inherit"
      underline="none"
      sx={{
        ...interactiveContentSx,
        display: 'flex',
        alignItems: 'center',
        px: 2.5,
        py: { xs: 1.75, md: 2.25 },
        gap: 1.5,
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <KepIcon name="shop" fontSize={24} color="primary.main" />
      <Box component="span" sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          component="span"
          variant="label"
          color="text.secondary"
          display="block"
          sx={{ mb: 0.4 }}
        >
          {t('projectLabel')}
        </Typography>
        <Typography component="span" variant="h6" sx={{ overflowWrap: 'anywhere' }}>
          {project.title}
        </Typography>
      </Box>
      <IconifyIcon icon="mdi:arrow-top-right" width={20} sx={{ color: 'primary.main' }} />
    </Link>
  );
}

export function CurrentTasks({
  tasks,
  onTasks,
  onDetails,
}: {
  tasks: Task[];
  onTasks: () => void;
  onDetails: (t: Task) => void;
}) {
  const { t } = useJournalText();
  const [expanded, setExpanded] = useState(false);
  const pending = tasks.filter((task) => taskStatus(task) === 'unknown');
  const tracked = tasks.filter((task) => taskStatus(task) !== 'unknown');
  const done = tasks.filter((task) => taskStatus(task) === 'done').length;
  return (
    <Box
      component="section"
      aria-labelledby="individual-current"
      sx={{ borderBottom: 1, borderColor: 'divider' }}
    >
      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          px: 2.5,
          py: 2.5,
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <PatternArtwork
          kind="daily-tasks"
          sx={{
            position: 'absolute',
            width: 120,
            right: 8,
            bottom: 0,
            opacity: 0.85,
            pointerEvents: 'none',
            '& .kep-pattern-signal': { animation: 'none', opacity: 1 },
          }}
        />
        <Typography
          component="h2"
          id="individual-current"
          variant="h5"
          sx={{ fontSize: 24, lineHeight: 1.25, position: 'relative' }}
        >
          {t('current')}
          <Count value={tasks.length} />
        </Typography>
      </Box>
      {tasks.length ? (
        <>
          {!!tracked.length && (
            <Box sx={{ px: 2.5 }}>
              <TaskList tasks={tracked} onDetails={onDetails} compact />
            </Box>
          )}
          {!!pending.length && (
            <Box sx={{ px: 2.5, borderTop: tracked.length ? 1 : 0, borderColor: 'divider' }}>
              <Typography
                variant="label"
                component="h3"
                color="text.secondary"
                sx={{ pt: 2, display: { xs: tracked.length ? 'none' : 'block', md: 'block' } }}
              >
                {t('unknown')}
                <Count value={pending.length} />
              </Typography>
              {!!tracked.length && (
                <Button
                  size="small"
                  color="neutral"
                  aria-expanded={expanded}
                  aria-controls="unconfirmed-tasks"
                  onClick={() => setExpanded(!expanded)}
                  sx={{
                    display: { xs: 'flex', md: 'none' },
                    py: 1.5,
                    px: 0,
                    width: 1,
                    justifyContent: 'space-between',
                  }}
                  endIcon={<IconifyIcon icon={expanded ? 'mdi:chevron-up' : 'mdi:chevron-down'} />}
                >
                  {t('unknown')}
                  <Count value={pending.length} />
                </Button>
              )}
              <Box
                id="unconfirmed-tasks"
                sx={{
                  display: { xs: expanded || !tracked.length ? 'block' : 'none', md: 'block' },
                }}
              >
                <TaskList tasks={pending} onDetails={onDetails} compact />
              </Box>
            </Box>
          )}
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            gap={1.5}
            sx={{
              px: 2.5,
              py: 2,
              borderTop: 1,
              borderColor: 'divider',
              bgcolor: 'background.level1',
            }}
          >
            <Link
              component="button"
              type="button"
              onClick={onTasks}
              underline="hover"
              color="inherit"
              variant="body2"
              sx={{ fontWeight: 600, display: 'inline-flex', gap: 1, alignItems: 'center' }}
            >
              <KepIcon name="todo" color="primary.main" fontSize={19} />
              {t('review')}
              <IconifyIcon
                icon="material-symbols:arrow-forward-rounded"
                sx={{ color: 'primary.main' }}
              />
            </Link>
            <Typography
              variant="pixel"
              aria-label={t('exerciseProgress', { done, all: tasks.length })}
              sx={{ fontSize: 19, whiteSpace: 'nowrap' }}
            >
              {done} / {tasks.length}
            </Typography>
          </Stack>
        </>
      ) : (
        <Typography variant="body2" sx={contentInsetSx}>
          {t('noActive')}
        </Typography>
      )}
    </Box>
  );
}

export function Achievement({
  entries,
  onSelect,
}: {
  entries: Entry[];
  onSelect: (e: Entry) => void;
}) {
  const { t } = useJournalText();
  const final = entries.find((e) => e.result?.youngest);
  if (!final) return null;
  return (
    <Box component="section" sx={{ borderBottom: 1, borderColor: 'divider' }}>
      <Stack
        direction="row"
        alignItems="center"
        gap={1.25}
        sx={{ p: 2.5, borderBottom: 1, borderColor: 'divider' }}
      >
        <KepIcon name="competition" fontSize={22} color="primary.main" />
        <Typography component="h2" variant="h6">
          {t('competitionName')}
        </Typography>
      </Stack>
      {entries.map(
        (e) =>
          e.result && (
            <Link
              key={e.date}
              component="button"
              type="button"
              color="inherit"
              underline="none"
              onClick={() => onSelect(e)}
              sx={{
                ...interactiveContentSx,
                width: 1,
                display: 'flex',
                px: 2.5,
                py: 1.75,
                alignItems: 'center',
                gap: 1.25,
                borderBottom: 1,
                borderColor: 'divider',
              }}
            >
              <Typography component="span" variant="body2" sx={{ mr: 'auto' }}>
                {t(e === final ? 'final' : 'qualifier')}
              </Typography>
              <Typography component="span" variant="body2" fontWeight={600}>
                {t('solves', { n: e.result.solved })}
              </Typography>
              {e.result.rank && (
                <Typography component="span" variant="caption" color="text.secondary">
                  #{e.result.rank}
                </Typography>
              )}
              <IconifyIcon icon="mdi:chevron-right" />
            </Link>
          ),
      )}
      <Link
        href={resources.RevoFinalWinners}
        underline="hover"
        target="_blank"
        rel="noreferrer"
        color="inherit"
        variant="body2"
        sx={{ display: 'flex', alignItems: 'center', gap: 1.25, p: 2.5 }}
      >
        <KepIcon name="tournament" fontSize={21} color="warning.main" />
        {t('youngest')} <IconifyIcon icon="mdi:arrow-top-right" sx={{ color: 'primary.main' }} />
      </Link>
    </Box>
  );
}
