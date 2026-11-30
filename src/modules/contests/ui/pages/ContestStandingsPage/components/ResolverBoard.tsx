import { type CSSProperties, memo, useCallback, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Typography, useMediaQuery } from '@mui/material';
import { getRankColor } from 'app/theme/colors/medals';
import type { ContestProblemEntity } from 'modules/contests/domain/entities/contest-problem.entity';
import type { ContestTypeInfo } from 'modules/contests/domain/entities/contest.entity';
import type { ResolverRow } from 'modules/contests/domain/utils/contestResolver';
import ContestantProblemResultCell from 'modules/contests/ui/shared/components/ContestantProblemResultCell';
import { formatContestPoints } from 'modules/contests/ui/shared/utils/contestType';
import styles from '../dialogs/ContestResolver.module.css';

interface BoardProps {
  rows: ResolverRow[];
  symbols: string[];
  focusId?: number;
  symbol?: string;
  contestType: string;
  typeInfo?: ContestTypeInfo | null;
  problemDetails: ContestProblemEntity[];
  penalty: boolean;
  instant: boolean;
}

const BoardRow = memo(function BoardRow({
  row,
  index,
  symbols,
  active,
  contestType,
  typeInfo,
  problemDetails,
  penalty,
  currentSymbol,
}: Pick<BoardProps, 'symbols' | 'contestType' | 'typeInfo' | 'problemDetails' | 'penalty'> & {
  row: ResolverRow;
  index: number;
  active: boolean;
  currentSymbol?: string;
}) {
  return (
    <div
      role="row"
      data-resolver-row={row.id}
      className={styles.row}
      data-active={active}
      style={{ transform: `translateY(${index * 100}%)` }}
    >
      <Typography
        component="span"
        role="cell"
        variant="body2"
        fontWeight={700}
        color={getRankColor(row.rank)}
      >
        {row.rank}
      </Typography>
      <div role="cell" className={styles.name} title={row.fullName || row.name}>
        <span data-resolver-name>{row.name}</span>
        {row.fullName && row.fullName !== row.name && <small>{row.fullName}</small>}
      </div>
      <Typography
        component="span"
        role="cell"
        variant="body2"
        fontWeight={700}
        color="primary.main"
      >
        {formatContestPoints(row.points)}
      </Typography>
      {penalty && (
        <Typography component="span" role="cell" variant="caption" color="text.secondary">
          {row.penalties}
        </Typography>
      )}
      {symbols.map((symbol) => {
        const info = row.cells[symbol];
        const status = info?.pendingCount
          ? 'pending'
          : info?.points || info?.firstAcceptedTime
            ? 'scored'
            : info?.attemptsCount
              ? 'tried'
              : 'empty';
        return (
          <div
            key={symbol}
            role="cell"
            className={styles.cell}
            data-state={status}
            data-selected={active && symbol === currentSymbol}
          >
            {info && status !== 'empty' ? (
              <ContestantProblemResultCell
                contestType={contestType}
                typeInfo={typeInfo}
                rowType="official"
                info={info}
                problem={problemDetails.find((p) => p.symbol === symbol)}
              />
            ) : (
              <span aria-hidden="true" className={styles.empty}>
                ·
              </span>
            )}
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
  contestType,
  typeInfo,
  problemDetails,
  penalty,
  instant,
}: BoardProps) {
  const { t } = useTranslation();
  const viewport = useRef<HTMLDivElement>(null);
  const rowIndex = rows.findIndex((row) => row.id === focusId);
  const compact = useMediaQuery('(max-width:650px)');
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const rowHeight = compact ? 44 : 52;
  const [range, setRange] = useState(() => ({
    first: Math.max(0, rowIndex - 20),
    last: Math.max(22, rowIndex + 20),
  }));
  const updateRange = useCallback(() => {
    const pane = viewport.current;
    if (!pane) return;
    const first = Math.max(0, Math.floor(pane.scrollTop / rowHeight) - 5);
    const last = Math.ceil((pane.scrollTop + pane.clientHeight) / rowHeight) + 5;
    setRange((previous) =>
      previous.first === first && previous.last === last ? previous : { first, last },
    );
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
    if (!pane || rowIndex < 0) return;
    let left = symbol ? pane.scrollLeft : 0;
    const column = pane.querySelector<HTMLElement>('[data-column-active="true"]');
    if (column && pane.scrollWidth > pane.clientWidth) {
      const columnBounds = column.getBoundingClientRect();
      const bounds = pane.getBoundingClientRect();
      const name = pane.querySelector<HTMLElement>('[role="columnheader"]:nth-child(2)');
      const pinned = compact && name ? name.getBoundingClientRect().right : bounds.left;
      if (columnBounds.right > bounds.right) left += columnBounds.right - bounds.right + 10;
      else if (columnBounds.left < pinned) left -= pinned - columnBounds.left + 10;
    }
    pane.scrollTo({
      top: Math.max(0, (rowIndex + 0.5) * rowHeight - (pane.clientHeight - 38) / 2),
      left,
      behavior: instant || reducedMotion ? 'instant' : 'smooth',
    });
    // An instant jump must populate the destination before the browser's first scroll event.
    if (instant || reducedMotion) updateRange();
  }, [compact, instant, reducedMotion, rowIndex, rowHeight, symbol, updateRange]);
  const grid = `var(--rank-width) minmax(var(--name-width), 2.8fr) 52px ${penalty ? '66px' : ''} repeat(${Math.max(1, symbols.length)}, minmax(42px, 1fr))`;
  return (
    <div
      className={styles.boardScroll}
      ref={viewport}
      data-instant={instant}
      role="region"
      aria-label={t('contests.tabs.standings')}
    >
      <div
        role="table"
        aria-rowcount={rows.length + 1}
        className={styles.board}
        style={
          {
            '--grid': grid,
            '--row-height': rowHeight + 'px',
            minWidth: (compact ? 212 : 306) + (penalty ? 66 : 0) + 42 * symbols.length,
          } as CSSProperties
        }
      >
        <div role="row" className={styles.tableHead}>
          <span role="columnheader">#</span>
          <span role="columnheader" className={styles.name}>
            {t('contests.standings.contestant')}
          </span>
          <span role="columnheader">{t('contests.standings.points')}</span>
          {penalty && <span role="columnheader">{t('contests.standings.penalties')}</span>}
          {symbols.map((s) => (
            <span
              role="columnheader"
              key={s}
              data-column-active={s === symbol}
              title={problemDetails.find((p) => p.symbol === s)?.problem.title}
            >
              {s}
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
                  problemDetails={problemDetails}
                  penalty={penalty}
                />
              ),
          )}
        </div>
      </div>
    </div>
  );
}
