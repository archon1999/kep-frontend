import { Avatar, AvatarProps, BadgeProps, badgeClasses } from '@mui/material';
import clsx from 'clsx';
import NewYearAvatarHat from 'shared/components/new-year/NewYearAvatarHat';
import OutlinedBadge from 'shared/components/styled/OutlinedBadge';

interface StatusAvatarProps extends AvatarProps {
  status: 'online' | 'offline';
  festive?: boolean;
}

const StatusAvatar = ({ status, festive, ...rest }: StatusAvatarProps) => {
  return (
    <OutlinedBadge
      overlap="circular"
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      variant="dot"
      color={
        clsx({
          success: status === 'online',
          error: status === 'offline',
        }) as BadgeProps['color']
      }
      sx={{
        [`& .${badgeClasses.badge}`]: {
          height: 10,
          width: 10,
          borderRadius: '50%',
        },
      }}
    >
      <Avatar {...rest} />
      {festive && <NewYearAvatarHat />}
    </OutlinedBadge>
  );
};

export default StatusAvatar;
