import { useTranslation } from 'react-i18next';
import { Avatar, Box, Stack, Typography } from '@mui/material';
import type { BlogPost } from 'modules/blog/domain/entities/blog.entity';
import UserPopover from 'modules/users/ui/shared/components/UserPopover';
import { createCalendarDateFormatter } from 'shared/lib/calendarDateFormat';

export const BlogDate = ({ post }: { post: BlogPost }) => {
  const { i18n } = useTranslation();
  // Legacy posts only expose the localized relative time in "created".
  const timestamp = post.publishedAt || (!post.created ? post.updatedAt : undefined);
  const published = timestamp ? new Date(timestamp) : null;
  if (published && !Number.isNaN(published.getTime())) {
    return (
      <time dateTime={timestamp}>
        {createCalendarDateFormatter(i18n.language, 'date').format(published)}
      </time>
    );
  }
  return post.created
    ?.replace(/,(?=\d)/g, ', ')
    .replace(/(\d)(oy|yil|hafta|kun|soat|daqiqa)\b/g, '$1 $2');
};

const BlogByline = ({ post }: { post: BlogPost }) => {
  const { username, avatar } = post.author;
  return (
    <Stack direction="row" alignItems="center" gap={1} sx={{ minWidth: 0, gridArea: 'author' }}>
      <UserPopover
        username={username}
        avatar={avatar ?? undefined}
        sx={{
          position: 'relative',
          zIndex: 1,
          gap: 1,
          color: 'text.primary',
          '&:hover': { color: 'primary.main' },
        }}
      >
        <Avatar src={avatar ?? undefined} alt="" sx={{ width: 24, height: 24, fontSize: 12 }}>
          {username[0]?.toUpperCase()}
        </Avatar>
        <Typography variant="caption" fontWeight={600} noWrap>
          {username}
        </Typography>
      </UserPopover>
      {(post.publishedAt || post.created || post.updatedAt) && (
        <>
          <Box aria-hidden sx={{ width: 3, height: 3, bgcolor: 'text.disabled', flexShrink: 0 }} />
          <Typography
            component="span"
            variant="caption"
            color="text.secondary"
            noWrap
            sx={{ flexShrink: 0, maxWidth: '55%' }}
          >
            <BlogDate post={post} />
          </Typography>
        </>
      )}
    </Stack>
  );
};

export default BlogByline;
