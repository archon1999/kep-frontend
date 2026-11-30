import { Suspense, lazy, useEffect } from 'react';
import { useHomePage } from 'modules/home/application/hooks/useHomePage';
import PageLoader from 'shared/components/loading/PageLoader';
import { HomePageRoot } from './HomePage.styles';
import HomeDashboardSkeleton from './components/HomeDashboardSkeleton';

const loadHomeLanding = () => import('./components/HomeLanding');
const HomeLanding = lazy(loadHomeLanding);
const HomeDashboard = lazy(() => import('./components/HomeDashboard'));

const HomePage = () => {
  const { currentUser, isAuthLoading } = useHomePage();

  // Fetch the public home view while session discovery is in flight, not after it.
  useEffect(() => {
    if (isAuthLoading) void loadHomeLanding().catch(() => {});
  }, [isAuthLoading]);

  if (isAuthLoading) return <PageLoader />;
  return (
    <Suspense fallback={currentUser ? <HomeDashboardSkeleton /> : <PageLoader />}>
      {currentUser ? <HomeDashboard user={currentUser} /> : <HomeLanding />}
    </Suspense>
  );
};
const HomePageView = () => (
  <HomePageRoot>
    <HomePage />
  </HomePageRoot>
);
export default HomePageView;
