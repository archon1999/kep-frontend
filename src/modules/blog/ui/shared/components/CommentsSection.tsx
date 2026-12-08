import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink, useLocation } from 'react-router';
import {
  Avatar,
  Box,
  Button,
  Divider,
  Drawer,
  Skeleton,
  Stack,
  TextField,
  Typography,
  drawerClasses,
} from '@mui/material';
import { useAuth } from 'app/providers/AuthProvider';
import { BlogComment } from 'modules/blog/domain/entities/blog.entity';
import UserPopover, { UserMention } from 'modules/users/ui/shared/components/UserPopover';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import KepIcon from 'shared/components/base/KepIcon';
import MixedText from 'shared/components/common/MixedText';
import { useLoginHref, useLoginRedirect } from 'shared/lib/authRedirect';
import { toast } from 'sonner';

interface CommentsSectionProps {
  comments?: BlogComment[];
  isLoading?: boolean;
  isSubmitting?: boolean;
  onLike: (commentId: number) => Promise<void>;
  onDelete: (commentId: number) => Promise<void>;
  onSubmit: (body: string, reply?: number) => Promise<void>;
  isDrawer?: boolean;
  open?: boolean;
  onClose?: () => void;
}

const CommentsSection = ({
  comments,
  isLoading,
  isSubmitting = false,
  onLike,
  onDelete,
  onSubmit,
  isDrawer = false,
  open = false,
  onClose,
}: CommentsSectionProps) => {
  const { t } = useTranslation();
  const { currentUser } = useAuth();
  const redirectToLogin = useLoginRedirect();
  const loginHref = useLoginHref();
  const [body, setBody] = useState('');

  const showEmptyState = !isLoading && (!comments || comments.length === 0);

  const { hash } = useLocation();
  const editor = useRef<HTMLTextAreaElement>(null);
  const [replyTo, setReplyTo] = useState<BlogComment | null>(null);
  const commentsById = useMemo(() => new Map(comments?.map((item) => [item.id, item])), [comments]);
  const target = /^#comment-(\d+)$/.exec(hash);
  const targetId = target ? commentsById.get(Number(target[1]))?.id : undefined;

  useEffect(() => {
    if (targetId == null) return;
    const frame = requestAnimationFrame(() => {
      document.getElementById(`comment-${targetId}`)?.scrollIntoView({ block: 'center' });
    });
    return () => cancelAnimationFrame(frame);
  }, [targetId]);

  const selectReply = (comment: BlogComment | null) => {
    setReplyTo(comment);
    editor.current?.focus({ preventScroll: true });
    editor.current?.scrollIntoView({ block: 'center' });
  };

  const handleSubmit = async () => {
    if (!currentUser) {
      redirectToLogin();
      return;
    }

    if (!body.trim() || isSubmitting) return;
    try {
      await onSubmit(body.trim(), replyTo?.id);
      setReplyTo(null);
      setBody('');
    } catch {
      toast.error(t('common.loadFailed'));
    }
  };

  const handleLike = async (commentId: number) => {
    if (!currentUser) {
      redirectToLogin();
      return;
    }

    try {
      await onLike(commentId);
    } catch {
      toast.error(t('common.loadFailed'));
    }
  };

  const commentsContent = (
    <Stack direction="column" spacing={2.5}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
        <Typography component="h2" variant="h5" sx={{ fontWeight: 500 }}>
          <MixedText>{t('blog.commentsWithCount', { count: comments?.length ?? 0 })}</MixedText>
        </Typography>

        {isDrawer ? (
          <Button color="neutral" shape="circle" onClick={onClose} aria-label={t('common.close')}>
            <IconifyIcon icon="material-symbols:close-rounded" fontSize={22} />
          </Button>
        ) : null}
      </Stack>

      {isLoading && (
        <Stack gap={1}>
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} height={60} />
          ))}
        </Stack>
      )}
      {showEmptyState ? (
        <Typography variant="body2" color="text.secondary">
          {t('blog.emptyComments.subtitle')}
        </Typography>
      ) : null}

      <Stack direction="column" divider={<Divider />}>
        {comments?.map((comment) => {
          const parent = comment.reply ? commentsById.get(comment.reply) : undefined;
          return (
            <Box
              key={comment.id}
              id={`comment-${comment.id}`}
              sx={{
                py: 2.5,
                pl: parent ? { xs: 1.5, md: 3 } : 0,
                scrollMarginTop: 100,
                ...(targetId === comment.id && { bgcolor: 'action.hover', borderRadius: 1, px: 2 }),
              }}
            >
              <Stack spacing={1.5}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="flex-start"
                  spacing={2}
                >
                  <UserPopover username={comment.username} avatar={comment.userAvatar}>
                    <Stack
                      component="span"
                      direction="row"
                      spacing={1.5}
                      alignItems="center"
                      sx={{ minWidth: 0 }}
                    >
                      <Avatar src={comment.userAvatar} alt="" sx={{ width: 32, height: 32 }} />

                      <Stack component="span" spacing={0.25}>
                        <Typography
                          component="span"
                          variant="subtitle2"
                          fontWeight={600}
                          sx={{ overflowWrap: 'anywhere' }}
                        >
                          {comment.username}
                        </Typography>

                        {comment.created ? (
                          <Typography variant="caption" color="text.secondary">
                            {comment.created}
                          </Typography>
                        ) : null}
                      </Stack>
                    </Stack>
                  </UserPopover>

                  <Stack
                    direction="row"
                    spacing={0.5}
                    alignItems="center"
                    flexWrap="wrap"
                    useFlexGap
                  >
                    <Button
                      size="small"
                      color="neutral"
                      onClick={() => handleLike(comment.id)}
                      startIcon={<KepIcon name="like" fontSize={16} />}
                    >
                      {comment.likes || t('blog.actions.like')}
                    </Button>

                    {currentUser?.isSuperuser ? (
                      <Button size="small" color="error" onClick={() => onDelete(comment.id)}>
                        {t('blog.actions.delete')}
                      </Button>
                    ) : null}
                  </Stack>
                </Stack>

                {parent && (
                  <Stack
                    direction="row"
                    gap={0.75}
                    alignItems="baseline"
                    sx={{
                      color: 'primary.main',
                      borderLeft: 2,
                      pl: 1.5,
                      typography: 'body2',
                      minWidth: 0,
                    }}
                  >
                    <UserPopover
                      username={parent.username}
                      avatar={parent.userAvatar}
                      sx={{ maxWidth: '50%', flexShrink: 0 }}
                    >
                      <Typography component="span" noWrap variant="inherit">
                        @{parent.username}
                      </Typography>
                    </UserPopover>
                    <Typography
                      component={RouterLink}
                      to={`#comment-${parent.id}`}
                      variant="inherit"
                      color="inherit"
                      noWrap
                    >
                      {parent.body.slice(0, 120)}
                    </Typography>
                  </Stack>
                )}

                <Typography
                  variant="body2"
                  sx={{
                    color: 'text.secondary',
                    lineHeight: 1.8,
                    whiteSpace: 'pre-wrap',
                    overflowWrap: 'anywhere',
                    '& p': {
                      my: 0,
                    },
                  }}
                >
                  {comment.body}
                </Typography>
                {currentUser && (
                  <Button
                    size="small"
                    color="neutral"
                    sx={{ alignSelf: 'flex-start' }}
                    startIcon={<IconifyIcon icon="material-symbols:reply-rounded" />}
                    disabled={isSubmitting}
                    onClick={() => selectReply(comment)}
                  >
                    {t('blog.reply')}
                  </Button>
                )}
              </Stack>
            </Box>
          );
        })}
      </Stack>

      {currentUser ? (
        <Box sx={{ pt: 2, borderTop: 1, borderColor: 'divider' }}>
          <Stack direction="column" spacing={2}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
              <Typography variant="subtitle1" fontWeight={700} sx={{ overflowWrap: 'anywhere' }}>
                {replyTo ? (
                  <UserMention
                    username={replyTo.username}
                    avatar={replyTo.userAvatar}
                    text={t('blog.replyTo', { username: replyTo.username })}
                  />
                ) : (
                  t('blog.addCommentTitle')
                )}
              </Typography>
              {replyTo && (
                <Button
                  size="small"
                  color="neutral"
                  disabled={isSubmitting}
                  onClick={() => selectReply(null)}
                >
                  {t('common.cancel')}
                </Button>
              )}
            </Stack>

            <TextField
              multiline
              inputRef={editor}
              label={replyTo ? t('blog.reply') : t('blog.addCommentTitle')}
              minRows={3}
              disabled={isSubmitting}
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder={replyTo ? undefined : t('blog.addCommentPlaceholder')}
            />

            <Stack direction="row" justifyContent="flex-end">
              <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={!body.trim() || isSubmitting}
              >
                {replyTo ? t('blog.reply') : t('blog.actions.submit')}
              </Button>
            </Stack>
          </Stack>
        </Box>
      ) : (
        <Stack direction="row" alignItems="center" gap={1.5} flexWrap="wrap">
          <Typography variant="body2" color="text.secondary">
            {t('blog.loginToComment')}
          </Typography>
          <Button component={RouterLink} to={loginHref} variant="outlined" size="small">
            {t('auth.login')}
          </Button>
        </Stack>
      )}
    </Stack>
  );

  if (isDrawer) {
    return (
      <Drawer
        open={open}
        onClose={onClose}
        anchor="right"
        slotProps={{
          paper: {
            role: 'dialog',
            'aria-label': t('blog.commentsWithCount', { count: comments?.length ?? 0 }),
          },
        }}
        sx={{
          [`& .${drawerClasses.paper}`]: {
            width: { xs: 1, md: 480 },
            overflowX: 'hidden',
            p: { xs: 3, md: 5 },
          },
        }}
      >
        {commentsContent}
      </Drawer>
    );
  }

  return <Box>{commentsContent}</Box>;
};

export default CommentsSection;
