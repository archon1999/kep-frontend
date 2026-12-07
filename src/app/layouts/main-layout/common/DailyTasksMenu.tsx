import { MouseEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router';
import {
  Box,
  Button,
  Divider,
  LinearProgress,
  Link,
  Popover,
  Skeleton,
  Stack,
  Typography,
  paperClasses,
} from '@mui/material';
import { useAuth } from 'app/providers/AuthProvider';
import { resources } from 'app/routes/resources';
import { useDailyTasks } from 'modules/kepcoin/application/queries';
import type { DailyTaskKind } from 'modules/kepcoin/domain/entities/daily-tasks.types';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import EmptyState from 'shared/components/common/EmptyState';
import KepcoinValue from 'shared/components/common/KepcoinValue';
import Streak from 'shared/components/rating/Streak';
import { cssVarRgba } from 'shared/lib/utils';
import ActivityMenuHeader from './ActivityMenuHeader';

interface DailyTasksMenuProps {
  type?: 'default' | 'slim' | 'action';
  label?: string;
}

const destinations: Record<DailyTaskKind, { icon: string; path: string }> = {
  problem: { icon: 'material-symbols:code', path: resources.Problems },
  test: { icon: 'material-symbols:quiz-outline-rounded', path: resources.Tests },
  challenge: { icon: 'material-symbols:flag-rounded', path: resources.Challenges },
};

const tierColors = { easy: 'success.main', medium: 'primary.main', hard: 'warning.dark' };

const DailyTasksMenu = ({ type = 'default', label }: DailyTasksMenuProps) => {
  const { t, i18n } = useTranslation();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const { currentUser } = useAuth();

  const open = Boolean(anchorEl);
  const { data, error, isLoading, mutate } = useDailyTasks(
    currentUser?.username,
    i18n.language,
    open,
  );
  const dailyTasks = data?.tasks ?? [];
  const completedTasks = data?.completedCount ?? 0;
  const setBonus = data?.setBonus;

  const handleClose = () => setAnchorEl(null);

  const handleOpen = (event: MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
    void mutate();
  };

  if (!currentUser) {
    return null;
  }

  const streakValue = data?.streak ?? 0;
  const maxStreak = data?.maxStreak ?? 0;

  const renderTasks = () => {
    if (isLoading) {
      return (
        <Stack direction="column" spacing={2.5} sx={{ p: 2.5 }}>
          {Array.from({ length: 3 }, (_, index) => (
            <Stack key={index} direction="row" spacing={1.5}>
              <Skeleton variant="rectangular" width={32} height={32} />
              <Box sx={{ flex: 1 }}>
                <Skeleton width="85%" />
                <Skeleton width="60%" />
              </Box>
            </Stack>
          ))}
        </Stack>
      );
    }

    if (error) {
      return (
        <EmptyState
          compact
          kind="error"
          title={t('common.loadFailed')}
          action={
            <Button onClick={() => void mutate()} size="small" variant="outlined">
              {t('common.retry')}
            </Button>
          }
        />
      );
    }

    if (!dailyTasks.length) {
      return <EmptyState compact kind="daily-tasks" title={t('common.dailyTasks.empty')} />;
    }

    return (
      <Stack direction="column" component="ul" sx={{ px: 2.5, py: 0, m: 0, listStyle: 'none' }}>
        {dailyTasks.map((task, index) => (
          <Stack
            component="li"
            key={`${task.kind}-${task.description}-${index}`}
            direction="row"
            spacing={1.5}
            alignItems="flex-start"
            sx={{
              py: 2.25,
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
                color: task.completed ? 'success.main' : 'primary.main',
              }}
            >
              <IconifyIcon
                icon={
                  task.completed ? 'material-symbols:check-rounded' : destinations[task.kind].icon
                }
                sx={{ fontSize: 19 }}
              />
            </Box>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              {task.tier && (
                <Typography
                  variant="caption"
                  color={tierColors[task.tier]}
                  sx={{ display: 'block', fontWeight: 700, mb: 0.25 }}
                >
                  {t(`common.dailyTasks.tiers.${task.tier}`)}
                </Typography>
              )}
              <Stack
                direction="row"
                spacing={1.5}
                alignItems="flex-start"
                justifyContent="space-between"
              >
                <Typography
                  variant="body2"
                  sx={{ flex: 1, fontWeight: 500, lineHeight: 1.55, overflowWrap: 'anywhere' }}
                >
                  {task.completed ? (
                    task.description
                  ) : (
                    <Link
                      component={RouterLink}
                      to={destinations[task.kind].path}
                      onClick={handleClose}
                      underline="hover"
                      color="inherit"
                    >
                      {task.description}
                      {'\u00a0'}
                      <IconifyIcon
                        icon="material-symbols:arrow-forward-rounded"
                        sx={{ color: 'primary.main', verticalAlign: 'middle' }}
                      />
                    </Link>
                  )}
                </Typography>
                <KepcoinValue
                  value={task.reward}
                  iconSize={17}
                  textVariant="pixel"
                  sx={{ flexShrink: 0, pt: 0.25, '& .MuiTypography-root': { fontSize: 17 } }}
                />
              </Stack>
              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mt: 1.5 }}>
                <LinearProgress
                  aria-label={task.description}
                  variant="determinate"
                  value={
                    task.completed
                      ? 100
                      : task.total > 0
                        ? Math.min(100, Math.max(0, (task.progress / task.total) * 100))
                        : 0
                  }
                  color={task.completed ? 'success' : 'primary'}
                  sx={{ flex: 1, height: 3, borderRadius: 0, bgcolor: 'divider' }}
                />
                <Typography
                  variant={task.completed ? 'caption' : 'pixel'}
                  color={task.completed ? 'success.main' : 'text.secondary'}
                  sx={{ flexShrink: 0, fontSize: task.completed ? 12 : 15, lineHeight: 1 }}
                >
                  {task.completed
                    ? t('common.dailyTasks.completed')
                    : `${task.progress} / ${task.total}`}
                </Typography>
              </Stack>
            </Box>
          </Stack>
        ))}
      </Stack>
    );
  };

  return (
    <>
      <Button
        className="daily-tasks-menu-trigger"
        aria-label={t('common.dailyTasks.title')}
        aria-expanded={open}
        aria-controls={open ? 'daily-tasks-menu' : undefined}
        aria-haspopup="dialog"
        title={t('common.dailyTasks.title')}
        color={type === 'action' ? 'primary' : 'neutral'}
        variant={type === 'default' ? 'soft' : type === 'action' ? 'outlined' : 'text'}
        size={type === 'slim' ? 'small' : 'medium'}
        onClick={handleOpen}
        sx={
          type === 'action'
            ? {
                px: 1.5,
                py: 0.75,
                borderRadius: 999,
                textTransform: 'none',
                fontWeight: 700,
                borderColor: (theme) => cssVarRgba(theme.vars.palette.primary.mainChannel, 0.24),
                bgcolor: (theme) => cssVarRgba(theme.vars.palette.primary.mainChannel, 0.04),
              }
            : { px: 1.5 }
        }
      >
        {type === 'action' ? (
          <Stack direction="row" spacing={0.75} alignItems="center">
            <IconifyIcon icon="material-symbols:checklist-rounded" />
            <Typography variant="button" color="inherit" sx={{ textTransform: 'none' }}>
              {label ?? t('common.dailyTasks.title')}
            </Typography>
          </Stack>
        ) : (
          <Streak
            festive
            streak={streakValue}
            animateValue
            color="inherit"
            maxStreak={maxStreak}
            iconSize={type === 'slim' ? 18 : 22}
            spacing={0.75}
          />
        )}
      </Button>

      <Popover
        anchorEl={anchorEl}
        id="daily-tasks-menu"
        slotProps={{ paper: { role: 'dialog', 'aria-label': t('common.dailyTasks.title') } }}
        open={open}
        onClose={handleClose}
        transformOrigin={{
          horizontal: 'right',
          vertical: 'top',
        }}
        anchorOrigin={{
          horizontal: 'right',
          vertical: 'bottom',
        }}
        sx={{
          [`& .${paperClasses.root}`]: {
            width: 'min(420px, calc(100vw - 32px))',
            maxHeight: 'calc(100dvh - 96px)',
            display: 'flex',
            flexDirection: 'column',
            p: 0,
          },
        }}
      >
        <ActivityMenuHeader
          title={t('common.dailyTasks.title')}
          subtitle={t('common.dailyTasks.subtitle')}
          illustration="daily-tasks"
          onClose={handleClose}
        />
        <Divider />
        <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', overscrollBehavior: 'contain' }}>
          {renderTasks()}
        </Box>
        {!isLoading && !error && dailyTasks.length > 0 && (
          <Box
            sx={{
              px: 2.5,
              py: 2,
              borderTop: 1,
              borderColor: 'divider',
              flexShrink: 0,
              bgcolor: 'background.level1',
            }}
          >
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              role="status"
              spacing={1.5}
            >
              <Stack
                direction="row"
                alignItems="center"
                spacing={1}
                color={data?.streakSecured ? 'success.main' : 'text.secondary'}
              >
                {data?.streakSecured && (
                  <IconifyIcon
                    icon="material-symbols:check-circle-rounded"
                    sx={{ flexShrink: 0 }}
                  />
                )}
                <Typography variant="body2" fontWeight={600}>
                  {data?.streakSecured
                    ? t('common.dailyTasks.streakSecured')
                    : t('common.dailyTasks.completed')}
                </Typography>
              </Stack>
              <Typography variant="pixel" sx={{ fontSize: 19, whiteSpace: 'nowrap' }}>
                {completedTasks} / {dailyTasks.length}
              </Typography>
            </Stack>
            {setBonus && (
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                spacing={1.5}
                sx={{ mt: 1 }}
                role="status"
              >
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={1}
                  color={setBonus.awarded ? 'success.main' : 'text.secondary'}
                >
                  <IconifyIcon
                    icon={
                      setBonus.awarded
                        ? 'material-symbols:check-circle-rounded'
                        : 'material-symbols:featured-seasonal-and-gifts-rounded'
                    }
                    sx={{ flexShrink: 0 }}
                  />
                  <Typography variant="body2" fontWeight={600}>
                    {setBonus.awarded
                      ? t('common.dailyTasks.bonusAwarded')
                      : t('common.dailyTasks.setBonus')}
                  </Typography>
                </Stack>
                <KepcoinValue value={`+${setBonus.reward}`} iconSize={17} sx={{ flexShrink: 0 }} />
              </Stack>
            )}
          </Box>
        )}
      </Popover>
    </>
  );
};

export default DailyTasksMenu;
