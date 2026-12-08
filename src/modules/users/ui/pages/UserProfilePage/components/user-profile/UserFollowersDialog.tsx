import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Avatar,
  Button,
  Dialog,
  DialogContent,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import { useUserFollowers } from 'modules/users/application/queries';
import UserPopover from 'modules/users/ui/shared/components/UserPopover';
import DialogHeader from 'shared/components/common/DialogHeader';
import { ListPagination } from 'shared/components/sections/common/FramedListPage';

const DIALOG_PAGE_SIZE = 10;
const SKELETON_ROWS = 5;

type UserFollowersDialogProps = {
  open: boolean;
  onClose: () => void;
  username: string;
};

const UserFollowersDialog = ({ open, onClose, username }: UserFollowersDialogProps) => {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPage(1);
  }, [open, username]);

  const { data, error, isLoading, isValidating, mutate } = useUserFollowers(
    open ? username : null,
    {
      page,
      pageSize: DIALOG_PAGE_SIZE,
    },
  );

  useEffect(() => {
    if (open && !isLoading && !error && data && data.page < page) setPage(data.page);
  }, [data, error, isLoading, open, page]);

  const followers = data?.data ?? [];
  const pagesCount = data?.pagesCount ?? 1;
  const isInitialLoading = (isLoading || isValidating) && !followers.length;
  const showPagination = pagesCount > 1;
  const handleRetry = () => {
    contentRef.current?.focus({ preventScroll: true });
    void mutate();
  };

  return (
    <Dialog aria-labelledby="followers-title" open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogHeader
        id="followers-title"
        title={t('users.profile.followers.title')}
        subtitle={error ? undefined : data?.total}
        onClose={onClose}
      />
      <DialogContent
        ref={contentRef}
        tabIndex={-1}
        aria-busy={isValidating}
        sx={{ pt: 2.5, pb: 3 }}
      >
        {error ? (
          <Alert
            severity="error"
            action={
              <Button size="small" disabled={isValidating} onClick={handleRetry}>
                {t('common.retry')}
              </Button>
            }
          >
            {t('common.loadFailed')}
          </Alert>
        ) : isInitialLoading ? (
          <List disablePadding>
            {Array.from({ length: SKELETON_ROWS }).map((_, index) => (
              <ListItem key={index} disableGutters sx={{ py: 1 }}>
                <ListItemAvatar>
                  <Skeleton variant="circular" width={40} height={40} />
                </ListItemAvatar>
                <ListItemText
                  primary={<Skeleton variant="text" width="35%" />}
                  secondary={<Skeleton variant="text" width="55%" />}
                />
              </ListItem>
            ))}
          </List>
        ) : followers.length ? (
          <List disablePadding>
            {followers.map((follower) => {
              const fullName = [follower.firstName, follower.lastName].filter(Boolean).join(' ');
              const countryCode = follower.country?.toUpperCase();

              return (
                <ListItem key={follower.username} disableGutters sx={{ py: 1 }}>
                  <UserPopover
                    username={follower.username}
                    avatar={follower.avatar}
                    fullName={fullName}
                    countryCode={countryCode}
                    streak={follower.streak}
                    sx={{ width: '100%' }}
                  >
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ width: '100%' }}>
                      <ListItemAvatar>
                        <Avatar src={follower.avatar} alt={follower.username} />
                      </ListItemAvatar>
                      <ListItemText
                        primary={follower.username}
                        secondary={fullName || undefined}
                        primaryTypographyProps={{ fontWeight: 600 }}
                        secondaryTypographyProps={{ noWrap: true }}
                      />
                    </Stack>
                  </UserPopover>
                </ListItem>
              );
            })}
          </List>
        ) : (
          <Typography variant="body2" color="text.secondary">
            {t('users.profile.followers.empty')}
          </Typography>
        )}

        {!error && showPagination ? (
          <Stack alignItems="center" sx={{ pt: 2.5 }}>
            <ListPagination
              count={pagesCount}
              page={data?.page ?? page}
              onChange={(value) => setPage(value)}
              disabled={isLoading || isValidating}
            />
          </Stack>
        ) : null}
      </DialogContent>
    </Dialog>
  );
};

export default UserFollowersDialog;
