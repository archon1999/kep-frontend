import { PropsWithChildren, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import {
  Box,
  Button,
  Divider,
  Link,
  ListItemIcon,
  MenuItem,
  MenuItemProps,
  Stack,
  SxProps,
  Typography,
  listClasses,
  listItemIconClasses,
  paperClasses,
} from '@mui/material';
import Menu from '@mui/material/Menu';
import { demoUser, useAuth } from 'app/providers/AuthProvider';
import { useBreakpoints } from 'app/providers/BreakpointsProvider';
import { getResourceByUsername, resources } from 'app/routes/resources';
import { authPaths } from 'app/routes/route-config';
import { judgeMenuItem } from 'app/routes/sitemap';
import { useTeams } from 'modules/judge/application/queries';
import UserPopover from 'modules/users/ui/shared/components/UserPopover';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import StatusAvatar from 'shared/components/base/StatusAvatar';
import PatternArtwork from 'shared/components/common/PatternArtwork';
import { useLoginHref } from 'shared/lib/authRedirect';
import { communityLinks } from '../community';

interface ProfileMenuProps {
  type?: 'default' | 'slim';
}

interface ProfileMenuItemProps extends MenuItemProps {
  icon: string;
  href?: string;
  sx?: SxProps;
}

const ProfileMenu = ({ type = 'default' }: ProfileMenuProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const { up } = useBreakpoints();
  const upXl = up('xl');
  const { currentUser, signout } = useAuth();
  const loginHref = useLoginHref();

  // Demo user data used for development purposes
  const user = useMemo(() => currentUser || demoUser, [currentUser]);
  const username = useMemo(() => user?.username || user?.name || user?.email || 'User', [user]);
  const combinedName = useMemo(
    () => [user?.firstName, user?.lastName].filter(Boolean).join(' '),
    [user],
  );
  const profileHref = useMemo(
    () => (currentUser ? getResourceByUsername(resources.UserProfile, user.username) : loginHref),
    [currentUser, loginHref, user.username],
  );

  const open = Boolean(anchorEl);
  const studios = useTeams(open ? currentUser?.username : undefined);
  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleSignout = async () => {
    await signout();
    navigate(authPaths.login);
    handleClose();
  };

  const menuButton = (
    <Stack direction="row" alignItems="center" gap={0.5}>
      <Button
        aria-label={t('common.accountMenu.title', { username })}
        aria-expanded={open}
        aria-controls={open ? 'account-menu' : undefined}
        aria-haspopup="menu"
        title={username}
        color="neutral"
        variant="text"
        onClick={handleClick}
        sx={[
          {
            height: { xs: 40, sm: 44 },
            px: { xs: 0.25, sm: 1 },
            minWidth: 0,
          },
          type === 'slim' && {
            height: 30,
            minHeight: 30,
            px: 0.5,
          },
        ]}
      >
        <Stack direction="row" alignItems="center" spacing={1.25} sx={{ flex: 1 }}>
          <StatusAvatar
            festive
            alt={username}
            status="online"
            src={user.avatar ?? undefined}
            sx={[
              {
                width: { xs: 34, sm: 40 },
                height: { xs: 34, sm: 40 },
                border: 2,
                borderColor: 'background.paper',
              },
              type === 'slim' && {
                width: 26,
                height: 26,
                border: 1,
                borderColor: 'background.paper',
              },
            ]}
          />
        </Stack>
      </Button>
      {type !== 'slim' && upXl && (
        <UserPopover username={username} avatar={user.avatar ?? undefined}>
          <Typography
            component="span"
            variant="body2"
            sx={{ fontWeight: 600, color: 'text.primary' }}
          >
            {username}
          </Typography>
        </UserPopover>
      )}
    </Stack>
  );
  return (
    <>
      {menuButton}
      <Menu
        anchorEl={anchorEl}
        id="account-menu"
        open={open}
        onClose={handleClose}
        transformOrigin={{
          horizontal: 'right',
          vertical: 'top',
        }}
        anchorOrigin={{
          horizontal: 'right',
          vertical: 'bottom',
        }}
        sx={{
          [`& .${paperClasses.root}`]: { width: 360, maxWidth: 'calc(100vw - 32px)' },
          [`& .${listClasses.root}`]: { py: 0 },
        }}
      >
        <Stack
          direction="row"
          sx={{
            alignItems: 'center',
            gap: 2,
            px: 3,
            py: 2,
          }}
        >
          <StatusAvatar
            festive
            status="online"
            alt={username}
            src={user.avatar ?? undefined}
            sx={{ width: 48, height: 48 }}
          />
          <Box sx={{ minWidth: 0, flex: 1, overflowWrap: 'anywhere' }}>
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: 700,
                mb: 0.5,
              }}
            >
              <UserPopover
                username={username}
                avatar={user.avatar ?? undefined}
                onViewDetails={handleClose}
              />
            </Typography>
            {combinedName && (
              <Typography
                variant="body2"
                noWrap
                title={combinedName}
                sx={{ color: 'text.secondary' }}
              >
                {combinedName}
              </Typography>
            )}
          </Box>
          <PatternArtwork
            kind="profile"
            sx={{
              width: 64,
              ml: 'auto',
              '& .kep-pattern-signal': { animation: 'none', opacity: 1 },
            }}
          />
        </Stack>
        <Divider />
        <Box sx={{ py: 1 }}>
          {(currentUser?.isSuperuser || Boolean(studios.data?.teams.length)) && (
            <ProfileMenuItem
              href={judgeMenuItem.path}
              icon={judgeMenuItem.icon}
              onClick={handleClose}
            >
              {t(judgeMenuItem.key)}
            </ProfileMenuItem>
          )}
          {(currentUser?.isSuperuser || currentUser?.isStaff) && (
            <ProfileMenuItem
              href={resources.Admin}
              icon="mdi:shield-check-outline"
              onClick={handleClose}
            >
              {t('admin.console.dashboard')}
            </ProfileMenuItem>
          )}
          <ProfileMenuItem href={profileHref} icon="solar:user-circle-bold" onClick={handleClose}>
            {t('common.accountMenu.profile')}
          </ProfileMenuItem>
          <ProfileMenuItem
            href={resources.Settings}
            icon="solar:settings-linear"
            onClick={handleClose}
          >
            {t('common.accountMenu.settings')}
          </ProfileMenuItem>
          <ProfileMenuItem
            href={communityLinks.discussion}
            icon="simple-icons:telegram"
            onClick={handleClose}
          >
            {t('homePage.landing.footer.feedback')}
          </ProfileMenuItem>
        </Box>
        <Divider />
        <Box sx={{ py: 1 }}>
          {currentUser ? (
            <ProfileMenuItem onClick={handleSignout} icon="material-symbols:logout-rounded">
              {t('common.accountMenu.logout')}
            </ProfileMenuItem>
          ) : (
            <ProfileMenuItem href={loginHref} icon="material-symbols:login-rounded">
              {t('common.accountMenu.signIn')}
            </ProfileMenuItem>
          )}
        </Box>
      </Menu>
    </>
  );
};

const ProfileMenuItem = ({
  icon,
  onClick,
  children,
  href,
  sx,
}: PropsWithChildren<ProfileMenuItemProps>) => {
  const linkProps = href?.startsWith('https://')
    ? { component: 'a', href, target: '_blank', rel: 'noopener noreferrer' }
    : href
      ? { component: Link, href, underline: 'none' }
      : {};
  return (
    <MenuItem onClick={onClick} {...linkProps} sx={{ gap: 1, ...sx }}>
      <ListItemIcon
        sx={{
          [`&.${listItemIconClasses.root}`]: { minWidth: 'unset !important' },
        }}
      >
        <IconifyIcon icon={icon} sx={{ color: 'text.secondary' }} />
      </ListItemIcon>
      {children}
    </MenuItem>
  );
};

export default ProfileMenu;
