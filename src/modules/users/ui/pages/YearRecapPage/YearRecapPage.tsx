import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { Button } from '@mui/material';
import { useAuth } from 'app/providers/AuthProvider';
import { getResourceByUsername, resources } from 'app/routes/resources';
import { useYearRecap } from 'modules/users/application/useYearRecap';
import type { YearRecap } from 'modules/users/domain/entities/yearRecap';
import PageLoader from 'shared/components/loading/PageLoader';
import { useNewYear } from 'shared/components/new-year/newYearPreferences';
import FramedPage from 'shared/components/sections/common/FramedPage';
import RecapIcon from './RecapIcon';
import { RecapMoments, RecapMonths } from './RecapMoments';
import RecapScene from './RecapScene';
import ShareCard from './ShareCard';
import Skyline from './Skyline';
import './recap.css';

function Recap({ data, name }: { data: YearRecap; name: string }) {
  const { t } = useTranslation();
  const [sharing, setSharing] = useState(false);
  const page = useRef<HTMLElement>(null);
  const { effect } = useNewYear();
  const animate = Boolean(effect);

  useEffect(() => {
    if (!animate || !page.current || !('IntersectionObserver' in window)) return;
    // Trigger each one-shot illustration only when its section has entered the viewport.
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute('data-in-view', '');
        observer.unobserve(entry.target);
      }
    });
    const sections = page.current.querySelectorAll('section, footer');
    sections.forEach((section) => observer.observe(section));
    return () => {
      observer.disconnect();
      sections.forEach((section) => section.removeAttribute('data-in-view'));
    };
  }, [animate]);
  const { username, solved, attempts, contests, firstTry, activeDays } = data;
  const hasActivity = Boolean(attempts || contests);
  const headline =
    solved === 1 ? 'single' : solved ? 'summary' : hasActivity ? 'progress' : 'welcome';
  return (
    <article className="kep-recap yr-page" ref={page}>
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
        <div className="yr-greeting">
          <h2>{t('users.recap.greeting', { name })}</h2>
          <p>{t(hasActivity ? 'users.recap.wish' : 'users.recap.newWish')}</p>
          <div className="yr-signoff">
            {solved || contests ? (
              <button type="button" className="yr-link" onClick={() => setSharing(true)}>
                <RecapIcon name="share" /> {t('users.recap.share')}
              </button>
            ) : (
              <Link className="yr-link" to={resources.Problems}>
                {t('users.recap.choose')} <RecapIcon name="arrow" />
              </Link>
            )}
            <strong>
              <img width="22" height="22" src="/logo.svg" alt="" />
              {t('users.recap.teamName')}
            </strong>
          </div>
        </div>
        <Skyline />
      </footer>
      {sharing && <ShareCard data={data} onClose={() => setSharing(false)} />}
    </article>
  );
}

export default function YearRecapPage() {
  const { t } = useTranslation();
  const { username } = useParams();
  const { currentUser } = useAuth();
  const { data, error, isLoading, mutate } = useYearRecap(username);
  if (isLoading) return <PageLoader />;
  if (!data) {
    const missing = error?.response?.status === 404;
    return (
      <FramedPage>
        <div className="kep-recap yr-copy">
          <h1>{t(missing ? 'users.recap.missing' : 'users.recap.failed')}</h1>
          {!missing && <Button onClick={() => void mutate()}>{t('users.recap.retry')}</Button>}
          <Link to={resources.Home}>
            <RecapIcon name="back" /> {t('users.recap.back')}
          </Link>
        </div>
      </FramedPage>
    );
  }
  const name = currentUser?.username === data.username ? currentUser.firstName?.trim() : null;
  return (
    <FramedPage>
      <Recap key={data.username} data={data} name={name || data.username} />
    </FramedPage>
  );
}
