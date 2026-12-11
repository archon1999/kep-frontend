import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { Stack, StackProps, Tooltip, Typography } from '@mui/material';
import { ContestRatingRow } from 'modules/contests/domain/entities/contest-rating.entity';
import { ContestStatisticsContestant } from 'modules/contests/domain/entities/contest-statistics.entity';
import {
  ContestantEntity,
  ContestantTeam,
  ContestantTeamMember,
} from 'modules/contests/domain/entities/contestant.entity';
import UserPopover from 'modules/users/ui/shared/components/UserPopover';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import KepIcon from 'shared/components/base/KepIcon';
import CountryFlagIcon from 'shared/components/common/CountryFlagIcon';
import ContestsRatingChip from 'shared/components/rating/ContestsRatingChip';

type ContestantLike = Partial<ContestantEntity> &
  Omit<Partial<ContestStatisticsContestant>, 'avatar'> &
  Partial<ContestRatingRow>;

interface ContestantViewProps extends Omit<StackProps, 'children'> {
  contestant?: ContestantLike | null;
  user?: ContestantLike | null;
  team?: ContestantTeam | { name?: string; members?: ContestantTeamMember[] } | null;
  textColor?: string;
  teamNameColor?: string;
  imgSize?: number;
  isOfficial?: boolean;
  isUnrated?: boolean;
  isVirtual?: boolean;
  showCountry?: boolean;
  showFullName?: boolean;
  showRating?: boolean;
}

const normalizeTeam = (
  team?: ContestantTeam | { name?: string; members?: ContestantTeamMember[] } | null,
) => {
  if (!team) return null;

  return {
    name: team.name ?? '',
    members: (team.members ?? []).filter((member) => Boolean(member?.username)),
  };
};

const ContestantView = ({
  contestant,
  user,
  team,
  textColor,
  teamNameColor = 'primary',
  imgSize = 32,
  isOfficial,
  isUnrated,
  isVirtual,
  showCountry = false,
  showFullName = true,
  showRating = true,
  sx,
  ...stackProps
}: ContestantViewProps) => {
  const { t } = useTranslation();
  const { id: contestId } = useParams();
  const baseContestant = contestant ?? user ?? null;

  const resolvedTeam = useMemo(() => {
    if (team) return normalizeTeam(team);

    if (baseContestant?.teamName) {
      return normalizeTeam({
        name: baseContestant.teamName,
        members: baseContestant.teamMembers as ContestantTeamMember[],
      });
    }

    if ((baseContestant as ContestantEntity | null)?.team) {
      return normalizeTeam((baseContestant as ContestantEntity).team);
    }

    return null;
  }, [baseContestant, team]);

  const username = baseContestant?.username ?? '';
  const fullName =
    (baseContestant as ContestantEntity | null)?.userFullName ??
    (baseContestant as ContestStatisticsContestant | null)?.fullName ??
    '';
  const ratingTitle = baseContestant?.ratingTitle ?? undefined;
  const countryCode = (baseContestant as ContestantEntity | null)?.country;

  const resolvedOfficial = contestId !== '507' && Boolean(isOfficial ?? baseContestant?.isOfficial);
  const resolvedUnrated = Boolean(isUnrated ?? baseContestant?.isUnrated);
  const resolvedVirtual = Boolean(isVirtual ?? baseContestant?.isVirtual);

  const excluded = baseContestant?.isDisqualified;
  const nameColorSx = { color: textColor, textDecoration: excluded ? 'line-through' : undefined };
  const teamColorSx = { color: teamNameColor, textDecoration: nameColorSx.textDecoration };

  const renderStatusIcons = () => {
    const icons = [];

    if (excluded) {
      return (
        <Tooltip title={t('contests.contestantStatus.disqualified')}>
          <span role="img" aria-label={t('contests.contestantStatus.disqualified')}>
            <IconifyIcon icon="mdi:cancel" fontSize={15} color="error.main" />
          </span>
        </Tooltip>
      );
    }
    if (resolvedUnrated && !resolvedVirtual) {
      icons.push(
        <Tooltip key="unrated" title={t('contests.contestantStatus.unrated')}>
          <Stack direction="row" alignItems="center">
            <KepIcon name="unrated" fontSize={18} sx={{ color: 'error.main' }} />
          </Stack>
        </Tooltip>,
      );
    }

    if (resolvedOfficial) {
      icons.push(
        <Tooltip key="official" title={t('contests.contestantStatus.official')}>
          <Stack direction="row" alignItems="center">
            <KepIcon name="official" fontSize={18} sx={{ color: 'success.main' }} />
          </Stack>
        </Tooltip>,
      );
    }

    if (!icons.length) return null;

    return (
      <Stack direction="row" spacing={0.5} alignItems="center" flexWrap="wrap" useFlexGap>
        {icons}
      </Stack>
    );
  };

  const renderTeam = () => (
    <Stack spacing={0.5} minWidth={0}>
      <Typography
        variant="subtitle2"
        fontWeight={500}
        noWrap
        color={teamNameColor ? undefined : 'text.primary'}
        sx={teamColorSx}
      >
        {resolvedTeam?.name || (username ? <UserPopover username={username} /> : '—')}
      </Typography>

      {resolvedTeam?.members?.length ? (
        <Stack direction="row" spacing={0.25} flexWrap="wrap" useFlexGap>
          {resolvedTeam.members.map((member, index) => (
            <Stack
              key={`${member.username}-${index}`}
              direction="row"
              spacing={0.25}
              alignItems="center"
            >
              {member.username ? renderMemberName(member.username) : null}
              {index < resolvedTeam.members.length - 1 ? (
                <Typography variant="body2" color="text.secondary" sx={{ opacity: 0.75 }}>
                  ,
                </Typography>
              ) : null}
            </Stack>
          ))}
        </Stack>
      ) : null}
    </Stack>
  );

  const renderMemberName = (memberUsername: string) => {
    const memberName = (
      <Typography variant="body2" color="text.secondary" sx={nameColorSx} noWrap>
        {memberUsername}
      </Typography>
    );

    return <UserPopover username={memberUsername}>{memberName}</UserPopover>;
  };

  const nameContent = (
    <Stack spacing={0.25} minWidth={0}>
      <Typography
        variant="subtitle2"
        fontWeight={500}
        noWrap
        color={textColor ? undefined : 'text.primary'}
        sx={nameColorSx}
      >
        {username ? (
          <>
            {username}
            {resolvedVirtual ? (
              <Tooltip title={t('contests.contestantStatus.virtualContestant')}>
                <Typography
                  component="sup"
                  variant="caption"
                  color="primary.main"
                  sx={{
                    ml: 0.25,
                    cursor: 'help',
                    fontSize: '0.7em',
                    lineHeight: 0,
                    verticalAlign: 'super',
                  }}
                >
                  #
                </Typography>
              </Tooltip>
            ) : null}
          </>
        ) : (
          '—'
        )}
      </Typography>
      {showFullName && fullName ? (
        <Typography variant="caption" color="text.secondary" noWrap>
          {fullName}
        </Typography>
      ) : null}
    </Stack>
  );

  const renderUser = () => {
    const popoverContent = username ? (
      <UserPopover username={username} fullName={fullName} countryCode={countryCode}>
        {nameContent}
      </UserPopover>
    ) : (
      nameContent
    );

    return (
      <Stack direction="row" spacing={0.75} alignItems="center" minWidth={0}>
        {showRating && ratingTitle ? (
          <ContestsRatingChip title={ratingTitle} imgSize={imgSize} />
        ) : null}
        {popoverContent}
        {countryCode && showCountry ? <CountryFlagIcon code={countryCode} size={18} /> : null}
      </Stack>
    );
  };

  if (!baseContestant && !team) return null;

  return (
    <Stack
      direction="row"
      spacing={0.75}
      alignItems={resolvedTeam ? 'flex-start' : 'center'}
      minWidth={0}
      sx={sx}
      {...stackProps}
    >
      {resolvedTeam ? renderTeam() : renderUser()}
      {renderStatusIcons()}
    </Stack>
  );
};

export default ContestantView;
