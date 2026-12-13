import type { ReactNode } from 'react';
import { Avatar, Stack, Typography } from '@mui/material';
import LeaderboardRank from 'shared/components/rating/LeaderboardRank';
import UserPopover from './UserPopover';

interface Props {
  rank: number | null;
  username: string;
  avatar?: string;
  fullName?: string;
  subtitle?: ReactNode;
}

const MobileLeaderboardUser = ({ rank, username, avatar, fullName, subtitle }: Props) => (
  <Stack direction="row" alignItems="center" gap={1} minWidth={0}>
    <LeaderboardRank rank={rank} />
    <UserPopover username={username} avatar={avatar} fullName={fullName} sx={{ minWidth: 0 }}>
      <Stack direction="row" alignItems="center" gap={1} minWidth={0}>
        {avatar && (
          <Avatar
            src={avatar}
            alt=""
            sx={{ width: 32, height: 32, display: { xs: 'none', sm: 'flex' } }}
          />
        )}
        <Stack minWidth={0} alignItems="flex-start">
          <Typography variant="subtitle2" fontWeight={700} noWrap maxWidth="100%" title={username}>
            {username}
          </Typography>
          {subtitle ??
            (fullName && (
              <Typography variant="caption" color="text.secondary" noWrap maxWidth="100%">
                {fullName}
              </Typography>
            ))}
        </Stack>
      </Stack>
    </UserPopover>
  </Stack>
);

export default MobileLeaderboardUser;
