import { Link as RouterLink } from 'react-router';
import { Box, Link, Stack, Tooltip, Typography } from '@mui/material';
import { getResourceByUsername, resources } from 'app/routes/resources';
import { contentGridSx, contentInsetSx } from 'app/theme/styles/content';
import type { Entry, Journal, summarize } from 'modules/individual/domain';
import { useJournalText } from 'modules/individual/ui/shared';
import { useUserDetails } from 'modules/users/application/queries';
import KepIcon from 'shared/components/base/KepIcon';
import StatusAvatar from 'shared/components/base/StatusAvatar';
import MixedText from 'shared/components/common/MixedText';
import type { KepIconName } from 'shared/config/icons';

export function Header({
  journal,
  summary,
  onSelect,
}: {
  journal: Journal;
  summary: ReturnType<typeof summarize>;
  onSelect: (entry: Entry) => void;
}) {
  const { t, date, duration } = useJournalText();
  const { username, entries } = journal;
  const { data } = useUserDetails(username);
  const user = data?.username === username ? data : undefined;
  const { lessons, minutes, timed, done, tasks, results } = summary;
  const final = results.find((e) => e.result?.youngest);
  const metrics: { icon: KepIconName; label: string; value: string | number; hint?: string }[] = [
    { icon: 'course', label: t('lessons'), value: lessons.length },
    {
      icon: 'challenge-time',
      label: t('durationLabel'),
      value: timed.length ? duration(minutes) : '—',
      hint: t('timed', { timed: timed.length }),
    },
    { icon: 'problems', label: t('solved'), value: journal.solved },
    {
      icon: 'todo',
      label: t('homework'),
      value: done + ' / ' + tasks.length,
      hint: t('exerciseProgress', { done, all: tasks.length }),
    },
  ];
  return (
    <Box component="header" sx={{ position: 'relative', isolation: 'isolate', overflow: 'hidden' }}>
      {user?.coverPhoto && (
        <Box
          component="img"
          alt=""
          src={user.coverPhoto}
          sx={{
            position: 'absolute',
            inset: 0,
            zIndex: -2,
            width: 1,
            height: 1,
            objectFit: 'cover',
            opacity: 0.12,
            pointerEvents: 'none',
          }}
        />
      )}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          zIndex: -1,
          opacity: 0.18,
          backgroundImage: 'radial-gradient(var(--kep-logo-ice) 1px, transparent 1px)',
          backgroundSize: '12px 12px',
          maskImage: 'linear-gradient(120deg, transparent 15%, black 100%)',
          pointerEvents: 'none',
        }}
      />
      <Stack
        direction="row"
        gap={{ xs: 2, md: 3 }}
        alignItems="center"
        sx={contentInsetSx}
        flexWrap="wrap"
      >
        <Link
          component={RouterLink}
          to={getResourceByUsername(resources.UserProfile, encodeURIComponent(username))}
          aria-label={t('profile', { username })}
          color="inherit"
          underline="none"
          sx={{
            display: 'flex',
            gap: { xs: 2, md: 3 },
            alignItems: 'center',
            minWidth: 0,
            flex: 1,
          }}
        >
          <StatusAvatar
            festive
            src={user?.avatar}
            alt={username}
            status={user?.isOnline ? 'online' : 'offline'}
            sx={{ width: { xs: 64, md: 80 }, height: { xs: 64, md: 80 } }}
          >
            {username.slice(0, 1).toUpperCase()}
          </StatusAvatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              component="h1"
              sx={{
                fontFamily: 'var(--kep-reading-font)',
                fontSize: { xs: 30, md: 44 },
                fontWeight: 500,
                letterSpacing: '-.04em',
                lineHeight: 1.15,
                overflowWrap: 'anywhere',
                width: 'fit-content',
                background: 'linear-gradient(100deg, var(--kep-logo-sand), var(--kep-logo-ice))',
                backgroundClip: 'text',
                color: 'transparent',
              }}
            >
              <MixedText>{username}</MixedText>
            </Typography>
            <Stack
              direction="row"
              alignItems="center"
              flexWrap="wrap"
              columnGap={1.5}
              rowGap={0.4}
              sx={{ mt: 1 }}
            >
              <Typography variant="body2" color="text.secondary">
                {t('title')}
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ display: { xs: 'none', sm: 'block' } }}
              >
                ·
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {date(entries[0].date, false, true)} –{' '}
                {date(entries[entries.length - 1].date, true, true)}
              </Typography>
            </Stack>
          </Box>
        </Link>
        {final && (
          <Link
            component="button"
            type="button"
            color="inherit"
            underline="hover"
            onClick={() => onSelect(final)}
            sx={{
              textAlign: 'left',
              display: { xs: 'none', md: 'flex' },
              gap: 1.5,
              alignItems: 'center',
            }}
          >
            <KepIcon name="competition" fontSize={30} color="warning.main" />
            <Box component="span">
              <Typography component="span" variant="body2" fontWeight={600} display="block">
                {t('youngest')}
              </Typography>
              <Typography component="span" variant="caption" color="text.secondary">
                {t('competitionName')} · {date(final.date)}
              </Typography>
            </Box>
          </Link>
        )}
      </Stack>
      <Box
        sx={[
          contentGridSx,
          {
            bgcolor: 'transparent',
            '& > *': { bgcolor: 'transparent' },
            borderTopWidth: 1,
            borderTopStyle: 'solid',
            borderColor: 'divider',
            gridTemplateColumns: { xs: 'repeat(2,minmax(0,1fr))', md: 'repeat(4,minmax(0,1fr))' },
          },
        ]}
      >
        {metrics.map(({ icon, label, value, hint }) => (
          <Box
            key={icon}
            component="dl"
            sx={{ ...contentInsetSx, m: 0, py: { xs: 1.5, sm: 2, md: 2.5 } }}
          >
            <Stack component="dt" direction="row" gap={1} alignItems="center">
              <KepIcon name={icon} color="primary.main" fontSize={17} />
              <Typography
                component="span"
                variant="label"
                color="text.secondary"
                sx={{ fontSize: { xs: 10.5, sm: 12 } }}
              >
                {icon === 'problems' || icon === 'todo' ? (
                  <>
                    <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>
                      {t(icon === 'todo' ? 'tasks' : 'problemsLabel')}
                    </Box>
                    <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                      {label}
                    </Box>
                  </>
                ) : (
                  label
                )}
              </Typography>
            </Stack>
            <Tooltip title={hint || ''} describeChild>
              <Typography
                component="dd"
                tabIndex={hint ? 0 : undefined}
                variant="metric"
                sx={{
                  m: 0,
                  mt: 1.25,
                  fontSize: { xs: 23, sm: 25, md: 30, lg: 32 },
                  lineHeight: 1.15,
                  overflowWrap: 'anywhere',
                }}
              >
                {icon === 'challenge-time' && timed.length
                  ? String(value)
                      .split(/(\d+)/)
                      .map((part, index) =>
                        index % 2 ? (
                          part
                        ) : (
                          <Box
                            key={part + index}
                            component="span"
                            sx={{
                              typography: 'body2',
                              color: 'text.secondary',
                              fontSize: { xs: 11, sm: 14 },
                            }}
                          >
                            {part}
                          </Box>
                        ),
                      )
                  : value}
              </Typography>
            </Tooltip>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
