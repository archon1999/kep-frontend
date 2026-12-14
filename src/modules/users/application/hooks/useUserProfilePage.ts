import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate, useParams } from 'react-router';
import { useAuth } from 'app/providers/AuthProvider';
import { useDocumentTitle } from 'app/providers/DocumentTitleProvider';
import { getResourceByUsername, resources } from 'app/routes/resources';
import {
  useUserAbout,
  useUserDetails,
  useUserRatings,
  useUserSocial,
} from 'modules/users/application/queries';

export const useUserProfilePage = () => {
  const { t } = useTranslation();

  const { username = '' } = useParams();

  const location = useLocation();

  const navigate = useNavigate();

  const { currentUser } = useAuth();

  const { data: user, isLoading, error, mutate } = useUserDetails(username);

  const ratingsQuery = useUserRatings(username);

  const isOwner = currentUser?.username === username;

  const profilePath = getResourceByUsername(resources.UserProfile, username);

  const tabs: { value: string; label: string; count?: number }[] = [
    { value: 'about', label: t('users.profile.tabs.about') },
    { value: 'ratings', label: t('users.profile.tabs.ratings') },
    {
      value: 'competition-prizes',
      label: t('users.profile.prizes.title'),
      count: user?.competitionPrizesCount,
    },
    {
      value: 'achievements',
      label: t('users.profile.tabs.achievements'),
      count: user?.completedAchievementsCount,
    },
    ...(isOwner ? [{ value: 'purchases', label: t('users.profile.tabs.purchases') }] : []),
    { value: 'activity-history', label: t('users.profile.tabs.activityHistory') },
  ];

  const requestedTab = location.hash.slice(1);

  const activeTab = tabs.some((tab) => tab.value === requestedTab) ? requestedTab : 'about';

  const aboutUser = activeTab === 'about' ? username : undefined;
  const {
    data: about,
    isLoading: aboutLoading,
    error: aboutError,
    mutate: reloadAbout,
  } = useUserAbout(aboutUser);

  const { data: social, error: socialError, mutate: reloadSocial } = useUserSocial(aboutUser);

  useDocumentTitle('pageTitles.userProfile', { username });
  return {
    username,
    location,
    navigate,
    user,
    isLoading,
    error,
    mutate,
    ratingsQuery,
    about,
    aboutLoading,
    aboutError,
    reloadAbout,
    social,
    socialError,
    reloadSocial,
    isOwner,
    profilePath,
    tabs,
    activeTab,
  };
};
