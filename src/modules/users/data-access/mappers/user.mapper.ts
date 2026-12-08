import type {
  ApiUsersCountriesResult,
  ApiUsersListResult,
} from 'shared/api/orval/generated/endpoints';
import {
  RatingValue,
  UserDetails,
  UserRatingInfo,
  UserRatings,
  UsersListItem,
  UsersListResponse,
} from '../../domain/entities/user.entity';
import type {
  RatingInfoApiResponse,
  UserDetailApiResponse,
  UserRatingsApiResponse,
} from '../api/users.client';

const normalizeRating = (rating?: unknown): RatingValue | undefined => {
  if (rating == null) return undefined;

  if (typeof rating === 'object') {
    const ratingData = rating as Record<string, unknown>;
    return {
      value:
        (ratingData.value as number | string | undefined) ??
        (ratingData.rating as number | string | undefined),
      title:
        (ratingData.title as string | undefined) ??
        (ratingData.ratingTitle as string | undefined) ??
        (ratingData.rankTitle as string | undefined),
    };
  }

  return { value: rating as number | string };
};

export const mapApiUserToDomain = (user: any): UsersListItem => ({
  id: user.id,
  rowIndex: user.rowIndex ?? user.row_index,
  username: user.username,
  firstName: user.firstName ?? user.first_name,
  lastName: user.lastName ?? user.last_name,
  avatar: user.avatar ?? user.photo,
  country: user.country,
  streak: user.streak,
  maxStreak: user.maxStreak ?? user.max_streak,
  kepcoin: user.kepcoin,
  lastSeen: user.lastSeen ?? user.last_seen,
  lastSeenAt: user.lastSeenAt ?? user.last_seen_at,
  skillsRating: normalizeRating(user.skillsRating ?? user.skills_rating),
  activityRating: normalizeRating(user.activityRating ?? user.activity_rating),
  contestsRating: normalizeRating(user.contestsRating ?? user.contests_rating),
  challengesRating: normalizeRating(user.challengesRating ?? user.challenges_rating),
  solvedProblems: user.solvedProblems ?? user.solved_problems,
});

export const mapApiUsersListToDomain = (response: ApiUsersListResult): UsersListResponse => ({
  page: response.page,
  pageSize: response.pageSize,
  pagesCount: response.pagesCount,
  total: response.total,
  count: response.count,
  data: (response.data ?? []).map(mapApiUserToDomain),
  pinnedRows: ((response as any).pinnedRows ?? (response as any).pinned_rows ?? []).map(
    mapApiUserToDomain,
  ),
});

export const mapCountriesToCodes = (response: ApiUsersCountriesResult): string[] => {
  const data = (response as any)?.data ?? response;

  if (Array.isArray(data)) {
    return data
      .map((country) => {
        if (typeof country === 'string') return country;
        if (country && typeof country === 'object') {
          const countryObj = country as Record<string, unknown>;
          return (
            (countryObj.code as string | undefined) ??
            (countryObj.country as string | undefined) ??
            (countryObj.id as string | undefined)
          );
        }

        return undefined;
      })
      .filter((code): code is string => Boolean(code));
  }

  return [];
};

const normalizeRatingInfo = (rating?: RatingInfoApiResponse): UserRatingInfo | undefined => {
  if (!rating) return undefined;

  return {
    value: rating.value,
    maxValue: rating.maxValue ?? rating.max_value,
    rank: rating.rank ?? undefined,
    percentile: rating.percentile ?? undefined,
    title: rating.title,
  };
};

export const mapApiUserDetailToDomain = (user: UserDetailApiResponse): UserDetails => ({
  id: user.id,
  username: user.username,
  firstName: user.firstName ?? (user as any).first_name,
  lastName: user.lastName ?? (user as any).last_name,
  avatar: user.avatar,
  coverPhoto: user.coverPhoto ?? (user as any).cover_photo,
  streak: user.streak,
  maxStreak: (user as any).maxStreak ?? (user as any).max_streak,
  kepcoin: user.kepcoin,
  lastSeen: user.lastSeen ?? (user as any).last_seen,
  isOnline: user.isOnline ?? (user as any).is_online,
  country: (user as any).country,
  isFollowing: (user as any).isFollowing ?? (user as any).is_following,
  completedAchievementsCount: user.completedAchievementsCount ?? user.completed_achievements_count,
  competitionPrizesCount: user.competitionPrizesCount ?? user.competition_prizes_count,
});

export const mapApiUserRatingsToDomain = (ratings: UserRatingsApiResponse): UserRatings => ({
  skillsRating: normalizeRatingInfo(ratings.skillsRating ?? ratings.skills_rating),
  activityRating: normalizeRatingInfo(ratings.activityRating ?? ratings.activity_rating),
  contestsRating: normalizeRatingInfo(ratings.contestsRating ?? ratings.contests_rating),
  challengesRating: normalizeRatingInfo(ratings.challengesRating ?? ratings.challenges_rating),
});
