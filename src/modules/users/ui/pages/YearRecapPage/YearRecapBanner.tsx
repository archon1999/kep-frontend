import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { getResourceByUsername, resources } from 'app/routes/resources';
import { useRecapSummary } from 'modules/users/application/useYearRecap';
import { recapQuestion } from 'modules/users/application/yearRecap';
import RecapIcon from './RecapIcon';
import RecapScene from './RecapScene';
import './recap.css';

export default function YearRecapBanner({ username, name }: { username: string; name: string }) {
  const { t } = useTranslation();
  const { data } = useRecapSummary(username);
  if (!data) return null;
  const question = recapQuestion(data);
  const newHere = question === 'welcome';
  return (
    <section className="kep-recap yr-banner">
      <div className="yr-hero">
        <div className="yr-copy">
          <div className="yr-label">
            <span aria-hidden="true">✦</span> {t('users.recap.title')}
          </div>
          <h2>{t(`users.recap.${question}`, { name, tries: data.tries })}</h2>
          <Link
            className="yr-link"
            to={
              newHere
                ? resources.Problems
                : getResourceByUsername(resources.UserYearRecap, username)
            }
          >
            {t(newHere ? 'users.recap.choose' : 'users.recap.view')} <RecapIcon name="arrow" />
          </Link>
        </div>
        <RecapScene />
      </div>
    </section>
  );
}
