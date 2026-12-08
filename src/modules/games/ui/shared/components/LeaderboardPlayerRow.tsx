import { Avatar, Stack, Typography } from '@mui/material';
import type { LeaderboardPlayer } from 'modules/games/domain';
import UserPopover from 'modules/users/ui/shared/components/UserPopover';
import LeaderboardScore from './LeaderboardScore';

const podiumColors = ['var(--kep-gold)', 'var(--kep-silver)', 'var(--kep-bronze)'] as const;
const LeaderboardPlayerRow = ({ player }: { player: LeaderboardPlayer }) => (
  <Stack
    component="li"
    direction="row"
    spacing={1.25}
    alignItems="center"
    sx={{
      minWidth: 0,
      minHeight: 54,
      px: { xs: 2, md: 3 },
      borderBottom: 1,
      borderColor: 'divider',
      borderRadius: 0,
      bgcolor: player.isCurrentUser ? 'action.selected' : undefined,
    }}
  >
    <Typography
      variant="metric"
      sx={{
        fontSize: 20,
        width: 27,
        flexShrink: 0,
        color: player.rank <= 3 ? podiumColors[player.rank - 1] : 'text.secondary',
        fontWeight: 700,
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {String(player.rank).padStart(2, '0')}
    </Typography>
    <UserPopover
      username={player.username}
      avatar={player.avatar ?? undefined}
      sx={{ flex: 1, minWidth: 0, gap: 1.25, '&:hover': { color: 'primary.main' } }}
    >
      <Avatar
        src={player.avatar ?? undefined}
        alt={player.username}
        sx={{ width: 27, height: 27, fontSize: 12 }}
      >
        {player.username.slice(0, 1).toUpperCase()}
      </Avatar>
      <Typography
        component="span"
        variant="body2"
        fontWeight={player.isCurrentUser ? 700 : 500}
        noWrap
        sx={{ flex: 1, minWidth: 0 }}
      >
        {player.username}
      </Typography>
    </UserPopover>
    <LeaderboardScore player={player} />
  </Stack>
);

export default LeaderboardPlayerRow;
