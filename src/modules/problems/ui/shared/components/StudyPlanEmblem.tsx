import { Box } from '@mui/material';
import StudyPlanLogo from './StudyPlanLogo';

const StudyPlanEmblem = ({ src }: { src: string }) => (
  <Box
    component="span"
    aria-hidden="true"
    sx={{
      display: 'grid',
      placeItems: 'center',
      flexShrink: 0,
      width: 'var(--study-emblem-size)',
      aspectRatio: '1',
      position: 'relative',
      color: 'var(--kep-logo-ice)',
      backgroundColor: 'var(--kep-panel)',
      backgroundImage: [
        'radial-gradient(ellipse at 20% 0, color-mix(in srgb, var(--kep-logo-ice) 13%, transparent), transparent 80%)',
        'linear-gradient(var(--kep-line) 1px, transparent 1px)',
        'linear-gradient(90deg, var(--kep-line) 1px, transparent 1px)',
      ].join(', '),
      backgroundSize: '100% 100%, 12px 12px, 12px 12px',
      backgroundPosition: 'center',
      '&::before, &::after': {
        content: '""',
        position: 'absolute',
        width: 8,
        height: 8,
        borderColor: 'currentColor',
        opacity: 0.65,
      },
      '&::before': { inset: '0 auto auto 0', borderTop: '1px solid', borderLeft: '1px solid' },
      '&::after': { inset: 'auto 0 0 auto', borderBottom: '1px solid', borderRight: '1px solid' },
    }}
  >
    <StudyPlanLogo src={src} sx={{ width: '62%', height: '62%', objectFit: 'contain' }} />
  </Box>
);

export default StudyPlanEmblem;
