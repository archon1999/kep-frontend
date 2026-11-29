import { Box } from '@mui/material';
import type { SxProps, Theme } from '@mui/material/styles';

const StudyPlanLogo = ({ src, sx = [] }: { src: string; sx?: SxProps<Theme> }) => {
  const isKepLogo = src === '/logo.svg';
  if (!isKepLogo && !/^\/assets\/study-plans\/[a-z-]+\.svg$/.test(src)) {
    return <Box component="img" src={src} alt="" sx={sx} />;
  }

  return (
    <Box
      component="span"
      aria-hidden="true"
      sx={[
        {
          display: 'block',
          aspectRatio: '1',
          flexShrink: 0,
          backgroundImage: 'linear-gradient(135deg, var(--kep-logo-sand), var(--kep-logo-ice))',
          maskImage: `url("${src}")`,
          maskSize: isKepLogo ? '88%' : 'contain',
          maskRepeat: 'no-repeat',
          maskPosition: 'center',
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  );
};

export default StudyPlanLogo;
