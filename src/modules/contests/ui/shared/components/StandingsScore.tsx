import { Stack, Typography } from '@mui/material';
import { formatContestPoints } from '../utils/contestType';

export default function StandingsScore({
  points,
  penalties,
}: {
  points?: number | null;
  penalties?: number;
}) {
  return (
    <Stack direction="row" spacing={0.5} alignItems="center">
      <Typography variant="body2" fontWeight={800} color="primary.main">
        {points == null ? '-' : formatContestPoints(points)}
      </Typography>
      {penalties !== undefined && (
        <Typography variant="caption" color="error.main">
          ({penalties})
        </Typography>
      )}
    </Stack>
  );
}
