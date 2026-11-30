import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Avatar, Button, CircularProgress, Dialog, IconButton, Slider } from '@mui/material';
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
import Logo from 'shared/components/common/Logo';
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
  const phase = done ? 'final' : !step ? 'pending' : scored ? 'scored' : 'noGain';
  const icon = done
    ? 'mdi:trophy-outline'
    : !step
      ? 'mdi:snowflake'
      : scored
        ? 'mdi:check'
        : 'mdi:minus';
  const problem = problemDetails.find((entry) => entry.symbol === symbol);
  const segments = Math.min(total, 64);
  const hasPenalties = contestHasPenalties(contest.type, contest.typeInfo);
  return (
    <div
      className={styles.ceremony}
      data-phase={phase}
      data-resolver-cursor={cursor}
      data-resolver-total={total}
      data-resolver-done={done}
    >
      <section className={styles.focusBand} aria-live={playing ? 'off' : 'polite'}>
        <div className={styles.identity} key={focusId}>
          <Avatar className={styles.portrait} src={focus?.avatar || undefined} alt="">
            {focus?.name.replace(/^\W+/, '').slice(0, 1).toLocaleUpperCase() || (
              <IconifyIcon icon="mdi:account-outline" />
            )}
          </Avatar>
          <div className={styles.person}>
            <div className={styles.outcome}>
              <IconifyIcon icon={icon} />
              {t('contests.freeze.' + phase)}
            </div>
            <h2 title={focus?.name}>{focus?.name}</h2>
            {focus?.fullName && focus.fullName !== focus.name && (
              <div className={styles.fullName}>{focus.fullName}</div>
            )}
          </div>
        </div>
        <div className={styles.problem} key={done ? 'final' : `${focusId}-${symbol}`}>
          {done ? (
            <>
              <span className={styles.label}>{t('contests.freeze.resolved')}</span>
              <strong>
                {total} / {total}
              </strong>
            </>
          ) : (
            <>
              <span className={styles.label}>
                {t('contests.freeze.problem')} <b className={styles.problemSymbol}>{symbol}</b>
              </span>
              {problem?.problem.title && (
                <strong title={problem.problem.title}>{problem.problem.title}</strong>
              )}
            </>
          )}
        </div>
        <div className={styles.metric}>
          <span className={styles.label}>{t('contests.freeze.rank')}</span>
          <div className={styles.figures}>
            {step && step.fromRank !== step.toRank && (
              <span className={styles.previousRank}>
                {step.fromRank} <IconifyIcon icon="mdi:arrow-right" />
              </span>
            )}
            <strong>{focus?.rank}</strong>
          </div>
        </div>
        <div className={styles.metric}>
          <span className={styles.label}>{t('contests.standings.points')}</span>
          <div className={styles.figures}>
            <strong>{formatContestPoints(focus?.points ?? 0)}</strong>
            {step && step.gained !== 0 && (
              <span className={styles.delta} data-positive={step.gained > 0}>
                {step.gained > 0 ? '+' : ''}
                {formatContestPoints(step.gained)}
              </span>
            )}
          </div>
        </div>
      </section>
      <section className={styles.standings} aria-label={t('contests.tabs.standings')}>
        <ResolverBoard
          rows={board}
          symbols={data.problems}
          focusId={focusId}
          symbol={done ? undefined : symbol}
          contestType={contest.type}
          typeInfo={contest.typeInfo}
          problemDetails={problemDetails}
          penalty={hasPenalties}
          instant={instant || !cursor}
        />
      </section>
      <footer className={styles.controls}>
        <div className={styles.playback}>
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
            className={styles.playButton}
            variant="text"
            size="small"
            data-action="play"
            onClick={toggle}
            disabled={!total}
            startIcon={<IconifyIcon icon={playing ? 'mdi:pause' : 'mdi:play'} />}
          >
            {t(playing ? 'contests.replay.pause' : 'contests.freeze.auto')}
          </Button>
        </div>
        <div className={styles.timeline}>
          <div className={styles.timelineLabel}>
            <span>{t('contests.freeze.resolved')}</span>
            <strong>
              {progress} <span>/ {total}</span>
            </strong>
          </div>
          <div className={styles.scrubber}>
            <div className={styles.segments} aria-hidden="true">
              {Array.from({ length: segments }, (_, index) => {
                const end = Math.ceil(((index + 1) * total) / segments);
                const start = Math.ceil((index * total) / segments);
                const revealed = plan.steps.slice(start, Math.min(end, progress));
                const gained = revealed.some((item) => item.gained > 0);
                return (
                  <i
                    key={index}
                    data-status={revealed.length ? (gained ? 'gain' : 'seen') : undefined}
                  />
                );
              })}
            </div>
            <Slider
              className={styles.slider}
              aria-label={t('contests.freeze.resolved')}
              min={0}
              max={last || 1}
              value={cursor}
              disabled={!last}
              onChange={(_, value) => go(Number(value), true)}
            />
          </div>
        </div>
        <div className={styles.advance}>
          <span className={styles.speed}>
            <select
              value={speed}
              aria-label={t('contests.freeze.speed')}
              onChange={(e) => setSpeed(Number(e.target.value))}
            >
              <option value={3800}>0.5×</option>
              <option value={1900}>1×</option>
              <option value={950}>2×</option>
            </select>
            <IconifyIcon icon="mdi:chevron-down" />
          </span>
          <Button
            className={styles.next}
            variant="contained"
            data-action="next"
            size="small"
            disabled={done}
            onClick={() => go(cursor + 1)}
            endIcon={<IconifyIcon icon="mdi:arrow-right" />}
          >
            {t(cursor === total || done ? 'contests.freeze.final' : 'contests.freeze.next')}
          </Button>
        </div>
      </footer>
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
        <header className={styles.masthead}>
          <div className={styles.mastInner}>
            <div className={styles.brand}>
              <Logo />
            </div>
            <div className={styles.event}>
              <span>{t('contests.freeze.resolver')}</span>
              <h1 id="resolver-heading">{contest.title}</h1>
            </div>
            <div className={styles.meetInfo}>
              <span className={styles.window}>
                <IconifyIcon icon="mdi:snowflake" />
                {t('contests.freeze.window', { minutes: contest.freezeMinutes })}
              </span>
              {data && (
                <div>
                  {t('contests.freeze.participants', { count: data.rows.length })} ·{' '}
                  {t('contests.freeze.problems', { count: data.problems.length })}
                </div>
              )}
            </div>
            <IconButton size="small" onClick={onClose} aria-label={t('common.close')}>
              <IconifyIcon icon="mdi:close" />
            </IconButton>
          </div>
        </header>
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
