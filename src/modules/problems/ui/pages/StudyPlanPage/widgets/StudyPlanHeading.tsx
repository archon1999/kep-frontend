import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import { resources } from 'app/routes/resources';
import { detailTitleColor } from 'app/theme/styles/pageHeader';
import StudyPlanLogo from 'modules/problems/ui/shared/components/StudyPlanLogo';
import MixedText from 'shared/components/common/MixedText';

const StudyPlanHeading = ({
  id,
  title,
  iconSrc,
}: {
  id: string;
  title: string;
  iconSrc?: string | null;
}) => {
  const { t } = useTranslation();
  const backLabel = t('problems.studyPlans.backToPlans');

  return (
    <Box
      sx={{
        display: 'grid',
        alignItems: 'center',
        columnGap: { xs: 1, sm: 1.75 },
        gridTemplateColumns: {
          xs: iconSrc ? 'auto minmax(0, 1fr) auto' : 'auto minmax(0, 1fr)',
          md: iconSrc ? 'auto minmax(0, 1fr) auto' : 'minmax(0, 1fr) auto',
        },
        gridTemplateAreas: {
          xs: iconSrc ? '"back title logo"' : '"back title"',
          md: iconSrc ? '"logo title back"' : '"title back"',
        },
      }}
    >
      <Box
        component={RouterLink}
        to={resources.StudyPlans}
        aria-label={backLabel}
        title={backLabel}
        sx={{
          gridArea: 'back',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          justifySelf: { xs: 'start', md: 'end' },
          gap: 0.75,
          minHeight: 44,
          minWidth: 44,
          color: 'text.secondary',
          typography: 'body2',
          textDecoration: 'none',
          borderRadius: 1,
          '&:hover, &:focus-visible': { color: 'primary.main' },
          '&:hover .back-label, &:focus-visible .back-label': {
            textDecoration: 'underline',
            textUnderlineOffset: '0.2em',
          },
          '&:focus-visible': { outline: '2px solid', outlineOffset: 2 },
        }}
      >
        <Box
          component="span"
          aria-hidden="true"
          sx={{ fontFamily: 'system-ui, sans-serif', fontSize: { xs: 23, md: 18 }, lineHeight: 1 }}
        >
          ←
        </Box>
        <Box component="span" className="back-label" sx={{ display: { xs: 'none', md: 'inline' } }}>
          {t('problems.studyPlans.pageTitle')}
        </Box>
      </Box>
      <Typography
        component="h1"
        id={id}
        sx={{
          ...detailTitleColor,
          gridArea: 'title',
          minWidth: 0,
          width: 'fit-content',
          maxWidth: '100%',
          fontSize: 'clamp(1.55rem, 3.1vw, 2.75rem)',
          fontFamily: 'var(--kep-reading-font)',
          fontWeight: 500,
          lineHeight: 1.12,
          letterSpacing: '-.03em',
          overflowWrap: 'anywhere',
        }}
      >
        <MixedText>{title}</MixedText>
      </Typography>
      {iconSrc && (
        <StudyPlanLogo
          src={iconSrc}
          sx={{
            gridArea: 'logo',
            width: { xs: 30, sm: 40, lg: 48 },
            height: { xs: 30, sm: 40, lg: 48 },
            objectFit: 'contain',
          }}
        />
      )}
    </Box>
  );
};

export default StudyPlanHeading;
