import { Badge, Box, Button, ButtonProps, SxProps, Theme } from '@mui/material';
import IconifyIcon from '../base/IconifyIcon';

export type FilterButtonProps = ButtonProps & {
  label: string;
  badgeContent?: number;
  compactOnMobile?: boolean;
  containerSx?: SxProps<Theme>;
};

const FilterButton = ({
  label,
  badgeContent,
  compactOnMobile = false,
  containerSx,
  sx,
  ...buttonProps
}: FilterButtonProps) => {
  const badgeInvisible = badgeContent === undefined || badgeContent === 0;

  return (
    <Badge
      color="secondary"
      badgeContent={badgeInvisible ? undefined : badgeContent}
      invisible={badgeInvisible}
      overlap="rectangular"
      anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      sx={[
        {
          display: 'inline-flex',
          flexShrink: 0,
          '& .MuiBadge-badge': {
            top: 8,
            right: 8,
          },
        },
        ...(Array.isArray(containerSx) ? containerSx : [containerSx].filter(Boolean)),
      ]}
    >
      <Button
        aria-label={compactOnMobile ? label : undefined}
        title={compactOnMobile ? label : undefined}
        variant="outlined"
        color="neutral"
        startIcon={<IconifyIcon icon="mdi:filter-variant" sx={{ fontSize: 20 }} />}
        sx={[
          {
            minWidth: 0,
          },
          ...(compactOnMobile
            ? [
                {
                  minHeight: { xs: 42, sm: 38 },
                  width: { xs: 44, sm: 'auto' },
                  '& .MuiButton-startIcon': { m: { xs: 0, sm: '0 8px 0 -4px' } },
                },
              ]
            : []),
          ...(Array.isArray(sx) ? sx : [sx].filter(Boolean)),
        ]}
        {...buttonProps}
      >
        <Box
          component="span"
          sx={{ display: compactOnMobile ? { xs: 'none', sm: 'inline' } : 'inline' }}
        >
          {label}
        </Box>
      </Button>
    </Badge>
  );
};

export default FilterButton;
