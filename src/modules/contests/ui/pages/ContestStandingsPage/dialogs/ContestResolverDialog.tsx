import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Dialog,
  IconButton,
  Slider,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useContestResolver } from 'modules/contests/application/queries';
import type { ContestDetail } from 'modules/contests/domain/entities/contest-detail.entity';
import type { ContestProblemEntity } from 'modules/contests/domain/entities/contest-problem.entity';
import type { ResolverData } from 'modules/contests/domain/entities/contest-resolver.types';
import { buildResolver, resolverBoardAt } from 'modules/contests/domain/utils/contestResolver';
import {
  contestHasPenalties,
  formatContestPoints,
} from 'modules/contests/ui/shared/utils/contestType';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import DialogHeader from 'shared/components/common/DialogHeader';
import ResolverBoard from '../components/ResolverBoard';
import styles from './ContestResolver.module.css';

function Ceremony({
  contest,
  data,
  problemDetails,
}: {
  contest: ContestDetail;
  data: ResolverData;
  problemDetails: ContestProblemEntity[];
}) {
  const { t } = useTranslation();
  const plan = useMemo(() => buildResolver(data), [data]);
  const [cursor, setCursor] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1900);
  const [instant, setInstant] = useState(true);
  const total = plan.steps.length;
  const last = total ? total + 1 : 0;
  const done = cursor === last;
  const board = useMemo(
    () => resolverBoardAt(plan.initial, plan.steps, Math.min(cursor, total)),
    [plan, cursor, total],
  );
  const step = cursor > 0 && !done ? plan.steps[cursor - 1] : undefined;
  const focusId = done ? board[0]?.id : (step ?? plan.steps[0])?.id;
  const focus = board.find((row) => row.id === focusId);
  const symbol = (step ?? plan.steps[0])?.symbol;
  const scored = Boolean(
    step && (step.gained > 0 || (step.result.firstAcceptedTime && !step.result.points)),
  );
  const go = useCallback(
    (position: number, jump = false) => {
      setPlaying(false);
      setInstant(jump);
      setCursor(Math.max(0, Math.min(last, position)));
    },
    [last],
  );
  const toggle = useCallback(() => {
    if (!last) return;
    if (done) setCursor(0);
    setInstant(false);
    setPlaying((value) => !value);
  }, [last, done]);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      const next = Math.min(cursor + 1, last);
      setCursor(next);
      if (next === last) setPlaying(false);
    }, speed);
    return () => window.clearTimeout(timer);
  }, [playing, cursor, last, speed]);
  useEffect(() => {
    function keyboard(event: KeyboardEvent) {
      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        (event.target instanceof HTMLElement && event.target.closest('input, select, textarea'))
      )
        return;
      if (event.key === 'ArrowRight') go(cursor + 1);
      else if (event.key === 'ArrowLeft') go(cursor - 1);
      else if (event.key === 'Home') go(0, true);
      else if (
        event.code === 'Space' &&
        !(event.target instanceof HTMLElement && event.target.closest('button'))
      )
        toggle();
      else return;
      event.preventDefault();
    }
    const hidden = () => {
      if (document.hidden) setPlaying(false);
    };
    window.addEventListener('keydown', keyboard);
    document.addEventListener('visibilitychange', hidden);
    return () => {
      window.removeEventListener('keydown', keyboard);
      document.removeEventListener('visibilitychange', hidden);
    };
  }, [go, cursor, toggle]);

  if (!plan.complete) return <Alert severity="warning">{t('contests.freeze.incomplete')}</Alert>;
  if (!board.length) return <Alert severity="info">{t('contests.replay.empty')}</Alert>;

  const progress = Math.min(cursor, total);
  const pointLabel = t('contests.standings.points');
  const phase = done ? 'final' : !step ? 'pending' : scored ? 'scored' : 'noGain';
  const outcomeColor = done || !step ? 'warning' : scored ? 'success' : 'default';
  return (
    <div
      className={styles.ceremony}
      data-resolver-cursor={cursor}
      data-resolver-total={total}
      data-resolver-done={done}
    >
      <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1.5}>
        <Chip
          size="small"
          color={done ? 'success' : 'info'}
          variant="outlined"
          icon={<IconifyIcon icon={done ? 'mdi:flag-checkered' : 'mdi:snowflake'} />}
          label={t(done ? 'contests.freeze.final' : 'contests.freeze.frozen')}
        />
        <Typography variant="body2" color="text.secondary">
          {t('contests.freeze.window', { minutes: contest.freezeMinutes })}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ ml: 'auto' }}>
          {t('contests.freeze.participants', { count: board.length })}
        </Typography>
      </Stack>
      <div className={styles.main}>
        <Card
          component="aside"
          variant="section"
          className={styles.spotlight}
          data-phase={phase}
          aria-live={playing ? 'off' : 'polite'}
        >
          <Typography className={styles.problemLabel} variant="overline" color="text.secondary">
            {t(done ? 'contests.freeze.final' : 'contests.freeze.problem')}
          </Typography>
          <Box key={done ? 'final' : `${cursor}-${symbol}`} className={styles.emblem}>
            {done ? <IconifyIcon icon="mdi:trophy-outline" /> : symbol}
          </Box>
          <Chip
            className={styles.outcome}
            size="small"
            color={outcomeColor}
            icon={
              <IconifyIcon
                icon={
                  done
                    ? 'mdi:flag-checkered'
                    : !step
                      ? 'mdi:snowflake'
                      : scored
                        ? 'mdi:check-circle-outline'
                        : 'mdi:minus-circle-outline'
                }
              />
            }
            label={t(done ? 'contests.freeze.complete' : 'contests.freeze.' + phase)}
          />
          <Typography variant="h5" component="p" className={styles.focusName}>
            {focus?.name}
          </Typography>
          <div className={styles.metrics}>
            <div>
              <Typography variant="caption" color="text.secondary">
                {t('contests.freeze.rank')}
              </Typography>
              <Typography component="div" variant="h4">
                {step && step.fromRank !== step.toRank && (
                  <Typography component="span" variant="body2" color="text.secondary">
                    #{step.fromRank} →{' '}
                  </Typography>
                )}
                #{focus?.rank}
              </Typography>
            </div>
            <div>
              <Typography variant="caption" color="text.secondary">
                {pointLabel}
              </Typography>
              <Typography component="div" variant="h4">
                {formatContestPoints(focus?.points ?? 0)}
                {step && step.gained > 0 && (
                  <Typography
                    component="sup"
                    variant="caption"
                    color="success.main"
                    sx={{ ml: 0.5 }}
                  >
                    +{formatContestPoints(step.gained)}
                  </Typography>
                )}
              </Typography>
            </div>
          </div>
        </Card>
        <Card component="section" variant="section" className={styles.standings}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            sx={{ px: 2, py: 1.25, borderBottom: 1, borderColor: 'divider' }}
          >
            <Typography component="h2" variant="h6">
              {t('contests.tabs.standings')}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {t('contests.freeze.problems', { count: data.problems.length })}
            </Typography>
          </Stack>
          <ResolverBoard
            rows={board}
            symbols={data.problems}
            focusId={focusId}
            symbol={done ? undefined : symbol}
            contestType={contest.type}
            typeInfo={contest.typeInfo}
            problemDetails={problemDetails}
            penalty={contestHasPenalties(contest.type, contest.typeInfo)}
            instant={instant || !cursor}
          />
        </Card>
      </div>
      <Card component="footer" variant="section" className={styles.controls}>
        <Stack direction="row" alignItems="center" gap={2}>
          <Typography variant="body2" fontWeight={600} sx={{ flexShrink: 0 }}>
            {t('contests.freeze.resolved')}
          </Typography>
          <Slider
            aria-label={t('contests.freeze.resolved')}
            size="small"
            min={0}
            max={last || 1}
            step={1}
            value={cursor}
            disabled={!last}
            onChange={(_, value) => go(Number(value), true)}
          />
          <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
            {progress} / {total}
          </Typography>
        </Stack>
        <Stack direction="row" gap={1} flexWrap="wrap" alignItems="center" sx={{ mt: 0.5 }}>
          <IconButton
            size="small"
            disabled={!cursor}
            title={t('contests.freeze.restart')}
            aria-label={t('contests.freeze.restart')}
            onClick={() => go(0, true)}
          >
            <IconifyIcon icon="mdi:restart" />
          </IconButton>
          <IconButton
            size="small"
            disabled={!cursor}
            title={t('contests.freeze.back')}
            aria-label={t('contests.freeze.back')}
            onClick={() => go(cursor - 1)}
          >
            <IconifyIcon icon="mdi:skip-previous" />
          </IconButton>
          <Button
            size="small"
            variant="outlined"
            data-action="play"
            onClick={toggle}
            disabled={!total}
            startIcon={<IconifyIcon icon={playing ? 'mdi:pause' : 'mdi:play'} />}
          >
            {t(playing ? 'contests.replay.pause' : 'contests.freeze.auto')}
          </Button>
          <TextField
            select
            size="small"
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            slotProps={{
              select: { native: true, inputProps: { 'aria-label': t('contests.freeze.speed') } },
            }}
          >
            <option value={3800}>0.5×</option>
            <option value={1900}>1×</option>
            <option value={950}>2×</option>
          </TextField>
          <Button
            variant="contained"
            size="small"
            data-action="next"
            sx={{ ml: 'auto' }}
            disabled={done}
            onClick={() => go(cursor + 1)}
            endIcon={<IconifyIcon icon="mdi:arrow-right" />}
          >
            {t(cursor === total ? 'contests.freeze.final' : 'contests.freeze.next')}
          </Button>
        </Stack>
      </Card>
    </div>
  );
}

export default function ContestResolverDialog({
  contest,
  onClose,
  problemDetails,
}: {
  contest: ContestDetail;
  onClose: () => void;
  problemDetails: ContestProblemEntity[];
}) {
  const { t } = useTranslation();
  const { data, error, mutate } = useContestResolver(contest.id);
  return (
    <Dialog open fullScreen onClose={onClose} aria-labelledby="resolver-heading">
      <div className={styles.stage}>
        <DialogHeader
          id="resolver-heading"
          title={contest.title}
          subtitle={t('contests.freeze.resolver')}
          icon={<Box component="img" src="/logo.svg" alt="KEP.uz" sx={{ width: 32, height: 32 }} />}
          onClose={onClose}
        />
        {error ? (
          <Alert
            severity="error"
            action={<Button onClick={() => void mutate()}>{t('common.retry')}</Button>}
          >
            {t('contests.freeze.error')}
          </Alert>
        ) : !data ? (
          <div className={styles.loading}>
            <CircularProgress aria-label={t('common.loading')} />
          </div>
        ) : (
          <Ceremony contest={contest} data={data} problemDetails={problemDetails} />
        )}
      </div>
    </Dialog>
  );
}
