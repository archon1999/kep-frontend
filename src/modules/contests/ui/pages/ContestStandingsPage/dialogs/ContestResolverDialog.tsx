import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, CircularProgress, Dialog } from '@mui/material';
import { useContestResolver } from 'modules/contests/application/queries';
import type { ContestDetail } from 'modules/contests/domain/entities/contest-detail.entity';
import type { ResolverData } from 'modules/contests/domain/entities/contest-resolver.types';
import { buildResolver, resolverBoardAt } from 'modules/contests/domain/utils/contestResolver';
import {
  contestHasPenalties,
  formatContestPoints,
  isAcmStyle,
} from 'modules/contests/ui/shared/utils/contestType';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import ResolverBoard from '../components/ResolverBoard';
import styles from './ContestResolver.module.css';

function Ceremony({ contest, data }: { contest: ContestDetail; data: ResolverData }) {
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
  const acm = isAcmStyle(contest.type);
  const scored = Boolean(step && (step.gained > 0 || (acm && step.result.firstAcceptedTime)));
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
  const rankLabel = t('contests.standings.place');
  return (
    <div
      className={styles.ceremony}
      data-resolver-cursor={cursor}
      data-resolver-total={total}
      data-resolver-done={done}
    >
      <div className={styles.summary}>
        <div className={styles.summaryLeft}>
          <span className={styles.status} data-done={done}>
            <i />
            {t(done ? 'contests.freeze.final' : 'contests.freeze.frozen')}
          </span>
          <span>{t('contests.freeze.window', { minutes: contest.freezeMinutes })}</span>
        </div>
        <div>{t('contests.freeze.participants', { count: board.length })}</div>
      </div>
      <div className={styles.main}>
        <aside
          className={styles.spotlight}
          data-phase={done ? 'final' : !step ? 'pending' : scored ? 'solved' : 'miss'}
          aria-live={playing ? 'off' : 'polite'}
        >
          <div className={styles.eyebrow}>
            {t(done ? 'contests.freeze.final' : 'contests.freeze.problem')}
          </div>
          <div key={done ? 'final' : `${cursor}-${symbol}`} className={styles.emblem}>
            {done ? <IconifyIcon icon="mdi:trophy-outline" /> : symbol}
          </div>
          <div className={styles.result} key={`status-${cursor}`}>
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
            {t(
              done
                ? 'contests.freeze.complete'
                : !step
                  ? 'contests.freeze.pending'
                  : scored
                    ? 'contests.freeze.scored'
                    : 'contests.freeze.noGain',
            )}
          </div>
          <div className={styles.focusName}>{focus?.name}</div>
          <div className={styles.metrics}>
            <div>
              <span>{rankLabel}</span>
              <strong>
                {step && step.fromRank !== step.toRank && <small>#{step.fromRank} → </small>}#
                {focus?.rank}
              </strong>
            </div>
            <div>
              <span>{pointLabel}</span>
              <strong>
                {formatContestPoints(focus?.points ?? 0)}
                {step && step.gained > 0 && <sup>+{formatContestPoints(step.gained)}</sup>}
              </strong>
            </div>
          </div>
          <div className={styles.legend}>
            <span>
              <i data-tone="pending" />
              {t('contests.freeze.pending')}
            </span>
            <span>
              <i data-tone="solved" />
              {t('contests.freeze.scored')}
            </span>
          </div>
        </aside>
        <section className={styles.standings}>
          <div className={styles.boardTitle}>
            <h2>{t('contests.tabs.standings')}</h2>
            <span>{t('contests.freeze.problems', { count: data.problems.length })}</span>
          </div>
          <ResolverBoard
            rows={board}
            symbols={data.problems}
            focusId={focusId}
            symbol={done ? undefined : symbol}
            acm={acm}
            penalty={contestHasPenalties(contest.type, contest.typeInfo)}
            instant={instant || !cursor}
          />
        </section>
      </div>
      <footer className={styles.controls}>
        <div className={styles.progressLine}>
          <span>{t('contests.freeze.resolved')}</span>
          <strong>
            {progress} / {total}
          </strong>
        </div>
        <input
          className={styles.seek}
          type="range"
          min={0}
          max={last}
          value={cursor}
          disabled={!last}
          aria-label={t('contests.freeze.resolved')}
          onChange={(e) => go(Number(e.target.value), true)}
          style={{ backgroundSize: `${last ? (cursor / last) * 100 : 100}% 100%` }}
        />
        <div className={styles.toolbar}>
          <div className={styles.playback}>
            <button
              onClick={() => go(0, true)}
              disabled={!cursor}
              title={t('contests.freeze.restart')}
              aria-label={t('contests.freeze.restart')}
            >
              <IconifyIcon icon="mdi:restart" />
            </button>
            <button
              onClick={() => go(cursor - 1)}
              disabled={!cursor}
              title={t('contests.freeze.back')}
              aria-label={t('contests.freeze.back')}
            >
              <IconifyIcon icon="mdi:skip-previous" />
            </button>
            <button data-action="play" onClick={toggle} disabled={!total}>
              <IconifyIcon icon={playing ? 'mdi:pause' : 'mdi:play'} />
              {t(playing ? 'contests.replay.pause' : 'contests.freeze.auto')}
            </button>
            <label>
              <select
                aria-label={t('contests.freeze.speed')}
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
              >
                <option value={3800}>0.5×</option>
                <option value={1900}>1×</option>
                <option value={950}>2×</option>
              </select>
            </label>
          </div>
          <button
            className={styles.next}
            data-action="next"
            onClick={() => go(cursor + 1)}
            disabled={done}
          >
            {t(cursor === total ? 'contests.freeze.final' : 'contests.freeze.next')}
            <IconifyIcon icon="mdi:arrow-right" />
          </button>
        </div>
      </footer>
    </div>
  );
}

export default function ContestResolverDialog({
  contest,
  onClose,
}: {
  contest: ContestDetail;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const { data, error, mutate } = useContestResolver(contest.id);
  return (
    <Dialog open fullScreen onClose={onClose} aria-labelledby="resolver-heading">
      <div className={styles.stage}>
        <header className={styles.header}>
          <img src="/logo.svg" alt="KEP.uz" width="46" height="46" />
          <div>
            <div className={styles.eyebrow}>{t('contests.freeze.resolver')}</div>
            <h1 id="resolver-heading">{contest.title}</h1>
          </div>
          <button className={styles.close} onClick={onClose} aria-label={t('common.close')}>
            <IconifyIcon icon="mdi:close" />
          </button>
        </header>
        {error ? (
          <Alert
            severity="error"
            action={<button onClick={() => void mutate()}>{t('common.retry')}</button>}
          >
            {t('contests.freeze.error')}
          </Alert>
        ) : !data ? (
          <div className={styles.loading}>
            <CircularProgress aria-label={t('common.loading')} />
          </div>
        ) : (
          <Ceremony contest={contest} data={data} />
        )}
      </div>
    </Dialog>
  );
}
