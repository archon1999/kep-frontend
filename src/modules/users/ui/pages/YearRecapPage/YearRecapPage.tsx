import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { Button } from '@mui/material';
import { useAuth } from 'app/providers/AuthProvider';
import { getResourceByUsername, resources } from 'app/routes/resources';
import { useYearRecap } from 'modules/users/application/useYearRecap';
import type { YearRecap } from 'modules/users/domain/entities/yearRecap';
import PageLoader from 'shared/components/loading/PageLoader';
import FramedPage from 'shared/components/sections/common/FramedPage';
import RecapIcon from './RecapIcon';
import { RecapMoments, RecapMonths } from './RecapMoments';
import RecapScene from './RecapScene';
import ShareCard from './ShareCard';
import './recap.css';

function Recap({ data, name }: { data: YearRecap; name: string }) {
  const { t } = useTranslation();
  const [sharing, setSharing] = useState(false);
  const { username, solved, attempts, contests, firstTry, activeDays } = data;
  const hasActivity = Boolean(attempts || contests);
  const headline =
    solved === 1 ? 'single' : solved ? 'summary' : hasActivity ? 'progress' : 'welcome';
  return (
    <article className="kep-recap yr-page">
      <nav>
        <Link to={resources.Home}>
          <RecapIcon name="back" /> {t('users.recap.back')}
        </Link>
        <Link to={getResourceByUsername(resources.UserProfile, username)}>@{username}</Link>
      </nav>
      <header className="yr-hero">
        <div className="yr-copy">
          <div className="yr-label">
            <span aria-hidden="true">✦</span> {t('users.recap.title')}{' '}
            {!data.final && <> · {t('users.recap.today')}</>}
          </div>
          <h1>{t(`users.recap.${headline}`, { name, total: solved })}</h1>
          {firstTry > 0 && <p>{t('users.recap.quick', { total: firstTry })}</p>}
        </div>
        <RecapScene />
      </header>
      {hasActivity && (
        <>
          <dl className="yr-stats">
            {(['attempts', 'activeDays', 'contests', 'streak'] as const).map((label) => (
              <div key={label}>
                <dt>
                  <RecapIcon name={label} />
                  {t(`users.recap.${label}`)}
                </dt>
                <dd>{data[label].toLocaleString()}</dd>
              </div>
            ))}
          </dl>
          <RecapMoments data={data} />
          {activeDays > 0 && <RecapMonths data={data} />}
        </>
      )}
      <footer>
        <div className="yr-stamp" aria-hidden="true">
          <img src="/logo.svg" alt="" width="44" height="44" />
          <span>2027</span>
        </div>
        <div className="yr-greeting">
          <h2>{t('users.recap.greeting', { name })}</h2>
          <p>{t(hasActivity ? 'users.recap.wish' : 'users.recap.newWish')}</p>
          <strong>{t('users.recap.teamName')}</strong>
        </div>
        {solved || contests ? (
          <button type="button" className="yr-link" onClick={() => setSharing(true)}>
            <RecapIcon name="share" /> {t('users.recap.share')}
          </button>
        ) : (
          <Link className="yr-link" to={resources.Problems}>
            {t('users.recap.choose')} <RecapIcon name="arrow" />
          </Link>
        )}
      </footer>
      {hasActivity && <small className="yr-source">{t('users.recap.source')}</small>}
      {sharing && <ShareCard data={data} onClose={() => setSharing(false)} />}
    </article>
  );
}

export default function YearRecapPage() {
  const { t } = useTranslation();
  const { username } = useParams();
  const { currentUser, isAuthLoading } = useAuth();
  const owner = !isAuthLoading && currentUser?.username === username ? currentUser : null;
  const { data, isLoading, mutate } = useYearRecap(owner?.username);
  if (isAuthLoading || (owner && isLoading)) return <PageLoader />;
  if (!owner || !data)
    return (
      <FramedPage>
        <div className="kep-recap yr-copy">
          <h1>{t(owner ? 'users.recap.failed' : 'users.recap.owner')}</h1>
          {owner && <Button onClick={() => void mutate()}>{t('users.recap.retry')}</Button>}
          <Link to={resources.Home}>← {t('users.recap.back')}</Link>
        </div>
      </FramedPage>
    );
  return (
    <FramedPage>
      <Recap key={data.username} data={data} name={owner.firstName?.trim() || owner.username} />
    </FramedPage>
  );
}
