import {
  type CSSProperties,
  memo,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { Avatar, useMediaQuery } from '@mui/material';
import { getRankColor } from 'app/theme/colors/medals';
import type { ContestProblemEntity } from 'modules/contests/domain/entities/contest-problem.entity';
import type { ContestTypeInfo } from 'modules/contests/domain/entities/contest.entity';
import type { ResolverRow } from 'modules/contests/domain/utils/contestResolver';
import ContestantProblemResultCell from 'modules/contests/ui/shared/components/ContestantProblemResultCell';
import ContestantView from 'modules/contests/ui/shared/components/ContestantView';
import StandingsScore from 'modules/contests/ui/shared/components/StandingsScore';
import styles from '../dialogs/ContestResolver.module.css';

type Motion = 'quiet' | 'opening' | 'result' | 'move';
interface BoardProps {
  rows: ResolverRow[];
  symbols: string[];
  focusId?: number;
  symbol?: string;
  anchorIndex: number;
  contestType: string;
  typeInfo?: ContestTypeInfo | null;
  problemDetails: ContestProblemEntity[];
  penalty: boolean;
  instant: boolean;
  onFocusReady: () => void;
  motion: Motion;
}
export type ResolverMotion = Motion;

const BoardRow = memo(function BoardRow({
  row,
  index,
  symbols,
  active,
  contestType,
  typeInfo,
  problems,
  penalty,
  currentSymbol,
  motion,
}: Pick<BoardProps, 'symbols' | 'contestType' | 'typeInfo' | 'penalty' | 'motion'> & {
  row: ResolverRow;
  index: number;
  active: boolean;
  currentSymbol?: string;
  problems: Map<string, ContestProblemEntity>;
}) {
  return (
    <div
      role="row"
      aria-rowindex={index + 2}
      data-resolver-row={row.id}
      data-active={active}
      className={styles.row}
      style={{ transform: `translateY(${index * 100}%)` }}
    >
      <span
        role="cell"
        className={styles.rank}
        style={{ color: getRankColor(row.rank, 'var(--muted)') }}
      >
        {row.rank}
      </span>
      <div
        role="cell"
        className={styles.name}
        data-resolver-name={row.name}
        title={row.fullName || row.name}
      >
        <Avatar
          className={styles.rowAvatar}
          src={row.avatar || undefined}
          alt=""
          imgProps={{ loading: 'lazy' }}
        >
          {row.name
            .replace(/^[^\p{L}\p{N}]+/u, '')
            .slice(0, 1)
            .toLocaleUpperCase()}
        </Avatar>
        <ContestantView
          contestant={{ username: row.name, userFullName: row.fullName }}
          disablePopover
          showRating={false}
        />
      </div>
      <div
        role="cell"
        className={styles.score}
        data-points={row.points}
        data-penalties={row.penalties}
      >
        <StandingsScore points={row.points} penalties={penalty ? row.penalties : undefined} />
      </div>
      {symbols.map((symbol) => {
        const info = row.cells[symbol];
        const state = info?.pendingCount
          ? 'pending'
          : info?.points || info?.firstAcceptedTime
            ? 'scored'
            : info?.attemptsCount
              ? 'tried'
              : 'empty';
        const selected = active && symbol === currentSymbol;
        return (
          <div
            key={symbol}
            role="cell"
            className={styles.cell}
            data-state={state}
            data-selected={selected}
            data-motion={selected ? motion : 'quiet'}
          >
            <div className={styles.cellFace}>
              {info && state !== 'empty' ? (
                <ContestantProblemResultCell
                  contestType={contestType}
                  typeInfo={typeInfo}
                  rowType="official"
                  info={info}
                  problem={problems.get(symbol)}
                />
              ) : (
                <span className={styles.empty} aria-hidden="true">
                  ·
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
});

export default function ResolverBoard({
  rows,
  symbols,
  focusId,
  symbol,
  anchorIndex,
  contestType,
  typeInfo,
  problemDetails,
  penalty,
  instant,
  onFocusReady,
  motion,
}: BoardProps) {
  const { t } = useTranslation();
  const viewport = useRef<HTMLDivElement>(null);
  const compact = useMediaQuery('(max-width:650px)');
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const rowHeight = compact ? 46 : 56;
  const headerHeight = compact ? 41 : 52;
  const [range, setRange] = useState(() => ({
    first: Math.max(0, anchorIndex - 20),
    last: Math.max(22, anchorIndex + 20),
  }));
  const problems = useMemo(
    () => new Map(problemDetails.map((p) => [p.symbol, p])),
    [problemDetails],
  );
  const totals = useMemo(
    () =>
      symbols.map((key) => {
        let scored = 0,
          pending = 0;
        for (const row of rows) {
          const cell = row.cells[key];
          if (cell?.points || cell?.firstAcceptedTime) scored++;
          if (cell?.pendingCount) pending++;
        }
        return { scored, pending };
      }),
    [rows, symbols],
  );
  const updateRange = useCallback(() => {
    const pane = viewport.current;
    if (!pane) return;
    const first = Math.max(0, Math.floor(pane.scrollTop / rowHeight) - 5);
    const last = Math.ceil((pane.scrollTop + pane.clientHeight) / rowHeight) + 5;
    setRange((prev) => (prev.first === first && prev.last === last ? prev : { first, last }));
  }, [rowHeight]);
  useLayoutEffect(() => {
    const pane = viewport.current;
    if (!pane) return;
    const resize = new ResizeObserver(updateRange);
    resize.observe(pane);
    pane.addEventListener('scroll', updateRange, { passive: true });
    return () => {
      resize.disconnect();
      pane.removeEventListener('scroll', updateRange);
    };
  }, [updateRange]);
  useLayoutEffect(() => {
    const pane = viewport.current;
    if (!pane || anchorIndex < 0) return;
    const height = pane.clientHeight - headerHeight;
    const target = (anchorIndex + 0.5) * rowHeight;
    const offset = target - pane.scrollTop;
    // Follow the slot where the reveal started. The moving team is free to leave the viewport.
    const top =
      offset < height * 0.22 || offset > height * 0.84
        ? Math.max(0, target - height * 0.63)
        : pane.scrollTop;
    let left = symbol ? pane.scrollLeft : 0;
    const column = pane.querySelector<HTMLElement>('[data-column-active="true"]');
    if (column && pane.scrollWidth > pane.clientWidth) {
      const bounds = pane.getBoundingClientRect(),
        cell = column.getBoundingClientRect();
      const name = pane.querySelector<HTMLElement>('[role=columnheader]:nth-child(2)');
      const pinned = compact && name ? name.getBoundingClientRect().right : bounds.left;
      if (cell.right > bounds.right) left += cell.right - bounds.right + 8;
      else if (cell.left < pinned) left -= pinned - cell.left + 8;
    }
    const destination = {
      top: Math.max(0, Math.min(top, pane.scrollHeight - pane.clientHeight)),
      left: Math.max(0, Math.min(left, pane.scrollWidth - pane.clientWidth)),
    };
    const arrived = () =>
      Math.abs(pane.scrollTop - destination.top) <= 1 &&
      Math.abs(pane.scrollLeft - destination.left) <= 1;
    if (instant || reduced || arrived()) {
      pane.scrollTo({ ...destination, behavior: 'instant' });
      updateRange();
      onFocusReady();
      return;
    }
    pane.scrollTo({ ...destination, behavior: 'smooth' });
    const start = performance.now();
    let request: number;
    const check = (now: number) => {
      if (!arrived() && now - start < 900) {
        request = requestAnimationFrame(check);
        return;
      }
      // Recover the target if native smooth scrolling is interrupted.
      if (!arrived()) pane.scrollTo({ ...destination, behavior: 'instant' });
      updateRange();
      onFocusReady();
    };
    request = requestAnimationFrame(check);
    return () => cancelAnimationFrame(request);
  }, [
    anchorIndex,
    compact,
    headerHeight,
    instant,
    onFocusReady,
    reduced,
    rowHeight,
    symbol,
    updateRange,
  ]);
  const grid = `var(--rank-width) minmax(var(--name-width), 3.7fr) var(--score-width) repeat(${Math.max(1, symbols.length)}, minmax(43px,1fr))`;
  return (
    <div
      ref={viewport}
      className={styles.boardScroll}
      data-resolver-viewport
      data-anchor-index={anchorIndex}
      data-instant={instant || reduced}
      role="region"
      aria-label={t('contests.tabs.standings')}
    >
      <div
        role="table"
        aria-rowcount={rows.length + 1}
        aria-colcount={3 + symbols.length}
        className={styles.board}
        style={
          {
            '--grid': grid,
            '--row-height': rowHeight + 'px',
            '--head-height': headerHeight + 'px',
            minWidth: (compact ? 210 : 348) + symbols.length * 43,
          } as CSSProperties
        }
      >
        <div role="row" className={styles.tableHead}>
          <span role="columnheader">#</span>
          <span role="columnheader" className={styles.name}>
            {t('contests.standings.contestant')}
          </span>
          <span role="columnheader">{t('contests.standings.points')}</span>
          {symbols.map((s, i) => (
            <span
              role="columnheader"
              key={s}
              className={styles.problemHead}
              data-column-active={s === symbol}
              title={[problems.get(s)?.problem.title, t('contests.freeze.columnTotals', totals[i])]
                .filter(Boolean)
                .join(' · ')}
            >
              <b>{s}</b>
              <small aria-label={t('contests.freeze.columnTotals', totals[i])}>
                <span>✓ {totals[i].scored}</span>
                {totals[i].pending > 0 && <i>? {totals[i].pending}</i>}
              </small>
            </span>
          ))}
        </div>
        <div role="rowgroup" className={styles.rowArea} style={{ height: rows.length * rowHeight }}>
          {rows.map(
            (row, index) =>
              (row.id === focusId || (index >= range.first && index < range.last)) && (
                <BoardRow
                  key={row.id}
                  row={row}
                  index={index}
                  symbols={symbols}
                  active={row.id === focusId}
                  currentSymbol={row.id === focusId ? symbol : undefined}
                  contestType={contestType}
                  typeInfo={typeInfo}
                  problems={problems}
                  penalty={penalty}
                  motion={row.id === focusId ? motion : 'quiet'}
                />
              ),
          )}
        </div>
      </div>
    </div>
  );
}
