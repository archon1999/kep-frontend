import { Box, Skeleton, Stack } from '@mui/material';
import { contentGridSx } from 'app/theme/styles/content';
import type { BlogPost } from 'modules/blog/domain/entities/blog.entity';
import BlogCard, { type BlogCardVariant } from 'modules/blog/ui/shared/components/BlogCard';

interface BlogFeedProps {
  posts: BlogPost[];
  showLead: boolean;
  loading: boolean;
}

const previewCount = 4;

const CardSkeleton = ({ variant }: { variant: BlogCardVariant }) => {
  const compact = variant === 'compact';
  const lead = variant === 'lead';

  return (
    <Stack
      aria-hidden
      direction={compact ? 'row-reverse' : { xs: lead ? 'column' : 'row-reverse', sm: 'column' }}
      alignItems={compact ? 'center' : 'stretch'}
      gap={2}
      sx={{ p: { xs: 2, sm: 2.5, lg: lead ? 4 : 3 } }}
    >
      <Skeleton
        variant="rectangular"
        sx={{
          width: compact ? '36%' : { xs: lead ? '100%' : '35%', sm: '100%' },
          height: 'auto',
          aspectRatio: compact ? '1.6' : { xs: lead ? '2' : '1.5', sm: lead ? '2' : '16 / 9' },
        }}
      />
      <Box flex={1}>
        <Skeleton width="45%" />
        <Skeleton height={lead ? 52 : 36} width="90%" />
        {lead && <Skeleton width="80%" />}
        <Skeleton width="36%" sx={{ mt: 1.5 }} />
      </Box>
    </Stack>
  );
};

const BlogFeed = ({ posts, showLead, loading }: BlogFeedProps) => {
  const items: (BlogPost | undefined)[] = loading ? Array.from({ length: 7 }) : posts;
  const split = showLead && items.length >= previewCount ? previewCount : 0;
  const otherPosts = items.slice(split);

  return (
    <Box aria-busy={loading}>
      {split > 0 && (
        <Box
          sx={{
            ...contentGridSx,
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1.18fr) minmax(0, 1fr)' },
            gridAutoRows: { md: '1fr' },
            '& > :first-child': { gridRow: { md: `span ${previewCount - 1}` } },
          }}
        >
          {items.slice(0, split).map((post, index) => {
            const variant = index === 0 ? 'lead' : 'compact';
            return post ? (
              <BlogCard key={post.id} post={post} variant={variant} />
            ) : (
              <CardSkeleton key={index} variant={variant} />
            );
          })}
        </Box>
      )}
      {otherPosts.length > 0 && (
        <Box
          sx={{
            ...contentGridSx,
            gridTemplateColumns: {
              xs: 'minmax(0, 1fr)',
              sm: 'repeat(2, minmax(0, 1fr))',
              lg:
                otherPosts.length === 2 ? 'repeat(2, minmax(0, 1fr))' : 'repeat(3, minmax(0, 1fr))',
            },
            '& > article:only-child': {
              gridColumn: '1 / -1',
              gridTemplateAreas: { sm: '"cover author" "cover copy" "cover footer"' },
              gridTemplateColumns: { sm: 'minmax(0, 38%) minmax(0, 1fr)' },
              gridTemplateRows: { sm: 'auto auto auto' },
              alignContent: 'center',
              '& > :first-child': { alignSelf: 'center', mb: 0 },
            },
          }}
        >
          {otherPosts.map((post, index) =>
            post ? (
              <BlogCard key={post.id} post={post} />
            ) : (
              <CardSkeleton key={index} variant="standard" />
            ),
          )}
        </Box>
      )}
    </Box>
  );
};

export default BlogFeed;
