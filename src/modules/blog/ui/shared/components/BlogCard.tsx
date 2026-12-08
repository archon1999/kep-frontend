import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router';
import { Box, Stack, Typography } from '@mui/material';
import { getResourceById, resources } from 'app/routes/resources';
import { motion } from 'app/theme/styles/transitions';
import { blogExcerpt } from 'modules/blog/application/blog-content';
import type { BlogPost } from 'modules/blog/domain/entities/blog.entity';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import KepIcon from 'shared/components/base/KepIcon';
import MixedText from 'shared/components/common/MixedText';
import PatternArtwork from 'shared/components/common/PatternArtwork';
import { formatNumber } from 'shared/lib/utils';
import BlogByline from './BlogByline';

export type BlogCardVariant = 'lead' | 'compact' | 'standard';

interface BlogCardProps {
  post: BlogPost;
  variant?: BlogCardVariant;
}

const stacked = '"cover" "author" "copy" "footer"';
const compact = '"author cover" "copy cover" "footer cover"';
const mobile = '"author author" "copy cover" "footer cover"';

const clampLines = (lines: number) => ({
  display: '-webkit-box',
  WebkitBoxOrient: 'vertical',
  WebkitLineClamp: lines,
  overflow: 'hidden',
  overflowWrap: 'anywhere',
});

const BlogCard = ({ post, variant = 'standard' }: BlogCardProps) => {
  const { t } = useTranslation();
  const [failedImage, setFailedImage] = useState<string>();
  const lead = variant === 'lead';
  const row = variant === 'compact';
  const url = getResourceById(resources.BlogPost, post.id);
  const excerpt = !row && (post.subtitle?.trim() || blogExcerpt(post.bodyShort ?? post.body));
  const topic = post.topics[0]?.title || post.tags[0];

  return (
    <Box
      component="article"
      sx={{
        position: 'relative',
        minWidth: 0,
        display: 'grid',
        gridTemplateAreas: lead ? stacked : { xs: mobile, sm: row ? compact : stacked },
        gridTemplateColumns: lead
          ? 'minmax(0, 1fr)'
          : { xs: 'minmax(0, 1fr) 35%', sm: row ? 'minmax(0, 1fr) 36%' : 'minmax(0, 1fr)' },
        gridTemplateRows: lead
          ? 'auto auto 1fr auto'
          : { xs: 'auto 1fr auto', sm: row ? 'auto auto auto' : 'auto auto 1fr auto' },
        alignContent: row ? 'center' : undefined,
        columnGap: { xs: 1.5, sm: 2.5, lg: 3 },
        rowGap: lead ? { xs: 1.5, md: 2 } : { xs: 1.25, sm: 1.5 },
        p: { xs: 2, sm: 2.5, lg: lead ? 4 : 3 },
        ...(row && { px: { lg: 4 } }),
        ...(lead && {
          backgroundImage:
            'linear-gradient(135deg, color-mix(in srgb, var(--kep-logo-ice) 7%, transparent), transparent 75%)',
        }),
        transition: motion.interaction,
        '&:hover, &:focus-within': { bgcolor: 'action.hover' },
        '&:hover h2, &:focus-within h2': { color: 'primary.main' },
        '@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)': {
          '&:hover .blog-cover': { transform: 'scale(1.035)' },
        },
        [motion.reduced]: { transition: 'none', '& h2, & .blog-cover': { transition: 'none' } },
      }}
    >
      <Box
        aria-hidden
        sx={{
          gridArea: 'cover',
          display: 'grid',
          placeItems: 'center',
          position: 'relative',
          overflow: 'hidden',
          width: '100%',
          alignSelf: lead ? 'start' : { xs: 'start', sm: row ? 'center' : 'start' },
          aspectRatio: lead ? '2 / 1' : { xs: '3 / 2', sm: row ? '1.6 / 1' : '16 / 9' },
          bgcolor: 'background.level1',
          mb: lead ? 0.75 : { sm: row ? 0 : 0.75 },
          '&::after': {
            content: '""',
            position: 'absolute',
            inset: 0,
            border: 1,
            borderColor: 'divider',
          },
        }}
      >
        {post.image && post.image !== failedImage ? (
          <Box
            className="blog-cover"
            component="img"
            src={post.image}
            alt=""
            loading={lead ? 'eager' : 'lazy'}
            onError={() => setFailedImage(post.image ?? undefined)}
            sx={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transition: `transform 380ms ${motion.easing}`,
            }}
          />
        ) : (
          <PatternArtwork kind="blog" sx={{ width: '70%', maxWidth: 280, position: 'absolute' }} />
        )}
      </Box>
      <BlogByline post={post} />
      <Box sx={{ gridArea: 'copy', minWidth: 0 }}>
        <Typography
          component="h2"
          sx={{
            fontFamily: 'var(--kep-reading-font)',
            fontSize: lead
              ? { xs: '1.65rem', sm: '2rem', lg: 'clamp(2rem, 2.7vw, 2.625rem)' }
              : { xs: '1.125rem', sm: '1.25rem', lg: row ? '1.4rem' : '1.5rem' },
            lineHeight: 1.23,
            fontWeight: 600,
            letterSpacing: lead ? '-.035em' : '-.02em',
            transition: 'color 160ms ease',
          }}
        >
          <Box
            component={RouterLink}
            to={url}
            sx={{
              color: 'inherit',
              textDecoration: 'none',
              display: 'block',
              '&::after': { content: '""', position: 'absolute', inset: 0 },
              '&:focus-visible': { outline: 0 },
              '&:focus-visible::after': {
                outline: '2px solid',
                outlineColor: 'primary.main',
                outlineOffset: -2,
              },
            }}
          >
            <Box component="span" sx={clampLines(lead ? 4 : 3)}>
              {lead ? <MixedText>{post.title}</MixedText> : post.title}
            </Box>
          </Box>
        </Typography>
        {excerpt && (
          <Typography
            variant={lead ? 'body1' : 'body2'}
            color="text.secondary"
            sx={{
              ...clampLines(lead ? 3 : 2),
              mt: 1,
              lineHeight: 1.6,
              display: lead ? '-webkit-box' : { xs: 'none', sm: '-webkit-box' },
            }}
          >
            {excerpt}
          </Typography>
        )}
      </Box>
      <Stack
        direction="row"
        gap={1.5}
        alignItems="center"
        justifyContent="space-between"
        flexWrap="wrap"
        sx={{ gridArea: 'footer', minWidth: 0, pt: lead ? 0.5 : 0 }}
      >
        <Stack direction="row" columnGap={1.5} rowGap={0.5} flexWrap="wrap" color="text.secondary">
          {(
            [
              ['view', post.views, 'blog.views'],
              ['like', post.likesCount, 'blog.likes'],
              ['comment', post.commentsCount, 'blog.comments'],
            ] as const
          ).map(([icon, value, label]) => (
            <Stack
              key={icon}
              direction="row"
              gap={0.5}
              alignItems="center"
              role="img"
              aria-label={`${t(label)}: ${value}`}
              title={t(label)}
            >
              <KepIcon name={icon} fontSize={16} />
              <Typography variant="caption" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                {formatNumber(value)}
              </Typography>
            </Stack>
          ))}
        </Stack>
        {lead ? (
          <Typography
            component="span"
            variant="body2"
            fontWeight={600}
            color="primary.main"
            sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}
          >
            {t('blog.readMore')} <IconifyIcon icon="mdi:arrow-top-right" fontSize={18} />
          </Typography>
        ) : (
          topic && (
            <Typography
              variant="caption"
              color="primary.main"
              noWrap
              sx={{ display: { xs: 'none', sm: 'block' }, maxWidth: '48%' }}
            >
              {topic}
            </Typography>
          )
        )}
      </Stack>
    </Box>
  );
};

export default BlogCard;
