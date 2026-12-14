import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Avatar,
  Box,
  Button,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Skeleton,
  Stack,
} from '@mui/material';
import { contentInsetSx } from 'app/theme/styles/content';
import { useUserFollowers } from 'modules/users/application/queries';
import UserPopover from 'modules/users/ui/shared/components/UserPopover';
import SectionHeader from 'shared/components/sections/common/SectionHeader';
import { kepIcons } from 'shared/config/icons';
import UserFollowersDialog from './UserFollowersDialog';
import { formatProfileCount } from './formatProfileCount';

type UserFollowersCardProps = {
  username: string;
  wide?: boolean;
};

const PREVIEW_PAGE_SIZE = 5;

const UserFollowersCard = ({ username, wide = false }: UserFollowersCardProps) => {
  const { t, i18n } = useTranslation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { data, isLoading, error, mutate } = useUserFollowers(username, {
    page: 1,
    pageSize: PREVIEW_PAGE_SIZE,
  });

  if (error && !data)
    return (
      <Box sx={contentInsetSx}>
        <Alert
          severity="error"
          action={
            <Button color="inherit" onClick={() => void mutate()}>
              {t('common.retry')}
            </Button>
          }
        >
          {t('common.loadFailed')}
        </Alert>
      </Box>
    );

  if (isLoading) {
    return (
      <Box sx={contentInsetSx}>
        <Skeleton variant="text" width="40%" />
        {Array.from({ length: 3 }).map((_, index) => (
          <Stack key={index} direction="row" spacing={1} alignItems="center" sx={{ mt: 1 }}>
            <Skeleton variant="circular" width={32} height={32} />
            <Skeleton variant="text" width="70%" />
          </Stack>
        ))}
      </Box>
    );
  }

  if (!data?.data?.length) {
    return null;
  }

  const followers = data.data;
  const total = data.total ?? followers.length;

  return (
    <>
      <Box component="section" sx={wide ? { gridColumn: '1 / -1' } : undefined}>
        <SectionHeader
          compact
          icon={kepIcons.users}
          title={formatProfileCount(t('users.profile.followers.title'), total, i18n.language)}
          action={
            <Button size="small" onClick={() => setIsDialogOpen(true)}>
              {t('users.profile.followers.viewAll')}
            </Button>
          }
        />
        <List
          dense
          sx={{
            ...contentInsetSx,
            py: 1,
            ...(wide && {
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill,minmax(min(100%, 12rem),1fr))',
              columnGap: 2,
            }),
          }}
        >
          {followers.map((follower) => {
            const fullName = [follower.firstName, follower.lastName].filter(Boolean).join(' ');
            const countryCode = follower.country?.toUpperCase();

            return (
              <ListItem key={follower.username} disableGutters sx={{ minWidth: 0 }}>
                <UserPopover
                  username={follower.username}
                  avatar={follower.avatar}
                  fullName={fullName}
                  countryCode={countryCode}
                  streak={follower.streak}
                  sx={{ width: '100%' }}
                >
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ width: '100%' }}>
                    <ListItemAvatar sx={{ minWidth: 40 }}>
                      <Avatar
                        src={follower.avatar}
                        alt={follower.username}
                        sx={{ width: 34, height: 34 }}
                      />
                    </ListItemAvatar>
                    <ListItemText
                      primary={follower.username}
                      secondary={fullName && fullName !== follower.username ? fullName : undefined}
                      primaryTypographyProps={{ fontWeight: 600, noWrap: true }}
                      secondaryTypographyProps={{ noWrap: true }}
                    />
                  </Stack>
                </UserPopover>
              </ListItem>
            );
          })}
        </List>
      </Box>

      <UserFollowersDialog
        open={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        username={username}
      />
    </>
  );
};

export default UserFollowersCard;
