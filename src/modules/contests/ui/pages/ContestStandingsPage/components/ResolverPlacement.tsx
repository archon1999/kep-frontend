import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { Avatar } from '@mui/material';
import { getRankColor } from 'app/theme/colors/medals';
import type { ResolverRow, Reveal } from 'modules/contests/domain/utils/contestResolver';
import { formatContestPoints } from 'modules/contests/ui/shared/utils/contestType';
import styles from '../dialogs/ContestResolver.module.css';

type Props = {
  row: ResolverRow;
  lastReveal?: Reveal;
  problemTitle?: string;
  penalties: boolean;
  duration: number;
};

export default function ResolverPlacement({
  row,
  lastReveal,
  problemTitle,
  penalties,
  duration,
}: Props) {
  const { t } = useTranslation();
  const initial = row.name
    .replace(/^[^\p{L}\p{N}]+/u, '')
    .slice(0, 1)
    .toLocaleUpperCase();
  return (
    <div
      className={styles.spotlight}
      data-resolver-placement={row.id}
      role="status"
      style={
        {
          '--place-color': getRankColor(row.rank, 'var(--brand)'),
          '--place-duration': duration + 'ms',
        } as CSSProperties
      }
    >
      <div className={styles.placeCard}>
        <div className={styles.placeRank}>
          <span>{t('contests.freeze.finalPlace')}</span>
          <div>
            <strong>{row.rank}</strong>
          </div>
        </div>
        <div className={styles.placeBody}>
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
          <div className={styles.placeTotals}>
            <span>
              <b>{formatContestPoints(row.points)}</b> {t('contests.standings.points')}
            </span>
            {penalties && (
              <span>
                <b>{row.penalties}</b> {t('contests.standings.penalties')}
              </span>
            )}
          </div>
          {lastReveal && (
            <div className={styles.lastProblem}>
              <b>{lastReveal.symbol}</b>
              <span>{problemTitle || t('contests.freeze.problem')}</span>
              {lastReveal.gained > 0 && <em>+{formatContestPoints(lastReveal.gained)}</em>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
