import { Box, Skeleton, Stack } from '@mui/material';

export default function StudioSkeleton({ editor }: { editor: boolean }) {
  return (
    <Box
      aria-busy="true"
      sx={{
        display: 'grid',
        gridTemplateColumns: editor
          ? { xs: '1fr', md: 'minmax(0,1fr) 290px' }
          : { xs: '1fr', md: '230px minmax(0,1fr)' },
        '& > *': { px: 'var(--kep-content-inset)', py: 2.5, minWidth: 0 },
      }}
    >
      <Stack gap={2} sx={{ borderInlineEnd: { md: '1px solid var(--kep-line)' } }}>
        <Skeleton width={110} height={26} />
        {editor ? (
          [42, 96, 96].map((h, i) => <Skeleton key={i} variant="rounded" height={h} />)
        ) : (
          <Stack gap={1.25} sx={{ display: { xs: 'none', md: 'flex' } }}>
            {[1, 2, 3, 4, 5, 6, 7].map((i) => (
              <Skeleton key={i} height={32} />
            ))}
          </Stack>
        )}
      </Stack>
      <Stack gap={2}>
        <Skeleton width="42%" height={28} />
        {editor ? (
          <Skeleton variant="rounded" height={92} />
        ) : (
          [1, 2, 3, 4].map((i) => (
            <Stack key={i} direction="row" gap={1.5} alignItems="center" sx={{ minHeight: 58 }}>
              <Skeleton variant="rectangular" width={38} height={38} />
              <Box flex={1}>
                <Skeleton width="50%" />
                <Skeleton width="33%" />
              </Box>
              <Skeleton width={56} />
            </Stack>
          ))
        )}
      </Stack>
    </Box>
  );
}
