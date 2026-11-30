import { memo, useLayoutEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import type { ContestProblemInfo } from 'modules/contests/domain/entities/contest-problem.entity';
import type { ResolverRow } from 'modules/contests/domain/utils/contestResolver';
import { formatContestPoints } from 'modules/contests/ui/shared/utils/contestType';
import styles from '../dialogs/ContestResolver.module.css';

function compactCell(cell: ContestProblemInfo | undefined, acm: boolean) {
  if (!cell) return '·';
  if (cell.pendingCount) return '?' + cell.pendingCount;
  if (!acm && cell.points) return formatContestPoints(cell.points);
  if (cell.firstAcceptedTime) return cell.attemptsCount ? '+' + cell.attemptsCount : '+';
  return cell.attemptsCount ? '−' + cell.attemptsCount : '·';
}

const BoardRow = memo(function BoardRow({
  row,
  index,
  symbols,
  active,
  acm,
  penalty,
  currentSymbol,
}: {
  row: ResolverRow;
  index: number;
  symbols: string[];
  active: boolean;
  acm: boolean;
  penalty: boolean;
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
      <span role="cell" className={styles.rank}>
        {row.rank}
      </span>
      <span role="cell" className={styles.name} title={row.name}>
        {row.name}
      </span>
      <span role="cell" className={styles.total}>
        {formatContestPoints(row.points)}
      </span>
      {penalty && (
        <span role="cell" className={styles.penalty}>
          {row.penalties}
        </span>
      )}
      {symbols.map((symbol) => {
        const cell = row.cells[symbol];
        const tone = cell?.pendingCount
          ? 'pending'
          : cell?.firstAcceptedTime || cell?.points
            ? 'solved'
            : cell?.attemptsCount
              ? 'miss'
              : 'empty';
        return (
          <span
            key={symbol}
            role="cell"
            data-tone={tone}
            data-selected={active && symbol === currentSymbol}
            className={styles.cell}
          >
            {compactCell(cell, acm)}
          </span>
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
  acm,
  penalty,
  instant,
}: {
  rows: ResolverRow[];
  symbols: string[];
  focusId?: number;
  symbol?: string;
  acm: boolean;
  penalty: boolean;
  instant: boolean;
}) {
  const { t } = useTranslation();
  const viewport = useRef<HTMLDivElement>(null);
  const rowIndex = rows.findIndex((row) => row.id === focusId);
  useLayoutEffect(() => {
    const pane = viewport.current;
    if (!pane || rowIndex < 0) return;
    const height = parseFloat(getComputedStyle(pane).getPropertyValue('--row-height'));
    pane.scrollTo({
      top: Math.max(0, (rowIndex + 0.5) * height - (pane.clientHeight - 38) / 2),
      behavior:
        instant || window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'instant'
          : 'smooth',
    });
  }, [instant, rowIndex]);
  const grid = `44px minmax(125px, 1fr) 48px ${penalty ? '52px' : ''} repeat(${Math.max(1, symbols.length)}, minmax(32px, 1fr))`;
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
        className={styles.board}
        style={
          {
            '--grid': grid,
            minWidth: 230 + (penalty ? 52 : 0) + 34 * symbols.length,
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
            <span role="columnheader" key={s}>
              {s}
            </span>
          ))}
        </div>
        <div
          role="rowgroup"
          className={styles.rowArea}
          style={{ height: `calc(${rows.length} * var(--row-height))` }}
        >
          {rows.map((row, index) => (
            <BoardRow
              key={row.id}
              row={row}
              index={index}
              symbols={symbols}
              active={row.id === focusId}
              currentSymbol={row.id === focusId ? symbol : undefined}
              acm={acm}
              penalty={penalty}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
