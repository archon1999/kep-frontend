import { type CSSProperties, useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Avatar } from '@mui/material';
import { getRankColor } from 'app/theme/colors/medals';
import type { ResolverRow } from 'modules/contests/domain/utils/contestResolver';
import { formatContestPoints } from 'modules/contests/ui/shared/utils/contestType';
import styles from '../dialogs/ContestResolver.module.css';

type Props = {
  row: ResolverRow;
  penalties: boolean;
  closing: boolean;
  onPresented: () => void;
};

export default function ResolverPlacement({ row, penalties, closing, onPresented }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = panel.current;
    if (!element) return;
    let active = true;
    let paint = 0;
    // Start the reading time after the entrance and a painted frame, even if
    // rendering was busy while the board scrolled to this contestant.
    const allowPaint = () => {
      if (!active) return;
      paint = requestAnimationFrame(() => {
        paint = requestAnimationFrame(() => {
          if (active) onPresented();
        });
      });
    };
    const entrance = element.getAnimations?.() ?? [];
    if (entrance.length) void Promise.allSettled(entrance.map((a) => a.finished)).then(allowPaint);
    else allowPaint();
    return () => {
      active = false;
      cancelAnimationFrame(paint);
    };
  }, [onPresented]);
  const { t } = useTranslation();
  const initial = row.name
    .replace(/^[^\p{L}\p{N}]+/u, '')
    .slice(0, 1)
    .toLocaleUpperCase();

  return (
    <div
      className={styles.spotlight}
      data-resolver-placement={row.id}
      data-closing={closing}
      role="status"
      style={
        {
          '--place-color': getRankColor(row.rank, 'var(--brand)'),
        } as CSSProperties
      }
    >
      <div className={styles.placeCard} ref={panel}>
        <div className={styles.placeIdentity}>
          <div className={styles.photoFrame}>
            <Avatar src={row.avatar || undefined} alt="">
              {initial}
            </Avatar>
          </div>
          <div className={styles.placePerson}>
            <h2>{row.name}</h2>
            {row.fullName && row.fullName !== row.name && <p>{row.fullName}</p>}
          </div>
        </div>
        <dl className={styles.placeStats}>
          <div className={styles.placeRank}>
            <dt>{t('contests.freeze.finalPlace')}</dt>
            <dd>
              <strong>{row.rank}</strong>
            </dd>
          </div>
          <div className={styles.placeScore}>
            <dt>
              {t('contests.standings.points')}
              {penalties && ` (${t('contests.standings.penalties')})`}
            </dt>
            <dd data-placement-score>
              {formatContestPoints(row.points)}
              {penalties && (
                <>
                  {' '}
                  <span className={styles.placePenalty}>({row.penalties})</span>
                </>
              )}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
