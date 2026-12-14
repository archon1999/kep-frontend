import type { ReactNode } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { contentHeadingSx, contentInsetSx } from 'app/theme/styles/content';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import MixedText from 'shared/components/common/MixedText';

const SectionHeader = ({
  title,
  description,
  action,
  id,
  icon,
  compact = false,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  id?: string;
  icon?: string;
  compact?: boolean;
}) => (
  <Stack
    direction="row"
    gap={compact ? 1 : 2}
    alignItems="center"
    justifyContent="space-between"
    sx={{
      ...contentInsetSx,
      ...(compact && { py: 1.5, minHeight: 60 }),
      flexWrap: 'wrap',
      borderBottom: 1,
      borderColor: 'divider',
    }}
  >
    <Box sx={{ minWidth: 0 }}>
      <Typography
        component="h2"
        id={id}
        sx={{ ...contentHeadingSx, ...(compact && { fontSize: { xs: 18, sm: 20 } }) }}
      >
        {icon && (
          <IconifyIcon
            icon={icon}
            aria-hidden="true"
            sx={{ verticalAlign: '-0.14em', mr: 1.25, color: 'primary.main', fontSize: '1.05em' }}
          />
        )}
        <MixedText>{title}</MixedText>
      </Typography>
      {description && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, maxWidth: 640 }}>
          {description}
        </Typography>
      )}
    </Box>
    {action}
  </Stack>
);

export default SectionHeader;
