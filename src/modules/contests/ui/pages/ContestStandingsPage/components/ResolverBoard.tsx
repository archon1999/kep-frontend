import { type CSSProperties, memo, useLayoutEffect, useRef, useState } from 'react';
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
      <Typography
        component="span"
        role="cell"
        variant="subtitle2"
        noWrap
        className={styles.name}
        title={row.name}
      >
        {row.name}
      </Typography>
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
      {symbols.map((symbol) => (
        <div
          key={symbol}
          role="cell"
          className={styles.cell}
          data-selected={active && symbol === currentSymbol}
        >
          <ContestantProblemResultCell
            contestType={contestType}
            typeInfo={typeInfo}
            rowType="official"
            info={row.cells[symbol]}
            problem={problemDetails.find((p) => p.symbol === symbol)}
          />
        </div>
      ))}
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
  const [range, setRange] = useState({ first: 0, last: 22 });
  useLayoutEffect(() => {
    const pane = viewport.current;
    if (!pane) return;
    const update = () => {
      const first = Math.max(0, Math.floor(pane.scrollTop / rowHeight) - 5);
      const last = Math.ceil((pane.scrollTop + pane.clientHeight) / rowHeight) + 5;
      setRange((prev) => (prev.first === first && prev.last === last ? prev : { first, last }));
    };
    update();
    const resize = new ResizeObserver(update);
    resize.observe(pane);
    pane.addEventListener('scroll', update, { passive: true });
    return () => {
      resize.disconnect();
      pane.removeEventListener('scroll', update);
    };
  }, [rowHeight]);
  useLayoutEffect(() => {
    const pane = viewport.current;
    if (!pane || rowIndex < 0) return;
    pane.scrollTo({
      top: Math.max(0, (rowIndex + 0.5) * rowHeight - (pane.clientHeight - 38) / 2),
      behavior: instant || reducedMotion ? 'instant' : 'smooth',
    });
  }, [instant, reducedMotion, rowIndex, rowHeight]);
  const grid = `44px minmax(140px, 2.2fr) 48px ${penalty ? '64px' : ''} repeat(${Math.max(1, symbols.length)}, minmax(43px, 1fr))`;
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
            minWidth: 244 + (penalty ? 64 : 0) + 43 * symbols.length,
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
