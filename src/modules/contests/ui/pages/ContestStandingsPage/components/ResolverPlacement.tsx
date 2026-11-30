import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { Avatar } from '@mui/material';
import { getRankColor } from 'app/theme/colors/medals';
import type { ResolverRow } from 'modules/contests/domain/utils/contestResolver';
import { formatContestPoints } from 'modules/contests/ui/shared/utils/contestType';
import styles from '../dialogs/ContestResolver.module.css';

type Props = {
  row: ResolverRow;
  penalties: boolean;
  duration: number;
};

export default function ResolverPlacement({ row, penalties, duration }: Props) {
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
