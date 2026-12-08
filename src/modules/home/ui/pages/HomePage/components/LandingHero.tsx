import { Suspense, lazy } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Alert, Button, Chip, Paper, Skeleton, Typography } from '@mui/material';
import { resources } from 'app/routes/resources';
import { useHomePromos, useLandingPageStatistics } from 'modules/home/application/queries';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import KepIcon from 'shared/components/base/KepIcon';
import MixedText from 'shared/components/common/MixedText';
import NewYearScene from 'shared/components/new-year/NewYearScene';
import { PageHeroSurface } from 'shared/components/sections/common/PageHeader';
import { createNumberFormatter } from 'shared/lib/numberFormat';
import { SectionAction } from './HomePrimitives';

const ProblemExplorer = lazy(() => import('./ProblemExplorer'));

export const LandingHero = () => {
  const { t } = useTranslation();
  const { data: promos } = useHomePromos();
  const event = promos?.find((promo) => promo.type === 'arena' || promo.type === 'contest');
  return (
    <section className="kep-hero" aria-labelledby="kep-home-title">
      <PageHeroSurface element="div" className="kep-hero-copy">
        <NewYearScene placement="landing" />
        <div className="kep-hero-heading">
          <Chip variant="category" label={t('homePage.landing.hero.eyebrow')} />
          <Typography component="h1" variant="h1" id="kep-home-title">
            <MixedText>{t('homePage.landing.hero.title')}</MixedText>
            <br />
            <span className="kep-hero-highlight">
              <MixedText>{t('homePage.landing.hero.highlight')}</MixedText>
            </span>
          </Typography>
        </div>
        <div className="kep-hero-summary">
          <Typography variant="body1" color="text.secondary">
            {t('homePage.landing.hero.description')}
          </Typography>
          <div className="kep-hero-actions">
            <SectionAction to={resources.Problems}>
              {t('homePage.landing.startSolving')}
            </SectionAction>
            <Button
              component="a"
              href="#platform"
              variant="text"
              endIcon={<IconifyIcon icon="mdi:arrow-down" />}
            >
              {t('homePage.landing.hero.explorePlatform')}
            </Button>
          </div>
        </div>
      </PageHeroSurface>
      <div className="kep-hero-stage">
        <div className="kep-demo-heading">
          <Typography component="span" variant="label" color="text.secondary">
            {t('homePage.landing.hero.tryWorkspace')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('homePage.landing.workspace.hint')}
          </Typography>
        </div>
        <Paper variant="panel" className="kep-explorer-window">
          <Suspense fallback={<Skeleton variant="rectangular" height="100%" />}>
            <ProblemExplorer />
          </Suspense>
        </Paper>
        <div className="kep-hero-next">
          {event ? (
            <Link to={event.href}>
              <span className="kep-live-dot" aria-hidden="true" />
              {event.typeLabel} · {event.title}{' '}
              <IconifyIcon icon="mdi:arrow-top-right" aria-hidden="true" />
            </Link>
          ) : (
            <Link to={resources.StudyPlans}>
              {t('homePage.landing.hero.planLink')}{' '}
              <IconifyIcon icon="mdi:arrow-top-right" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
};

const platformMetrics = [
  { key: 'users', icon: 'users' },
  { key: 'problems', icon: 'problems' },
  { key: 'competitions', icon: 'competitions' },
  { key: 'attempts', icon: 'attempts' },
] as const;

export const PlatformStatistics = ({ showIcons = false }: { showIcons?: boolean }) => {
  const { t, i18n } = useTranslation();
  const { data, isLoading, error, mutate } = useLandingPageStatistics();
  const number = createNumberFormatter(
    { maximumFractionDigits: 0 },
    i18n.resolvedLanguage ?? i18n.language,
  );
  if (error) {
    return (
      <Alert
        severity="error"
        action={<Button onClick={() => void mutate()}>{t('homePage.landing.retry')}</Button>}
      >
        {t('homePage.landing.loadError')}
      </Alert>
    );
  }
  return (
    <div
      className="kep-statistics"
      role="list"
      aria-label={t('homePage.statistics.title')}
      aria-busy={isLoading}
    >
      {platformMetrics.map(({ key, icon }) => (
        <div key={key} role="listitem">
          {showIcons && (
            <span className="kep-statistics-icon" aria-hidden="true">
              <KepIcon name={icon} width={20} height={20} />
            </span>
          )}
          <Typography component="strong" variant="pixel">
            {isLoading ? (
              <Skeleton width="min(100%, 6ch)" />
            ) : data ? (
              number.format(data[key].value)
            ) : (
              '—'
            )}
          </Typography>
          <Typography
            component="span"
            variant="label"
            color="text.secondary"
            className="kep-statistics-label"
          >
            {t(`homePage.statistics.cards.${key}`)}
          </Typography>
        </div>
      ))}
    </div>
  );
};
