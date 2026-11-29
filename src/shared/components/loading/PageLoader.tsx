'use client';

import { Box, BoxProps } from '@mui/material';
import DefaultLoader from './DefaultLoader';

const pageLoaderSx = {
  display: 'grid',
  flex: 1,
  height: 'var(--kep-page-content-height, 100dvh)',
  // Match the header's inset below the loader, limited by the space its artwork needs.
  gridTemplateRows: 'minmax(min-content, calc(100% - var(--kep-page-top-offset, 0px)))',
  alignContent: 'start',
  width: 1,
};

const PageLoader = (props: BoxProps) => (
  <Box
    {...props}
    role="status"
    sx={[pageLoaderSx, ...(Array.isArray(props.sx) ? props.sx : [props.sx])]}
  >
    <DefaultLoader />
  </Box>
);

export default PageLoader;
