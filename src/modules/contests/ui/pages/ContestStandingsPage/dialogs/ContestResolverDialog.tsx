import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  IconButton,
  Slider,
  useMediaQuery,
} from '@mui/material';
import { useContestResolver } from 'modules/contests/application/queries';
import type { ContestDetail } from 'modules/contests/domain/entities/contest-detail.entity';
import type { ContestProblemEntity } from 'modules/contests/domain/entities/contest-problem.entity';
import type { ResolverData } from 'modules/contests/domain/entities/contest-resolver.types';
import { buildResolver, resolverBoardAt } from 'modules/contests/domain/utils/contestResolver';
import { contestHasPenalties } from 'modules/contests/ui/shared/utils/contestType';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import Logo from 'shared/components/common/Logo';
import ResolverBoard, { type ResolverMotion } from '../components/ResolverBoard';
import ResolverPlacement from '../components/ResolverPlacement';
import { useStandingsPresentation } from '../components/useStandingsPresentation';
import styles from './ContestResolver.module.css';

type Position = { index: number; intent: 'forward' | 'back' | 'seek' };
type Presentation = ReturnType<typeof useStandingsPresentation>;

function Ceremony({
  contest,
  data,
  problemDetails,
  presentation,
}: {
  contest: ContestDetail;
  data: ResolverData;
  problemDetails: ContestProblemEntity[];
  presentation: Presentation;
}) {
  const { t } = useTranslation();
  const plan = useMemo(() => buildResolver(data), [data]);
  const [position, setPosition] = useState<Position>({ index: 0, intent: 'seek' });
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1900);
  const [animation, setAnimation] = useState<{ position: Position; phase: 'result' | 'move' }>();
  const [hiddenCard, setHiddenCard] = useState<Position>();
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const total = plan.steps.length;
  const last = plan.frames.length ? plan.frames.length + 1 : 0;
  const done = position.index === last;
  const frame = plan.frames[position.index - 1];
  const progress = frame?.revealed ?? (done ? total : 0);
  const step = frame?.kind === 'reveal' ? plan.steps[progress - 1] : undefined;
  const animated = Boolean(step && position.intent === 'forward' && !reduced);
  const motion: ResolverMotion = animated
    ? animation?.position === position
      ? animation.phase
      : 'opening'
    : 'quiet';
  const after = useMemo(
    () => resolverBoardAt(plan.initial, plan.steps, progress),
    [plan, progress],
  );
  const before = useMemo(
    () => (animated ? resolverBoardAt(plan.initial, plan.steps, progress - 1) : after),
    [plan, progress, animated, after],
  );
  const board = useMemo(() => {
    if (motion === 'opening') return before;
    if (motion !== 'result' || !step) return after;
    const changed = after.find((r) => r.id === step.id)!;
    return before.map((r) => (r.id === changed.id ? { ...changed, rank: r.rank } : r));
  }, [before, after, motion, step]);
  const focus = frame ?? (!done ? plan.frames[0] : undefined);
  const focusId = focus?.id ?? board[0]?.id;
  const anchor = focus?.anchorIndex ?? 0;
  const symbol = focus?.kind === 'reveal' ? plan.steps[focus.revealed - 1].symbol : undefined;
  const placing = frame?.kind === 'place';
  const placement = placing ? after.find((r) => r.id === frame.id) : undefined;
  const hasPenalties = contestHasPenalties(contest.type, contest.typeInfo);
  const cardDuration = playing ? Math.max(1850, speed * 1.25) : 3500;
  const eventCount = plan.frames.length;
  const announced = Math.min(position.index, eventCount) - progress;
  const pointer = useRef<{ x: number; y: number } | undefined>(undefined);
  const { active, controls, enter, leave, showControls, hideControls } = presentation;
  const go = useCallback(
    (index: number, intent: Position['intent']) => {
      setPlaying(false);
      setPosition({ index: Math.max(0, Math.min(last, index)), intent });
    },
    [last],
  );
  const toggle = useCallback(() => {
    if (!last) return;
    if (done) setPosition({ index: 0, intent: 'seek' });
    setPlaying((value) => !value);
  }, [done, last]);

  useEffect(() => {
    if (!animated) return;
    const result = window.setTimeout(() => setAnimation({ position, phase: 'result' }), 310);
    const move = window.setTimeout(() => setAnimation({ position, phase: 'move' }), 600);
    return () => {
      window.clearTimeout(result);
      window.clearTimeout(move);
    };
  }, [animated, position]);
  useEffect(() => {
    if (!placing) return;
    const timer = window.setTimeout(() => setHiddenCard(position), cardDuration);
    return () => window.clearTimeout(timer);
  }, [placing, position, cardDuration]);
  useEffect(() => {
    if (!playing) return;
    const delay = frame?.kind === 'place' ? cardDuration + 140 : Math.max(1280, speed);
    const timer = window.setTimeout(() => {
      const next = Math.min(last, position.index + 1);
      setPosition({ index: next, intent: 'forward' });
      if (next === last) setPlaying(false);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [playing, position, frame, last, speed, cardDuration]);
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        (event.target instanceof HTMLElement &&
          event.target.closest('input, select, textarea, [contenteditable=true]'))
      )
        return;
      if (event.key === 'ArrowRight') go(position.index + 1, 'forward');
      else if (event.key === 'ArrowLeft') go(position.index - 1, 'back');
      else if (event.key === 'Home') go(0, 'seek');
      else if (event.key.toLowerCase() === 'f') {
        if (active) leave();
        else enter();
      } else if (
        event.code === 'Space' &&
        !(event.target instanceof HTMLElement && event.target.closest('button'))
      )
        toggle();
      else return;
      event.preventDefault();
    };
    const hidden = () => {
      if (document.hidden) setPlaying(false);
    };
    window.addEventListener('keydown', key);
    document.addEventListener('visibilitychange', hidden);
    return () => {
      window.removeEventListener('keydown', key);
      document.removeEventListener('visibilitychange', hidden);
    };
  }, [position.index, go, toggle, active, enter, leave]);
  if (!plan.complete) return <Alert severity="warning">{t('contests.freeze.incomplete')}</Alert>;
  if (!board.length) return <Alert severity="info">{t('contests.replay.empty')}</Alert>;
  const segments = Math.min(eventCount, 64);
  const coming = plan.frames[position.index];
  const nextLabel =
    coming?.kind === 'place'
      ? 'contests.freeze.announcePlace'
      : !coming
        ? 'contests.freeze.final'
        : 'contests.freeze.next';
  return (
    <div
      className={styles.ceremony}
      data-resolver-cursor={progress}
      data-resolver-done={done}
      data-resolver-total={total}
      data-event-index={position.index}
      data-event-total={eventCount}
      data-places-announced={announced}
      data-places-total={plan.initial.length}
      data-event-kind={frame?.kind ?? (done ? 'final' : 'start')}
      data-motion={motion}
    >
      <section
        className={styles.standings}
        aria-label={t('contests.tabs.standings')}
        onPointerDown={(event) => {
          pointer.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerUp={(event) => {
          const origin = pointer.current;
          pointer.current = undefined;
          if (
            active &&
            origin &&
            Math.hypot(event.clientX - origin.x, event.clientY - origin.y) < 8
          ) {
            if (controls) hideControls();
            else showControls();
          }
        }}
      >
        <ResolverBoard
          rows={board}
          symbols={data.problems}
          focusId={focusId}
          symbol={symbol}
          anchorIndex={anchor}
          contestType={contest.type}
          typeInfo={contest.typeInfo}
          problemDetails={problemDetails}
          penalty={hasPenalties}
          instant={position.intent !== 'forward'}
          motion={motion}
        />
        {placement && hiddenCard !== position && (
          <ResolverPlacement
            key={position.index}
            row={placement}
            penalties={hasPenalties}
            duration={cardDuration}
          />
        )}
      </section>
      <footer
        className={styles.controls}
        hidden={active && !controls}
        data-presentation-toolbar
        onPointerDown={active ? showControls : undefined}
        onKeyDown={active ? showControls : undefined}
      >
        <div className={styles.playback}>
          <IconButton
            size="small"
            disabled={!position.index}
            aria-label={t('contests.freeze.restart')}
            title={t('contests.freeze.restart')}
            onClick={() => go(0, 'seek')}
          >
            <IconifyIcon icon="mdi:restart" />
          </IconButton>
          <IconButton
            size="small"
            disabled={!position.index}
            aria-label={t('contests.freeze.back')}
            title={t('contests.freeze.back')}
            onClick={() => go(position.index - 1, 'back')}
          >
            <IconifyIcon icon="mdi:skip-previous" />
          </IconButton>
          <Button
            size="small"
            className={styles.playButton}
            data-action="play"
            onClick={toggle}
            disabled={!eventCount}
            startIcon={<IconifyIcon icon={playing ? 'mdi:pause' : 'mdi:play'} />}
          >
            {t(playing ? 'contests.replay.pause' : 'contests.freeze.auto')}
          </Button>
        </div>
        <div className={styles.timeline}>
          <div className={styles.timelineLabel}>
            <span>
              {t('contests.freeze.placesAnnounced')}{' '}
              <strong>
                {announced} / {plan.initial.length}
              </strong>
            </span>
            {total > 0 && (
              <span>
                {t('contests.freeze.resolved')}{' '}
                <strong>
                  {progress} / {total}
                </strong>
              </span>
            )}
          </div>
          <div className={styles.scrubber}>
            <div className={styles.segments} aria-hidden="true">
              {Array.from({ length: segments }, (_, i) => {
                const start = Math.ceil((i * eventCount) / segments);
                const end = Math.min(Math.ceil(((i + 1) * eventCount) / segments), position.index);
                const seen = plan.frames.slice(start, end);
                return (
                  <i
                    key={i}
                    data-status={
                      seen.length
                        ? seen.some(
                            (f) => f.kind === 'reveal' && plan.steps[f.revealed - 1].gained > 0,
                          )
                          ? 'gain'
                          : 'seen'
                        : undefined
                    }
                  />
                );
              })}
            </div>
            <Slider
              className={styles.slider}
              aria-label={t('contests.freeze.resolver')}
              aria-valuetext={`${t('contests.freeze.placesAnnounced')} ${announced} / ${plan.initial.length}, ${t('contests.freeze.resolved')} ${progress} / ${total}`}
              min={0}
              max={last || 1}
              value={position.index}
              disabled={!eventCount}
              onChange={(_, value) => go(Number(value), 'seek')}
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
          {active && (
            <IconButton
              size="small"
              onClick={leave}
              aria-label={t('contests.freeze.exitPresentation')}
              title={t('contests.freeze.exitPresentation')}
            >
              <IconifyIcon icon="mdi:fullscreen-exit" />
            </IconButton>
          )}
          <Button
            size="small"
            className={styles.next}
            variant="contained"
            data-action="next"
            disabled={done}
            onClick={() => go(position.index + 1, 'forward')}
            endIcon={<IconifyIcon icon="mdi:arrow-right" />}
          >
            {t(nextLabel)}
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
  const presentation = useStandingsPresentation();
  return (
    <Dialog
      open
      fullScreen
      onClose={(_, reason) => {
        if (presentation.active && reason === 'escapeKeyDown') presentation.leave();
        else onClose();
      }}
      aria-label={contest.title}
    >
      <div
        ref={presentation.surface}
        className={styles.stage}
        data-presentation={presentation.active}
        tabIndex={-1}
      >
        <header className={styles.masthead} hidden={presentation.active}>
          <div className={styles.mastInner}>
            <div className={styles.brand}>
              <Logo />
            </div>
            <div className={styles.event}>
              <span>{t('contests.freeze.resolver')}</span>
              <h1>{contest.title}</h1>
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
            {data && (
              <Button
                className={styles.presentationButton}
                variant="outlined"
                size="small"
                onClick={presentation.enter}
                aria-keyshortcuts="F"
                title={t('contests.freeze.presentationHelp')}
                startIcon={<IconifyIcon icon="mdi:fullscreen" />}
              >
                {t('contests.freeze.presentation')}
              </Button>
            )}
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
          <Ceremony
            contest={contest}
            data={data}
            problemDetails={problemDetails}
            presentation={presentation}
          />
        )}
      </div>
    </Dialog>
  );
}
