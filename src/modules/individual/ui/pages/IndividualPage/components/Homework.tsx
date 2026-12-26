import { Box, LinearProgress, Link, Stack, Typography } from '@mui/material';
import { getResourceById, getResourceByParams, resources } from 'app/routes/resources';
import { contentInsetSx, interactiveContentSx } from 'app/theme/styles/content';
import { type Entry, type Task, summarize, taskStatus } from 'modules/individual/domain';
import { Count, useJournalText } from 'modules/individual/ui/shared';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import KepIcon from 'shared/components/base/KepIcon';

function Exercises({ task }: { task: Task }) {
  const { t, date } = useJournalText();
  return (
    <Box
      component="details"
      sx={{
        mt: 1,
        '& summary': { cursor: 'pointer', color: 'primary.main', typography: 'body2' },
        '&[open] summary': { mb: 1 },
      }}
    >
      <summary>
        {t('exercises')}
        <Count value={task.problems.length} />
      </summary>
      {task.problems.map((p) => {
        const href = p.contestId
          ? getResourceByParams(resources.ContestProblem, { id: p.contestId, symbol: p.symbol })
          : getResourceById(resources.Problem, p.id);
        return (
          <Link
            key={p.id}
            href={href}
            target="_blank"
            rel="noreferrer"
            underline="hover"
            color="inherit"
            sx={{
              display: 'flex',
              gap: 1.5,
              alignItems: 'baseline',
              flexWrap: 'wrap',
              py: 1,
              borderTop: 1,
              borderColor: 'divider',
              ...interactiveContentSx,
            }}
          >
            <Typography component="span" variant="body2" color="primary.main">
              {p.symbol || '#' + p.id}
            </Typography>
            <Typography
              component="span"
              variant="body2"
              sx={{ flex: '1 1 120px', overflowWrap: 'anywhere' }}
            >
              {p.title}
            </Typography>
            <Typography
              component="span"
              variant="caption"
              color={p.solvedOn ? 'success.main' : 'text.secondary'}
            >
              {p.solvedOn
                ? (p.solvedOn < task.assignedOn ? t('before') + ' · ' : '') +
                  date(p.solvedOn, false, true)
                : t('open')}
            </Typography>
          </Link>
        );
      })}
    </Box>
  );
}

export function TaskList({
  tasks,
  compact = false,
  onDetails,
}: {
  tasks: Task[];
  compact?: boolean;
  onDetails?: (task: Task) => void;
}) {
  const { t, date } = useJournalText();
  return (
    <Stack direction="column" component="ul" sx={{ p: 0, m: 0, listStyle: 'none' }}>
      {tasks.map((task) => {
        const status = taskStatus(task);
        const done = status === 'done';
        const known = task.completed !== null;
        const external = task.link;
        const arrow = (
          <IconifyIcon
            icon="material-symbols:arrow-forward-rounded"
            sx={{ color: 'primary.main', flexShrink: 0 }}
          />
        );
        const showDetails = compact && (task.description || task.problems.length);
        return (
          <Stack
            component="li"
            key={task.assignedOn + task.title}
            direction="row"
            spacing={1.5}
            alignItems={compact && !known ? 'center' : 'flex-start'}
            sx={{
              py: compact && !known ? 1.5 : 2.25,
              borderBottom: 1,
              borderColor: 'divider',
              '&:last-child': { borderBottom: 0 },
            }}
          >
            <Box
              sx={{
                width: 32,
                height: 32,
                flexShrink: 0,
                display: 'grid',
                placeItems: 'center',
                border: 1,
                borderColor: 'divider',
                color: done ? 'success.main' : 'primary.main',
              }}
            >
              <IconifyIcon
                icon={
                  done
                    ? 'material-symbols:check-rounded'
                    : task.kind !== 'manual'
                      ? 'material-symbols:code'
                      : task.remindedOn
                        ? 'material-symbols:replay-rounded'
                        : 'material-symbols:assignment-outline-rounded'
                }
                sx={{ fontSize: 19 }}
              />
            </Box>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography
                component="div"
                variant="body2"
                sx={{
                  fontWeight: 500,
                  lineHeight: 1.55,
                  overflowWrap: 'anywhere',
                  '& a, & button': {
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.5,
                    maxWidth: 1,
                  },
                }}
              >
                {external ? (
                  <Link
                    color="inherit"
                    underline="hover"
                    href={external.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>{task.title}</span>
                    {arrow}
                  </Link>
                ) : showDetails ? (
                  <Link
                    component="button"
                    type="button"
                    variant="inherit"
                    color="inherit"
                    underline="hover"
                    sx={{ textAlign: 'left' }}
                    onClick={() => onDetails?.(task)}
                  >
                    <span>{task.title}</span>
                    {arrow}
                  </Link>
                ) : (
                  task.title
                )}
              </Typography>
              {task.description && (!compact || status === 'open') && (
                <Typography
                  variant={compact ? 'caption' : 'body2'}
                  color="text.secondary"
                  sx={{ mt: 0.5, display: 'block', lineHeight: 1.55 }}
                >
                  {task.description}
                </Typography>
              )}
              {task.remindedOn && (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  display="block"
                  sx={{ mt: 0.5 }}
                >
                  {!compact && t('assigned', { date: date(task.assignedOn) }) + ' · '}
                  {t('reminder', { date: date(task.remindedOn) })}
                </Typography>
              )}
              {known ? (
                <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mt: 1.5 }}>
                  <LinearProgress
                    aria-label={task.title}
                    variant="determinate"
                    value={Math.min(100, (100 * (task.completed ?? 0)) / task.target)}
                    color={done ? 'success' : 'primary'}
                    sx={{ flex: 1, height: 3, borderRadius: 0, bgcolor: 'divider' }}
                  />
                  <Typography
                    variant={done ? 'caption' : 'pixel'}
                    color={done ? 'success.main' : 'text.secondary'}
                    sx={{ flexShrink: 0, fontSize: done ? 12 : 15, lineHeight: 1 }}
                  >
                    {done && t('done')}
                    {done && task.target > 1 && ' · '}
                    {(!done || task.target > 1) && task.completed + '/' + task.target}
                  </Typography>
                </Stack>
              ) : (
                !compact && (
                  <Typography variant="caption" display="block" color="text.secondary">
                    {t('unknown')}
                  </Typography>
                )
              )}
              {!compact && !!task.problems.length && <Exercises task={task} />}
            </Box>
          </Stack>
        );
      })}
    </Stack>
  );
}

export function Homework({
  entries,
  onSelect,
}: {
  entries: Entry[];
  onSelect: (e: Entry) => void;
}) {
  const { t, label, date } = useJournalText();
  const { tasks, done, active, unknown } = summarize(entries);
  if (!tasks.length) return <Typography sx={contentInsetSx}>{t('noTasks')}</Typography>;
  return (
    <>
      <Stack
        direction="row"
        gap={2.5}
        flexWrap="wrap"
        aria-label={t('progress')}
        sx={{ ...contentInsetSx, borderBottom: 1, borderColor: 'divider' }}
      >
        {(
          [
            ['open', active.length],
            ['done', done],
            ['unknown', unknown],
          ] as const
        ).map(([name, n]) => (
          <Typography
            key={name}
            variant="body2"
            color={
              name === 'done' ? 'success.main' : name === 'open' ? 'primary.main' : 'text.secondary'
            }
          >
            {t(name)}
            <Count value={n} />
          </Typography>
        ))}
      </Stack>
      {entries
        .filter((e) => e.tasks.length)
        .reverse()
        .map((e) => (
          <Box
            component="article"
            key={e.date + e.title}
            sx={{ ...contentInsetSx, borderBottom: 1, borderColor: 'divider', pb: 0 }}
          >
            <Link
              component="button"
              type="button"
              color="inherit"
              underline="hover"
              onClick={() => onSelect(e)}
              sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, typography: 'h6' }}
            >
              <KepIcon name="todo" color="primary.main" fontSize={21} />
              {date(e.date)} · {label(e)}
              <IconifyIcon
                icon="material-symbols:arrow-forward-rounded"
                sx={{ color: 'primary.main' }}
              />
            </Link>
            <TaskList tasks={e.tasks} />
          </Box>
        ))}
    </>
  );
}
