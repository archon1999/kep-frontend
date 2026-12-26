import { Typography } from '@mui/material';

export const Count = ({ value }: { value: string | number }) => (
  <Typography
    component="sup"
    variant="pixel"
    sx={{
      position: 'relative',
      top: '-.45em',
      verticalAlign: 'baseline',
      ml: 0.65,
      display: 'inline-block',
      fontSize: 14,
      lineHeight: 1,
      fontWeight: 500,
      letterSpacing: '0.015em',
      textTransform: 'none',
      color: 'primary.main',
      fontVariantNumeric: 'tabular-nums',
      whiteSpace: 'nowrap',
    }}
  >
    {value}
  </Typography>
);
