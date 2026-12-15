import { Box, Skeleton } from '@mui/material';
import StatisticsSection from 'shared/components/statistics/StatisticsSection';

export default function ProblemsStatisticsSkeleton() {
  return (
    <Box
      aria-busy
      sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2,1fr)', md: 'repeat(4,1fr)' } }}
    >
      {[0, 1, 2, 3].map((item) => (
        <StatisticsSection key={item}>
          <Skeleton width="55%" />
          <Skeleton width="70%" height={48} />
          <Skeleton width="42%" />
        </StatisticsSection>
      ))}
      {[250, 265, 265].map((height, i) => (
        <StatisticsSection key={i} sx={{ gridColumn: i ? 'span 2' : '1 / -1' }}>
          <Skeleton width={140} height={38} />
          <Skeleton variant="rounded" height={height} sx={{ mt: 2 }} />
        </StatisticsSection>
      ))}
    </Box>
  );
}
