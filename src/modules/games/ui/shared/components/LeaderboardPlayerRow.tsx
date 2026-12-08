import { Avatar, Stack, Typography } from '@mui/material';
import type { LeaderboardPlayer } from 'modules/games/domain';
import UserPopover from 'modules/users/ui/shared/components/UserPopover';
import LeaderboardScore from './LeaderboardScore';

const podiumColors = ['var(--kep-gold)', 'var(--kep-silver)', 'var(--kep-bronze)'] as const;
const LeaderboardPlayerRow = ({
  player,
  featured = false,
}: {
  player: LeaderboardPlayer;
  featured?: boolean;
}) => {
  const color = podiumColors[player.rank - 1];
  const highlight = featured && Boolean(color);
  return (
    <Stack
      component="li"
      direction="row"
      spacing={1.25}
      alignItems="center"
      sx={{
        minWidth: 0,
        minHeight: highlight ? { xs: 64, md: 84 } : 54,
        backgroundImage: highlight
          ? `linear-gradient(110deg, color-mix(in srgb, ${color} 10%, transparent), transparent 90%)`
          : undefined,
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
          fontSize: highlight ? { xs: 22, md: 30 } : 20,
          width: highlight ? { xs: 30, md: 40 } : 27,
          flexShrink: 0,
          color: color ?? 'text.secondary',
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
          sx={{
            width: highlight ? { xs: 32, md: 44 } : 27,
            height: highlight ? { xs: 32, md: 44 } : 27,
            fontSize: highlight ? 16 : 12,
            ...(highlight && { outline: `1px solid ${color}`, outlineOffset: 2 }),
          }}
        >
          {player.username.slice(0, 1).toUpperCase()}
        </Avatar>
        <Typography
          component="span"
          variant="body2"
          fontWeight={player.isCurrentUser || highlight ? 700 : 500}
          noWrap
          sx={{ flex: 1, minWidth: 0, fontSize: highlight ? { md: 16 } : undefined }}
        >
          {player.username}
        </Typography>
      </UserPopover>
      <LeaderboardScore
        player={player}
        sx={{ flexShrink: 0, fontSize: highlight ? { md: 18 } : undefined }}
      />
    </Stack>
  );
};

export default LeaderboardPlayerRow;
