import { Contest } from 'shared/api/orval/generated/endpoints/index.schemas';
import { ContestDetail, ContestUserInfo } from '../../domain/entities/contest-detail.entity';
import { parseContestStatus } from '../../domain/entities/contest-status';
import { mapContest } from './contest.mapper';

const mapContestUserInfo = (payload: any): ContestUserInfo => ({
  isParticipated: Boolean(payload?.isParticipated ?? payload?.is_participated ?? false),
  isRegistered: Boolean(payload?.isRegistered ?? payload?.is_registered ?? false),
  doubleRatingPurchased: Boolean(
    payload?.doubleRatingPurchased ?? payload?.double_rating_purchased ?? false,
  ),
  saveRatingPurchased: Boolean(
    payload?.saveRatingPurchased ?? payload?.save_rating_purchased ?? false,
  ),
  virtualContestPurchased: Boolean(
    payload?.virtualContestPurchased ?? payload?.virtual_contest_purchased ?? false,
  ),
  virtualContestAvailable: Number(
    payload?.virtualContestAvailable ?? payload?.virtual_contest_available ?? 0,
  ),
  unratedContestPurchased: Boolean(
    payload?.unratedContestPurchased ?? payload?.unrated_contest_purchased ?? false,
  ),
});

export const mapContestDetail = (payload: Contest | any): ContestDetail => {
  const base = mapContest(payload as Contest);
  const problemsVisibility = payload?.problemsVisibility ?? payload?.problems_visibility ?? 'open';

  return {
    ...base,
    statusCode: parseContestStatus(payload?.status),
    freezeMinutes: Number(payload?.freezeMinutes ?? payload?.freeze_minutes ?? 0),
    freezeAt: payload?.freezeAt ?? payload?.freeze_at ?? null,
    unfreezeAt: payload?.unfreezeAt ?? payload?.unfreeze_at ?? null,
    standingsFrozen: Boolean(payload?.standingsFrozen ?? payload?.standings_frozen),
    finalistsEnabled: Boolean(payload?.finalistsEnabled ?? payload?.finalists_enabled),
    startTime: payload?.startTime ?? (payload as any)?.start_time ?? base.startTime,
    finishTime: payload?.finishTime ?? (payload as any)?.finish_time ?? base.finishTime,
    participationType:
      payload?.participationType ?? (payload as any)?.participation_type ?? base.participationType,
    registrationType: payload?.registrationType ?? payload?.registration_type ?? 'open',
    problemsVisibility,
    canViewProblems:
      payload?.canViewProblems ?? payload?.can_view_problems ?? problemsVisibility === 'open',
    userInfo:
      payload?.userInfo || (payload as any)?.user_info
        ? mapContestUserInfo(payload?.userInfo ?? (payload as any)?.user_info)
        : null,
  };
};
