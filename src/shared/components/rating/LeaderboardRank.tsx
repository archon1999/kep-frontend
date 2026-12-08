import { useTranslation } from 'react-i18next';
import { Typography } from '@mui/material';
import { getRankColor } from 'app/theme/colors/medals';
import { formatInteger } from 'shared/lib/numberFormat';

export const leaderboardRankColumnWidth = 104;
export const compactLeaderboardRankColumnWidth = 84;

const LeaderboardRank = ({ rank }: { rank?: number | null }) => {
  const { i18n } = useTranslation();

  return (
    <Typography
      component="span"
      variant="metric"
      color={getRankColor(rank)}
      sx={{
        display: 'inline-block',
        fontSize: { xs: 22, md: 26 },
        lineHeight: 1,
        minWidth: '2.5ch',
        flexShrink: 0,
        textAlign: 'right',
        whiteSpace: 'nowrap',
      }}
    >
      {rank == null ? '—' : formatInteger(rank, i18n.language)}
    </Typography>
  );
};

export default LeaderboardRank;
